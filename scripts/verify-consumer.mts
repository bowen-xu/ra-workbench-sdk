import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

interface Artifact {file: string; name: string; version: string; sha256: string}
interface PackageMetadata {name: string; exports: Record<string, unknown>; peerDependencies?: Record<string, string>}

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const artifactsDirectory = path.join(root, '.tmp/artifacts');
const manifest: {artifacts: Artifact[]} = JSON.parse(await readFile(path.join(artifactsDirectory, 'sdk-artifacts.json'), 'utf8'));
const temporary = await mkdtemp(path.join(os.tmpdir(), 'ra-sdk-consumer-'));
const evidence = path.join(root, '.tmp/stages-3');
await mkdir(evidence, {recursive: true});
try {
  const dependencies: Record<string, string> = {};
  const packages: PackageMetadata[] = [];
  for (const artifact of manifest.artifacts) {
    const archive = path.join(artifactsDirectory, artifact.file);
    assert.equal(createHash('sha256').update(await readFile(archive)).digest('hex'), artifact.sha256);
    const entries = execFileSync('tar', ['-tzf', archive], {encoding: 'utf8'});
    assert.doesNotMatch(entries, /(?:^|\/)(?:Cargo\.(?:toml|lock)|[^\n/]+\.rs|[^\n/]+\.wasm)(?:\n|$)/mu);
    const metadata: PackageMetadata = JSON.parse(execFileSync('tar', ['-xOf', archive, 'package/package.json'], {encoding: 'utf8'}));
    packages.push(metadata);
    dependencies[artifact.name] = `file:${archive}`;
    Object.assign(dependencies, metadata.peerDependencies);
  }
  dependencies['react-dom'] = '19.2.8';
  dependencies['@types/react-dom'] = '19.2.3';
  dependencies['@types/node'] = '25.0.3';
  await writeFile(path.join(temporary, 'package.json'), JSON.stringify({name: 'sdk-artifact-consumer',
    private: true, type: 'module', packageManager: 'pnpm@11.9.0', dependencies}, null, 2) + '\n');
  let workspace = (await readFile(path.join(root, 'pnpm-workspace.yaml'), 'utf8'))
    .replace(/^storeDir:.*$/mu, `storeDir: ${JSON.stringify(path.join(root, '.cache/pnpm-store'))}`);
  if (!/^overrides:/mu.test(workspace)) workspace += '\noverrides:\n';
  for (const artifact of manifest.artifacts) {
    workspace += `  '${artifact.name}': ${JSON.stringify(`file:${path.join(artifactsDirectory, artifact.file)}`)}\n`;
  }
  await writeFile(path.join(temporary, 'pnpm-workspace.yaml'), workspace);
  const install = execFileSync('pnpm', ['install', '--offline', '--ignore-scripts'], {
    cwd: temporary, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024});
  await writeFile(path.join(evidence, 'consumer-install.log'), install);

  const pureImports: string[] = [];
  const uiImports: string[] = [];
  const runtimeEntries: {specifier: string; json: boolean}[] = [];
  const standaloneSdkEntries = new Set(['.', './composition', './agent-writing', './agent-conversations']);
  let importIndex = 0;
  for (const metadata of packages) {
    for (const entry of Object.keys(metadata.exports)) {
      if (entry.includes('*')) continue;
      const specifier = metadata.name + (entry === '.' ? '' : entry.slice(1));
      const declaration = `import * as entry${importIndex} from ${JSON.stringify(specifier)}; void entry${importIndex};`;
      importIndex += 1;
      const json = entry.endsWith('/provider-defaults');
      if (!json) (metadata.name.endsWith('/workbench-sdk') ? uiImports : pureImports).push(declaration);
      if (!metadata.name.endsWith('/workbench-sdk') || standaloneSdkEntries.has(entry)) {
        runtimeEntries.push({specifier, json});
      }
    }
  }
  await writeFile(path.join(temporary, 'pure.ts'), pureImports.join('\n') + `
    import {HbsSession, type HbsSessionOptions} from '@research-assistant/core/hbs';
    import {AgentConversationController} from '@research-assistant/data/agent';
    declare const options: HbsSessionOptions<string>;
    const opened: Promise<HbsSession<string>> = HbsSession.open({...options,
      requestId: sequence => {const value: number = sequence; return String(value);}});
    // @ts-expect-error Sequence remains numeric at the public package boundary.
    HbsSession.open({...options, requestId: (sequence: string) => sequence});
    void opened; void AgentConversationController;
  `);
  await writeFile(path.join(temporary, 'ui.ts'), uiImports.join('\n') + `
    import {AgentConversationController as Shared} from '@research-assistant/data/agent';
    import {AgentConversationController as Facade} from '@research-assistant/workbench-sdk/agent-conversations';
    declare const shared: Shared;
    const same: Facade = shared;
    void same;
  `);
  const compiler = require.resolve('typescript/bin/tsc');
  for (const [file, skipLibCheck] of [['pure.ts', false], ['ui.ts', true]] as const) {
    const config = {compilerOptions: {target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler',
      strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true,
      skipLibCheck, noEmit: true, lib: ['ES2022', 'DOM'], types: ['node'], listFiles: true}, files: [file]};
    const configPath = path.join(temporary, `${file}.json`);
    await writeFile(configPath, JSON.stringify(config, null, 2) + '\n');
    const files = execFileSync(process.execPath, [compiler, '-p', configPath], {cwd: temporary, encoding: 'utf8'});
    assert.doesNotMatch(files, /(?:\/apps\/(?:web|desktop)\/|\/packages\/(?:core|data|writing|workbench-sdk)\/src\/)/u);
    await writeFile(path.join(evidence, `consumer-${file}.log`), files);
  }
  const runtime = `
    import assert from 'node:assert/strict';
    import {readFile} from 'node:fs/promises';
    import {decodePluginManifest, assertPluginCompatibility, WORKBENCH_UI_RUNTIME} from '@research-assistant/workbench-sdk';
    import {resolveBuiltinPlugins} from '@research-assistant/workbench-sdk/composition';
    import {AgentConversationController as DataController} from '@research-assistant/data/agent';
    import {AgentConversationController as FacadeController} from '@research-assistant/workbench-sdk/agent-conversations';
    import {HbsSession, createNoteDocumentAdapter} from '@research-assistant/core/hbs';
    import {notePageId} from '@research-assistant/core/notes';
    import {parseManuscriptPath} from '@research-assistant/writing/manuscript-path';
    let imported = 0;
    for (const entry of ${JSON.stringify(runtimeEntries)}) {
      const url = import.meta.resolve(entry.specifier);
      assert.doesNotMatch(url, /\\/packages\\/[^/]+\\/src\\//u);
      await import(entry.specifier, entry.json ? {with: {type: 'json'}} : undefined);
      imported += 1;
    }
    assert.equal(DataController, FacadeController);
    const manifest = decodePluginManifest({formatVersion: 1, id: 'external_consumer', version: '1.0.0', apiVersion: 1,
      entry: 'entry.js', styles: [], uiRuntime: WORKBENCH_UI_RUNTIME, dependencies: {required: [], optional: []},
      provides: [], consumes: {required: [], optional: []}});
    assertPluginCompatibility(manifest);
    assert.equal(resolveBuiltinPlugins([manifest], [manifest.id], []).activationOrder[0].id, manifest.id);
    assert.throws(() => decodePluginManifest({}), {code: 'plugin_manifest_invalid'});
    assert.equal(parseManuscriptPath('chapters/main.tex'), 'chapters/main.tex');
    assert.throws(() => parseManuscriptPath('../main.tex'));
    const document = {schemaVersion: 1, pageId: notePageId('consumer-page'), blocks: []};
    let snapshot = {version: 0, saved: document, baseline: document};
    let checkpoint;
    const adapter = createNoteDocumentAdapter((left, right) => left === right ? [] :
      [{fromA: 0, toA: left.length, fromB: 0, toB: right.length}]);
    const session = await HbsSession.open({adapter, requestId: sequence => 'consumer-' + sequence,
      port: {read: async () => snapshot, commit: async request => {
        snapshot = {version: snapshot.version + 1, saved: request.saved, baseline: request.baseline}; return snapshot;
      }}, preservation: {load: () => checkpoint, save: value => {checkpoint = value;}}});
    session.edit({...document, title: 'Saved'});
    await session.save();
    assert.equal(snapshot.saved.title, 'Saved');
    assert.equal(snapshot.baseline.title, 'Saved');
    session.dispose();
    const prompt = await readFile(new URL(import.meta.resolve('@research-assistant/core/prompts/structured-task.md')), 'utf8');
    assert.ok(prompt.length > 0);
    console.log(JSON.stringify({status: 'passed', imported, sameConversationConstructor: true,
      checks: ['public export closure', 'manifest compatibility and stable diagnostics', 'manuscript path policy',
        'HBS open, ordinary save and baseline', 'prompt resource']}));
  `;
  await writeFile(path.join(temporary, 'runtime.mjs'), runtime);
  const runtimeResult = execFileSync(process.execPath, ['runtime.mjs'], {cwd: temporary, encoding: 'utf8'});
  await writeFile(path.join(evidence, 'consumer-runtime.json'), runtimeResult);
  await writeFile(path.join(evidence, 'consumer-result.json'), JSON.stringify({status: 'passed',
    sourceConsumer: 'isolated temporary project', packages: manifest.artifacts,
    pureExportCount: pureImports.length, uiExportCount: uiImports.length,
    installedOffline: true, installationScripts: false,
    pureSkipLibCheck: false, uiSkipLibCheck: true}, null, 2) + '\n');
  console.log(runtimeResult.trim());
} finally {
  await rm(temporary, {recursive: true, force: true});
}
