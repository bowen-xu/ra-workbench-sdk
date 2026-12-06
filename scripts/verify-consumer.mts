import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cp, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compilerExecutable} from './typescript-compiler.mts';

interface Artifact {file: string; name: string; version: string; sha256: string; kind?: 'web' | 'tooling'}
interface PackageMetadata {name: string; exports: Record<string, unknown>; peerDependencies?: Record<string, string>}

const root = fileURLToPath(new URL('../', import.meta.url));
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
    if (artifact.kind === 'tooling') {
      assert.match(entries, /(?:^|\/)tooling\/build-artifacts\.mjs(?:\n|$)/mu);
      continue;
    }
    if (artifact.name === '@research-assistant/common-components') {
      assert.match(entries, /(?:^|\/)lib\/gallery\/styles\.css(?:\n|$)/mu);
      assert.match(entries, /(?:^|\/)lib\/canvas\/styles\.css(?:\n|$)/mu);
    }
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
  const workspace = (await readFile(path.join(root, 'pnpm-workspace.yaml'), 'utf8'))
    .replace(/^storeDir:.*$/mu, `storeDir: ${JSON.stringify(path.join(root, '.cache/pnpm-store'))}`);
  const lines = workspace.trimEnd().split('\n');
  let overrides = lines.findIndex(line => /^overrides:\s*$/u.test(line));
  if (overrides < 0) {
    overrides = lines.length;
    lines.push('overrides:');
  }
  const nextSection = lines.findIndex((line, index) => index > overrides && /^[^\s#][^:]*:/u.test(line));
  lines.splice(nextSection < 0 ? lines.length : nextSection, 0, ...manifest.artifacts.map(artifact =>
    `  '${artifact.name}': ${JSON.stringify(`file:${path.join(artifactsDirectory, artifact.file)}`)}`));
  // Tiptap publishes caret ranges for its ProseMirror family. Pin the exact
  // lockfile identities here so an offline consumer check cannot resolve a
  // newer upstream package merely because it happens to be absent from the
  // disposable project store.
  const prosemirror = {
    'prosemirror-changeset': '2.4.6', 'prosemirror-commands': '1.7.2',
    'prosemirror-dropcursor': '1.8.4', 'prosemirror-gapcursor': '1.4.1',
    'prosemirror-history': '1.5.1', 'prosemirror-inputrules': '1.6.0',
    'prosemirror-keymap': '1.2.3', 'prosemirror-model': '1.25.13',
    'prosemirror-schema-list': '1.6.0', 'prosemirror-state': '1.4.4',
    'prosemirror-tables': '1.8.5', 'prosemirror-transform': '1.12.5',
    'prosemirror-view': '1.42.9',
  } as const;
  const lezer = {
    '@lezer/common': '1.5.5', '@lezer/highlight': '1.2.5', '@lezer/lr': '1.4.12',
    'fast-equals': '5.4.5',
  } as const;
  const overrideEnd = nextSection < 0 ? lines.length : nextSection;
  const existingOverrides = new Set(lines.slice(overrides + 1, overrideEnd)
    .map(line => line.match(/^\s*([^:#]+):/u)?.[1]?.replace(/^['"]|['"]$/gu, ''))
    .filter((name): name is string => name !== undefined));
  lines.splice(overrideEnd, 0, ...Object.entries(prosemirror)
    .filter(([name]) => !existingOverrides.has(name))
    .map(([name, version]) => `  '${name}': ${version}`),
    ...Object.entries(lezer)
      .filter(([name]) => !existingOverrides.has(name))
      .map(([name, version]) => `  '${name}': ${version}`));
  await writeFile(path.join(temporary, 'pnpm-workspace.yaml'), lines.join('\n') + '\n');
  await cp(path.join(root, 'patches'), path.join(temporary, 'patches'), {recursive: true});
  const install = execFileSync('pnpm', ['install', '--offline', '--ignore-scripts'], {
    cwd: temporary, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024});
  await writeFile(path.join(evidence, 'consumer-install.log'), install);

  const pureImports: string[] = [];
  const uiImports: string[] = [];
  const runtimeEntries: {specifier: string; json: boolean}[] = [];
  const standaloneSdkEntries = new Set(['.', './composition', './agent-writing', './agent-conversations']);
  let importIndex = 0;
  for (const metadata of packages) {
    const isUiPackage = metadata.name.endsWith('/workbench-sdk') || metadata.name.endsWith('/common-components');
    for (const entry of Object.keys(metadata.exports)) {
      if (entry.includes('*')) continue;
      const specifier = metadata.name + (entry === '.' ? '' : entry.slice(1));
      const declaration = `import * as entry${importIndex} from ${JSON.stringify(specifier)}; void entry${importIndex};`;
      importIndex += 1;
      const json = entry.endsWith('/provider-defaults');
      if (!json) (isUiPackage ? uiImports : pureImports).push(declaration);
      if (!isUiPackage || (metadata.name.endsWith('/workbench-sdk') && standaloneSdkEntries.has(entry))) {
        runtimeEntries.push({specifier, json});
      }
    }
  }
  await writeFile(path.join(temporary, 'pure.ts'), pureImports.join('\n') + `
    import {HbsSession, type HbsSessionOptions} from '@research-assistant/core/hbs';
    import {AgentConversationController} from '@research-assistant/data/agent';
    import {encodeJsonValue, decodeJsonValue, isJsonObject, type JsonEncodeValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
    const jsonMap: JsonEncodeValue = {items: [new Map<string, JsonEncodeValue>([['10', 10n], ['2', 2n]])]};
    const decodedJson: JsonValue = decodeJsonValue(encodeJsonValue(jsonMap));
    if (isJsonObject(decodedJson)) {
      const field: JsonValue | undefined = decodedJson.items; void field;
      // @ts-expect-error The object predicate preserves the public readonly contract.
      decodedJson.items = [];
    }
    // @ts-expect-error Non-string map keys require a domain serialization adapter.
    encodeJsonValue(new Map([[1n, 1n]]));
    // @ts-expect-error Decoding still returns ordinary JSON values, not maps.
    const decodedMap: JsonValue = new Map([['10', 10n]]);
    void decodedJson; void decodedMap;
    declare const options: HbsSessionOptions<string>;
    const opened: Promise<HbsSession<string>> = HbsSession.open({...options,
      requestId: sequence => {const value: number = sequence; return String(value);}});
    // @ts-expect-error Sequence remains numeric at the public package boundary.
    HbsSession.open({...options, requestId: (sequence: string) => sequence});
    // A note keeps only a reference to plugin content; its kind id is a public rule.
    import {NOTE_EMBED_KIND_PATTERN, type NoteEmbedContentV1} from '@research-assistant/core/notes';
    const embedContent: NoteEmbedContentV1 = {kind: 'embed', embedKind: 'diagram', targetId: 'd-1', labelSnapshot: '架构草图'};
    const embedKindAccepted: boolean = NOTE_EMBED_KIND_PATTERN.test(embedContent.embedKind);
    // @ts-expect-error A reference names its kind and target; a title alone is not one.
    const notEmbedContent: NoteEmbedContentV1 = {kind: 'embed', title: '架构草图'};
    void embedKindAccepted; void notEmbedContent;
    void opened; void AgentConversationController;
  `);
  await writeFile(path.join(temporary, 'ui.ts'), uiImports.join('\n') + `
    import {AgentConversationController as Shared} from '@research-assistant/data/agent';
    import {AgentConversationController as Facade} from '@research-assistant/workbench-sdk/agent-conversations';
    import {GalleryShell, type GalleryViewState} from '@research-assistant/common-components/gallery';
    import {CanvasEditorHeader, type AutosaveStatus} from '@research-assistant/common-components/canvas';
    declare const shared: Shared;
    const same: Facade = shared;
    const galleryView: GalleryViewState<'all', 'edited'> = {filter: 'all', sort: 'edited', layout: 'grid'};
    const status: AutosaveStatus = 'saved';
    // A plugin offers content to note embeds from the public contract alone.
    import type {NoteEmbedDisplay, NoteEmbedItem, NoteEmbedKind, NoteEmbedProvider, NoteEmbedReference} from '@research-assistant/workbench-sdk/domain-capabilities';
    const embedKinds: readonly NoteEmbedKind[] = [{kind: 'diagram', title: '图稿', menu: {subtext: '插入图稿的引用', aliases: ['矢量图'], group: '嵌入内容'}}];
    const embedItem: NoteEmbedItem = {targetId: 'd-1', title: '架构草图'};
    // The provider chooses what a block shows: here the content itself as a picture.
    const embedDisplay: NoteEmbedDisplay = {form: 'preview', image: new Blob(['picture']), width: 1600, height: 900};
    const embedProvider: NoteEmbedProvider = {kinds: async () => embedKinds,
      describe: async (kind, targetIds) => targetIds.map(targetId => ({targetId, state: 'available', title: kind, display: embedDisplay})),
      search: async (_kind, query) => ({items: [embedItem], nextCursor: query.cursor === null ? 'next' : null}),
      open: async (reference: NoteEmbedReference) => {const target: string = reference.targetId; void target;},
      onDeleted: async (note, removal) => {const permanent: boolean = removal.permanent; void permanent; void note.embeds[0];},
    };
    // @ts-expect-error A card state is available or missing; a provider cannot invent one.
    embedProvider.describe = async () => [{targetId: 'd-1', state: 'removed'}];
    // @ts-expect-error A display takes a form the editor draws; a provider cannot invent one.
    const inventedDisplay: NoteEmbedDisplay = {form: 'hologram'};
    void inventedDisplay;
    void embedProvider;
    void same; void GalleryShell; void galleryView; void CanvasEditorHeader; void status;
  `);
  const compiler = compilerExecutable();
  for (const file of ['pure.ts', 'ui.ts'] as const) {
    const config = {compilerOptions: {target: 'ES2022', module: 'NodeNext', moduleResolution: 'NodeNext',
      strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true,
      skipLibCheck: false, noEmit: true, lib: ['ES2022', 'DOM', 'ESNext.Disposable'], types: ['node'], listFiles: true}, files: [file]};
    const configPath = path.join(temporary, `${file}.json`);
    await writeFile(configPath, JSON.stringify(config, null, 2) + '\n');
    const files = execFileSync(compiler, ['-p', configPath], {cwd: temporary, encoding: 'utf8'});
    assert.doesNotMatch(files, /(?:\/apps\/(?:web|desktop)\/|\/packages\/(?:core|data|writing|workbench-sdk|common-components)\/src\/)/u);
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
    import {notePageId, NOTE_EMBED_KIND_PATTERN} from '@research-assistant/core/notes';
    import {parseManuscriptPath} from '@research-assistant/writing/manuscript-path';
    import {rustEqual, rustTrim, utf8Length, jsonField, compareUnicode} from '@research-assistant/workbench-backend-sdk/rust-values';
    import {CheckpointDecisionSerde} from '@research-assistant/workbench-backend-sdk/writing-checkpoint';
    import {FileChangeActionSerde} from '@research-assistant/workbench-backend-sdk/writing-file';
    import {decodeJsonValue, encodeJsonValue, jsonErrorDiagnostic} from '@research-assistant/workbench-backend-sdk/json-wire';
    import {SnapshotProjectionInputV1Serde} from '@research-assistant/workbench-backend-sdk/paper-context';
    import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
    import {encodePayload} from '@research-assistant/workbench-backend-sdk/paper-context-wire';
    let imported = 0;
    for (const entry of ${JSON.stringify(runtimeEntries)}) {
      const url = import.meta.resolve(entry.specifier);
      assert.doesNotMatch(url, /\\/packages\\/[^/]+\\/src\\//u);
      await import(entry.specifier, entry.json ? {with: {type: 'json'}} : undefined);
      imported += 1;
    }
    assert.equal(DataController, FacadeController);
    assert.equal(new TextDecoder().decode(encodeJsonValue(new Map([['10', 10n], ['2', 2n]]))), '{"10":10,"2":2}');
    assert.equal(new TextDecoder().decode(SnapshotProjectionInputV1Serde.encode({paperId: 'synthetic-paper', attachmentStatuses: [], contextItems: [], imageHashes: {'2': 'b', '10': 'a'}})), '{"paperId":"synthetic-paper","attachmentStatuses":[],"contextItems":[],"imageHashes":{"10":"a","2":"b"}}');
    const stringMap = defineSerde({kind: 'map', item: {kind: 'string'}});
    assert.equal(Buffer.from(encodePayload({'2': 'two', '10': 'ten'}, stringMap), 'base64').toString('hex'), 'a26231306374656e61326374776f');
    assert.equal(rustEqual(NaN, NaN), false);
    assert.equal(rustEqual(-0, 0), true);
    assert.equal(rustEqual({items: [1, 2]}, {items: [1, 2]}), true);
    assert.equal(rustEqual({value: null}, {}), false);
    assert.equal(rustTrim(String.fromCodePoint(0x85) + 'text' + String.fromCodePoint(0x85)), 'text');
    assert.equal(rustTrim(String.fromCodePoint(0xfeff) + 'text'), String.fromCodePoint(0xfeff) + 'text');
    assert.equal(utf8Length(String.fromCodePoint(0x1f600)), 4);
    assert.equal(jsonField({}, 'missing'), null);
    assert.equal(jsonField(null, 'missing'), null);
    assert.equal(compareUnicode(String.fromCodePoint(0x10000), String.fromCodePoint(0xffff)) > 0, true);
    assert.throws(() => decodeJsonValue(new TextEncoder().encode('{')), error => {
      assert.deepEqual(jsonErrorDiagnostic(error), {category: 'eof', line: 1, column: 1});
      assert.equal(error.code, 'InvalidJson');
      return true;
    });
    for (const reason of ['checkpointConflict', 'invalidCheckpoint', {managedBibliography: 'refs.bib'}]) {
      const decision = {phase: 'rejected', reason};
      assert.deepEqual(CheckpointDecisionSerde.decode(CheckpointDecisionSerde.encode(decision)), decision);
      assert.equal(new TextDecoder().decode(CheckpointDecisionSerde.encode(decision)), JSON.stringify(decision));
    }
    const rename = {kind: 'rename', touchDestination: false, onUnindexed: 'fileNotFound', rootMetadata: null};
    assert.deepEqual(FileChangeActionSerde.decode(FileChangeActionSerde.encode(rename)), rename);
    assert.equal(new TextDecoder().decode(FileChangeActionSerde.encode(rename)), JSON.stringify(rename));
    const manifest = decodePluginManifest({formatVersion: 1, id: 'external_consumer', version: '1.0.0', apiVersion: 1,
      entry: 'entry.js', styles: [], uiRuntime: WORKBENCH_UI_RUNTIME, dependencies: {required: [], optional: []},
      provides: [], consumes: {required: [], optional: []}});
    assertPluginCompatibility(manifest);
    assert.equal(resolveBuiltinPlugins([manifest], [manifest.id], []).activationOrder[0].id, manifest.id);
    assert.throws(() => decodePluginManifest({}), {code: 'plugin_manifest_invalid'});
    assert.equal(parseManuscriptPath('chapters/main.tex'), 'chapters/main.tex');
    assert.throws(() => parseManuscriptPath('../main.tex'));
    // Embed kind ids stay lower-case words, so a note can also print them in text.
    for (const accepted of ['diagram', 'a', 'x-y_1.z']) assert.equal(NOTE_EMBED_KIND_PATTERN.test(accepted), true, accepted);
    for (const refused of ['', 'Diagram', '1chart', '-chart', 'x'.repeat(65), 'char t', '图']) assert.equal(NOTE_EMBED_KIND_PATTERN.test(refused), false, refused);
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
        'HBS open, ordinary save and baseline', 'prompt resource', 'pure language value semantics',
        'writing checkpoint rejection owner', 'safe JSON category and byte location']}));
  `;
  await writeFile(path.join(temporary, 'runtime.mjs'), runtime);
  const runtimeResult = execFileSync(process.execPath, ['runtime.mjs'], {cwd: temporary, encoding: 'utf8'});
  await writeFile(path.join(evidence, 'consumer-runtime.json'), runtimeResult);
  await writeFile(path.join(evidence, 'consumer-result.json'), JSON.stringify({status: 'passed',
    sourceConsumer: 'isolated temporary project', packages: manifest.artifacts,
    pureExportCount: pureImports.length, uiExportCount: uiImports.length,
    installedOffline: true, installationScripts: false,
    pureSkipLibCheck: false, uiSkipLibCheck: false}, null, 2) + '\n');
  console.log(runtimeResult.trim());
} finally {
  await rm(temporary, {recursive: true, force: true});
}
