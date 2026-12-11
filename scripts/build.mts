import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cp, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compilerExecutable} from './typescript-compiler.mts';

const root = fileURLToPath(new URL('../', import.meta.url));
const compiler = compilerExecutable();
const names = ['core', 'data', 'workbench-sdk', 'agent-api',
  'semantic-engine-api', 'workbench-backend-sdk', 'note-query', 'common-components', 'agent-core'] as const;
/** The shared Agent lifecycle contracts are published beside the SDK packages so a
 * plugin's backend consumes the same helpers the host does (plan 5.18, fourth step,
 * seventh slice); the sources live in the Workbench checkout beside this repository. */
const externalSources: Record<string, string> = {"agent-core": path.join(root, '..', 'ra-workbench', 'packages', 'agent-core')};

interface PackageMetadata {
  name: string;
  version: string;
  exports: Record<string, unknown>;
  files?: string[];
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

function artifactExports(value: unknown): unknown {
  if (typeof value === 'string' && value.startsWith('./src/') && value.endsWith('.ts')) {
    const stem = `./lib/${value.slice(6, -3)}`;
    return {types: `${stem}.d.ts`, default: `${stem}.js`};
  }
  if (typeof value === 'string' && value.startsWith('./src/') && value.endsWith('.json')) {
    return `./lib/${value.slice(6)}`;
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, artifactExports(child)]));
  }
  return value;
}

function run(command: string, args: string[], cwd = root): void {
  execFileSync(command, args, {cwd, stdio: 'inherit'});
}

const output = path.join(root, '.tmp/artifacts');
await mkdir(output, {recursive: true});
const cache = path.join(root, '.cache/sdk-build');
await mkdir(cache, {recursive: true});
const work = await mkdtemp(path.join(cache, 'build-'));
const artifacts: {file: string; name: string; version: string; sha256: string; kind: 'web' | 'tooling'}[] = [];
try {
  for (const name of names) {
    const source = externalSources[name] ?? path.join(root, 'packages', name);
    const stage = path.join(work, name);
    await mkdir(stage, {recursive: true});
    const metadata: PackageMetadata = JSON.parse(await readFile(path.join(source, 'package.json'), 'utf8'));
    // A Workbench package whose imports end in .mts rewrites them in the emitted JavaScript.
    const rewrite = name === 'agent-core' ? {rewriteRelativeImportExtensions: true} : {};
    const configuration = {
      extends: path.join(source, 'tsconfig.json'),
      compilerOptions: {noEmit: false, declaration: true, declarationMap: false, composite: false,
        module: 'NodeNext', moduleResolution: 'NodeNext',
        strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true,
        skipLibCheck: false, types: [],
        lib: ['ES2023', 'DOM', 'ESNext.Disposable', 'ESNext.Array'],
        rootDir: path.join(source, 'src'), outDir: path.join(stage, 'lib'), ...rewrite},
      include: [path.join(source, 'src')],
      exclude: ['**/*.test.ts', '**/*.test.tsx', '**/*.testSupport.ts'].map(pattern => path.join(source, pattern)),
    };
    const configFile = path.join(stage, 'tsconfig.json');
    await writeFile(configFile, JSON.stringify(configuration, null, 2) + '\n');
    run(compiler, ['-p', configFile]);
    await cp(path.join(source, 'src'), path.join(stage, 'lib'), {recursive: true,
      filter: async file => (await stat(file)).isDirectory() || /(?:\.json|\.d(?:\.[a-z0-9]+)?\.ts|\.css)$/u.test(file)});
    await rm(path.join(source, 'lib'), {recursive: true, force: true});
    await cp(path.join(stage, 'lib'), path.join(source, 'lib'), {recursive: true});
    metadata.exports = artifactExports(metadata.exports) as Record<string, unknown>;
    metadata.files = ['lib'];
    for (const [id, version] of Object.entries(metadata.dependencies ?? {})) {
      if (!version.startsWith('workspace:')) continue;
      const dependencyName = id.split('/')[1];
      if (!dependencyName) throw new Error(`SDK_BUILD_DEPENDENCY_INVALID: ${id}`);
      const dependency: PackageMetadata = JSON.parse(await readFile(
        path.join(root, 'packages', dependencyName, 'package.json'), 'utf8'));
      metadata.dependencies![id] = dependency.version;
    }
    delete metadata.scripts;
    delete metadata.devDependencies;
    if (name === 'core') {
      await cp(path.join(source, 'prompts'), path.join(stage, 'prompts'), {recursive: true});
      metadata.files.push('prompts');
    }
    await writeFile(path.join(stage, 'package.json'), JSON.stringify(metadata, null, 2) + '\n');
    const filename = `${name}-${metadata.version}.tgz`;
    run('npm', ['--cache', path.join(root, '.cache/npm'), 'pack', '--silent', '--pack-destination', output], stage);
    const packed = (await readdir(output)).find(file => file ===
      `${metadata.name.replace(/^@/u, '').replace('/', '-')}-${metadata.version}.tgz`);
    if (!packed) throw new Error(`SDK_BUILD_ARCHIVE_MISSING: ${name}`);
    const archive = await readFile(path.join(output, packed));
    await writeFile(path.join(output, filename), archive);
    artifacts.push({file: filename, name: metadata.name, version: metadata.version, kind: 'web',
      sha256: createHash('sha256').update(archive).digest('hex')});
  }
  const toolingVersion = '0.1.0';
  const toolingFile = `tooling-${toolingVersion}.tar.gz`;
  const toolingStage = path.join(work, 'tooling');
  await mkdir(toolingStage, {recursive: true});
  run(compiler, ['--noCheck', '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
    '--rewriteRelativeImportExtensions', '--outDir', toolingStage, '--rootDir', path.join(root, 'tooling'),
    ...((await readdir(path.join(root, 'tooling'))).filter(file => file.endsWith('.mts')).map(file => path.join(root, 'tooling', file)))], root);
  await cp(path.join(root, 'tooling/runtime-note-sdk-surface.json'), path.join(toolingStage, 'runtime-note-sdk-surface.json'));
  await cp(path.join(root, 'tooling/runtime-sdk-surface.json'), path.join(toolingStage, 'runtime-sdk-surface.json'));
  run('tar', ['-czf', path.join(output, toolingFile), '-C', work, 'tooling']);
  const toolingArchive = await readFile(path.join(output, toolingFile));
  artifacts.push({file: toolingFile, name: '@research-assistant/sdk-build-tools', version: toolingVersion,
    kind: 'tooling', sha256: createHash('sha256').update(toolingArchive).digest('hex')});
  await cp(path.join(root, 'scripts/install-artifacts.mts'), path.join(output, 'install-sdk.mts'));
  await writeFile(path.join(output, 'sdk-artifacts.json'), JSON.stringify({formatVersion: 1,
    version: '0.1.0', artifacts}, null, 2) + '\n');
  console.log(JSON.stringify({status: 'passed', output, artifacts}));
} finally {
  await rm(work, {recursive: true, force: true});
}
