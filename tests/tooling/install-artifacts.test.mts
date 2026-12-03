import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {test, type TestContext} from 'node:test';
import {installationFiles, installArtifacts} from '../../scripts/install-artifacts.mts';

const names = ['core', 'writing', 'data', 'workbench-sdk', 'agent-api', 'semantic-engine-api',
  'workbench-backend-sdk', 'note-query', 'common-components'] as const;
interface FixtureArtifact {
  file: string;
  name: string;
  version: string;
  sha256: string;
  kind?: 'web' | 'tooling';
}
interface Fixture {
  readonly root: string;
  readonly source: string;
  readonly consumer: string;
  readonly installed: string;
  readonly artifacts: FixtureArtifact[];
}
const script = fileURLToPath(new URL('../../scripts/install-artifacts.mts', import.meta.url));

async function writeManifest(fixture: Fixture): Promise<void> {
  await fs.writeFile(path.join(fixture.source, 'sdk-artifacts.json'), JSON.stringify({formatVersion: 1,
    version: '0.1.0', artifacts: fixture.artifacts}, null, 2) + '\n');
}
async function writeArtifact(fixture: Fixture, owner: string, revision: number): Promise<FixtureArtifact> {
  const packageDirectory = path.join(fixture.root, 'packages', owner, 'package');
  await fs.mkdir(path.join(packageDirectory, 'lib'), {recursive: true});
  await fs.writeFile(path.join(packageDirectory, 'package.json'), JSON.stringify({
    name: '@research-assistant/' + owner, version: '0.1.0', type: 'module',
    exports: {'.': {types: './lib/index.d.ts', import: './lib/index.js'}}}) + '\n');
  await fs.writeFile(path.join(packageDirectory, 'lib/index.js'), `export const revision = ${revision};\n`);
  await fs.writeFile(path.join(packageDirectory, 'lib/index.d.ts'), 'export declare const revision: number;\n');
  const file = owner + '-0.1.0.tgz';
  const archive = path.join(fixture.source, file);
  const result = spawnSync('tar', ['-czf', archive, '-C', path.dirname(packageDirectory), 'package'], {encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  return {file, name: '@research-assistant/' + owner, version: '0.1.0',
    sha256: createHash('sha256').update(await fs.readFile(archive)).digest('hex')};
}
async function writeToolingArtifact(fixture: Fixture): Promise<FixtureArtifact> {
  const directory = path.join(fixture.root, 'tooling');
  await fs.mkdir(directory, {recursive: true});
  await fs.writeFile(path.join(directory, 'build-artifacts.mjs'), 'export const revision = 1;\n');
  const file = 'tooling-0.1.0.tar.gz';
  const archive = path.join(fixture.source, file);
  const result = spawnSync('tar', ['-czf', archive, '-C', fixture.root, 'tooling'], {encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  return {file, name: '@research-assistant/sdk-build-tools', version: '0.1.0', kind: 'tooling',
    sha256: createHash('sha256').update(await fs.readFile(archive)).digest('hex')};
}
async function setup(context: TestContext): Promise<Fixture> {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'ra-sdk-installer-'));
  context.after(async () => {await fs.rm(root, {recursive: true, force: true});});
  const source = path.join(root, 'artifacts'), consumer = path.join(root, 'consumer');
  await fs.mkdir(source, {recursive: true});
  await fs.mkdir(consumer, {recursive: true});
  await fs.writeFile(path.join(consumer, 'sdk-dependency.json'), '{"version":"0.1.0"}\n');
  const fixture: Fixture = {root, source, consumer, installed: path.join(consumer, '.dependencies/sdk'), artifacts: []};
  for (const [index, owner] of names.entries()) {
    const artifact = await writeArtifact(fixture, owner, 1);
    if (index % 2 === 0) artifact.kind = 'web';
    fixture.artifacts.push(artifact);
  }
  fixture.artifacts.push(await writeToolingArtifact(fixture));
  await writeManifest(fixture);
  return fixture;
}
async function snapshot(fixture: Fixture): Promise<unknown> {
  const files = await installationFiles(fixture.installed);
  const times = await Promise.all([...files.map(file => file.file), 'installation.json'].map(async file => {
    const stat = await fs.stat(path.join(fixture.installed, file));
    return {file, mtime: stat.mtimeMs};
  }));
  return {files, times, state: await fs.readFile(path.join(fixture.installed, 'installation.json'), 'utf8')};
}

test('CLI installs the nine public JS tarballs and build-tools archive in their owned layouts', async context => {
  const fixture = await setup(context);
  const result = spawnSync(process.execPath, [script, fixture.source, fixture.consumer], {encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Installed public SDK 0\.1\.0/u);
  for (const artifact of fixture.artifacts) {
    if (artifact.kind === 'tooling') {
      assert.deepEqual(await fs.readFile(path.join(fixture.installed, 'tooling', artifact.file)),
        await fs.readFile(path.join(fixture.source, artifact.file)));
      assert.equal(await fs.readFile(path.join(fixture.installed, 'tooling', 'build-artifacts.mjs'), 'utf8'),
        'export const revision = 1;\n');
      continue;
    }
    const owner = artifact.name.slice(artifact.name.indexOf('/') + 1);
    assert.deepEqual(await fs.readFile(path.join(fixture.installed, 'web', artifact.file)),
      await fs.readFile(path.join(fixture.source, artifact.file)));
    assert.equal(await fs.readFile(path.join(fixture.installed, 'web', owner, 'lib/index.js'), 'utf8'),
      'export const revision = 1;\n');
  }
  assert.deepEqual((await fs.readdir(fixture.installed)).sort(), ['installation.json', 'sdk-artifacts.json', 'tooling', 'web']);
});

test('bad hash rejects the replacement and preserves the complete previous installation', async context => {
  const fixture = await setup(context);
  await installArtifacts(fixture.source, fixture.consumer);
  const prior = await snapshot(fixture);
  const replacement = await writeArtifact(fixture, 'core', 2);
  fixture.artifacts[0] = {...replacement, sha256: '0'.repeat(64)};
  await writeManifest(fixture);
  await assert.rejects(installArtifacts(fixture.source, fixture.consumer), {message: 'SDK_ARTIFACT_CHANGED: core-0.1.0.tgz'});
  assert.deepEqual(await snapshot(fixture), prior);
});

test('verified reuse leaves every installed file mtime and installation receipt unchanged', async context => {
  const fixture = await setup(context);
  await installArtifacts(fixture.source, fixture.consumer);
  const epoch = new Date('2000-01-01T00:00:00.000Z');
  for (const file of [...(await installationFiles(fixture.installed)).map(entry => entry.file), 'installation.json']) {
    await fs.utimes(path.join(fixture.installed, file), epoch, epoch);
  }
  const prior = await snapshot(fixture);
  assert.equal(await installArtifacts(fixture.source, fixture.consumer), 'reused');
  assert.deepEqual(await snapshot(fixture), prior);
});

test('an altered installed payload invalidates reuse even when the source manifest is unchanged', async context => {
  const fixture = await setup(context);
  await installArtifacts(fixture.source, fixture.consumer);
  const payload = path.join(fixture.installed, 'web/note-query/lib/index.js');
  await fs.writeFile(payload, 'altered synthetic payload\n');
  assert.equal(await installArtifacts(fixture.source, fixture.consumer), 'installed');
  assert.equal(await fs.readFile(payload, 'utf8'), 'export const revision = 1;\n');
});

test('changed installation preserves mtimes of identical files and updates the changed package', async context => {
  const fixture = await setup(context);
  await installArtifacts(fixture.source, fixture.consumer);
  const epoch = new Date('2000-01-01T00:00:00.000Z');
  for (const file of await installationFiles(fixture.installed)) await fs.utimes(path.join(fixture.installed, file.file), epoch, epoch);
  fixture.artifacts[0] = await writeArtifact(fixture, 'core', 2);
  await writeManifest(fixture);
  assert.equal(await installArtifacts(fixture.source, fixture.consumer), 'installed');
  assert.equal((await fs.stat(path.join(fixture.installed, 'web/writing/lib/index.js'))).mtimeMs, epoch.getTime());
  assert.equal((await fs.stat(path.join(fixture.installed, 'web/core/lib/index.d.ts'))).mtimeMs, epoch.getTime());
  assert.ok((await fs.stat(path.join(fixture.installed, 'web/core/lib/index.js'))).mtimeMs > epoch.getTime());
  assert.equal(await fs.readFile(path.join(fixture.installed, 'web/core/lib/index.js'), 'utf8'), 'export const revision = 2;\n');
});

test('failed stage publication atomically restores the complete previous installation', async context => {
  const fixture = await setup(context);
  await installArtifacts(fixture.source, fixture.consumer);
  const prior = await snapshot(fixture);
  fixture.artifacts[0] = await writeArtifact(fixture, 'core', 2);
  await writeManifest(fixture);
  const originalRename = fs.rename;
  let rejected = false;
  context.mock.method(fs, 'rename', async (...args: Parameters<typeof fs.rename>) => {
    if (args[0] === fixture.installed + '.staging-' + process.pid && args[1] === fixture.installed) {
      rejected = true;
      throw Object.assign(new Error('injected stage publication failure'), {code: 'EIO'});
    }
    return originalRename(...args);
  });
  await assert.rejects(installArtifacts(fixture.source, fixture.consumer), {message: 'injected stage publication failure'});
  assert.equal(rejected, true);
  assert.deepEqual(await snapshot(fixture), prior);
});

test('pin mismatch is rejected before changing the existing installation', async context => {
  const fixture = await setup(context);
  await installArtifacts(fixture.source, fixture.consumer);
  const prior = await snapshot(fixture);
  await fs.writeFile(path.join(fixture.consumer, 'sdk-dependency.json'), '{"version":"0.2.0"}\n');
  await assert.rejects(installArtifacts(fixture.source, fixture.consumer), {message: 'SDK_ARTIFACT_VERSION_MISMATCH'});
  assert.deepEqual(await snapshot(fixture), prior);
});
