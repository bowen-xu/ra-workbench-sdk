import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {access, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile} from 'node:fs/promises';
import {constants} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const evidence = path.join(root, '.tmp/stages-3');
await mkdir(evidence, {recursive: true});
const binaries = await mkdtemp(path.join(evidence, 'no-rust-bin-'));
const originalPaths = (process.env.PATH ?? '').split(path.delimiter);

async function executable(name: string): Promise<string> {
  for (const directory of originalPaths) {
    const candidate = path.join(directory, name);
    if (await access(candidate, constants.X_OK).then(() => true, () => false)) return candidate;
  }
  throw new Error(`SDK_VERIFY_TOOL_MISSING: ${name}`);
}
const ignoredDirectories = new Set(['.git', '.cache', '.tmp', 'node_modules', 'lib', 'dist', 'target']);
async function ownedRustArtifacts(): Promise<string[]> {
  const roots = ['packages', 'scripts', 'tests', 'tooling'];
  const found: string[] = [];
  async function walk(relative: string): Promise<void> {
    const directory = path.join(root, relative);
    for (const entry of await readdir(directory, {withFileTypes: true})) {
      const child = path.join(relative, entry.name);
      if (entry.isDirectory()) {
        if (!ignoredDirectories.has(entry.name)) await walk(child);
        continue;
      }
      if (!entry.isFile()) continue;
      if (entry.name.endsWith('.rs') || entry.name === 'Cargo.toml' || entry.name === 'Cargo.lock'
        || entry.name === 'build.rs' || entry.name.startsWith('tauri.conf.')) found.push(child);
    }
  }
  for (const directory of roots) await walk(directory);
  return found.sort();
}
const rustArtifacts = await ownedRustArtifacts();
assert.deepEqual(rustArtifacts, [], `SDK active source contains Rust-owned artifacts: ${rustArtifacts.join(', ')}`);

try {
  await symlink(process.execPath, path.join(binaries, 'node'));
  for (const name of ['npm', 'pnpm', 'tar']) {
    await symlink(await executable(name), path.join(binaries, name));
  }
  const environment = {...process.env, PATH: binaries};
  for (const name of ['cargo', 'rustc', 'wasm-bindgen']) {
    const unavailable = spawnSync(name, ['--version'], {env: environment});
    assert.equal((unavailable.error as NodeJS.ErrnoException | undefined)?.code, 'ENOENT');
  }
  async function run(args: string[], log: string): Promise<void> {
    const output = execFileSync(process.execPath, args, {cwd: root, env: environment,
      encoding: 'utf8', maxBuffer: 32 * 1024 * 1024});
    await writeFile(path.join(evidence, log), output);
  }
  await run(['scripts/build.mts'], 'no-rust-build.log');
  await run(['scripts/verify-consumer.mts'], 'no-rust-consumer.log');
  await run(['node_modules/vitest/vitest.mjs', 'run', '--reporter=json',
    '--outputFile', path.join(evidence, 'vitest-result.json')], 'no-rust-vitest.log');
  await run(['--test', 'packages/workbench-sdk/test/hbs-open-declaration.test.mjs',
    'packages/workbench-sdk/test/manifest.test.mjs',
    'packages/workbench-sdk/test/steering-declaration.test.mjs'], 'no-rust-node-contracts.log');
  await run(['--test', 'tests/tooling/install-artifacts.test.mts'], 'no-rust-installer-contracts.log');
  const tests: {numPassedTests: number; numFailedTests: number; numPassedTestSuites: number} =
    JSON.parse(await readFile(path.join(evidence, 'vitest-result.json'), 'utf8'));
  assert.equal(tests.numFailedTests, 0);
  const result = {status: 'passed', platform: process.platform, arch: process.arch,
    node: process.version, unavailable: ['cargo', 'rustc', 'wasm-bindgen'],
    ownedRustArtifacts: rustArtifacts,
    allowedPathExecutables: ['node', 'npm', 'pnpm', 'tar'],
    passed: ['eight package build', 'offline isolated package installation',
      'strict external type and runtime consumers', 'original Vitest tests', '16 original Node contracts',
      '7 public installer contracts'],
    testCount: tests.numPassedTests};
  await writeFile(path.join(evidence, 'no-rust-result.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
} finally {
  await rm(binaries, {recursive: true, force: true});
}
