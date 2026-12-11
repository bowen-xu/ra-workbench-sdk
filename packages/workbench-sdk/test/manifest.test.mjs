import assert from "node:assert/strict";
import {test} from "node:test";
import {assertPluginCompatibility, decodePluginManifest, hasPluginFrontend, WORKBENCH_UI_RUNTIME, WORKBENCH_NATIVE_PROTOCOL_VERSION} from "../lib/index.js";
import {resolveBuiltinPlugins} from "../lib/composition.js";

function manifest(overrides = {}) {
  return {
    formatVersion: 1, id: "notes_fixture", version: "1.0.0", apiVersion: 1,
    entry: "assets/notes-fixture.js", styles: ["assets/notes-fixture.css"], uiRuntime: WORKBENCH_UI_RUNTIME,
    dependencies: {required: [], optional: []}, provides: [], consumes: {required: [], optional: []},
    ...overrides,
  };
}

test("decoded compatible package resolves with the existing dependency policy", () => {
  const raw = manifest();
  const decoded = decodePluginManifest(raw);
  assertPluginCompatibility(decoded);
  const resolved = resolveBuiltinPlugins([decoded], [decoded.id], []);
  assert.deepEqual(resolved.activationOrder, [decoded]);
  raw.styles.push("later.css");
  assert.deepEqual(decoded.styles, ["assets/notes-fixture.css"]);
});

const backgroundCapability = {id: "core.plugin-background-work", version: 1, provider: "core"};
const backgroundManifest = (overrides = {}) => manifest({formatVersion: 3,
  backend: {protocolVersion: 1, entry: "backend/main.mjs"},
  provides: [{id: "example.lookup", version: 1}],
  consumes: {required: [backgroundCapability], optional: []},
  data: {backgroundWork: [{name: "lookup", capability: "example.lookup", start: "start", advance: "advance", inspect: "inspect"}]},
  ...overrides});

test("background work requires the versioned Core capability before a consumer can activate", () => {
  for (const protocolVersion of [1, 2]) {
    const decoded = decodePluginManifest(backgroundManifest({backend: {protocolVersion, entry: "backend/main.mjs"}}));
    assertPluginCompatibility(decoded);
    assert.throws(() => resolveBuiltinPlugins([decoded], [decoded.id], []), {code: "plugin_capability_missing"});
    assert.deepEqual(resolveBuiltinPlugins([decoded], [decoded.id], [backgroundCapability]).activationOrder, [decoded]);
    assert.throws(() => resolveBuiltinPlugins([decoded], [decoded.id], [{...backgroundCapability, version: 2}]), {code: "plugin_capability_incompatible"});
  }
  for (const consumes of [
    {required: [], optional: [backgroundCapability]},
    {required: [{...backgroundCapability, version: 2}], optional: []},
    {required: [{...backgroundCapability, provider: "another_plugin"}], optional: []},
    {required: [{id: backgroundCapability.id, version: 1}], optional: []},
  ]) assert.throws(() => decodePluginManifest(backgroundManifest({consumes})), error => {
    assert.equal(error.diagnostic.field, "consumes.required"); return true;
  });
});

test("background work leaves absent and empty declarations on their original paths", () => {
  const noRequirement = {required: [], optional: []};
  const absent = decodePluginManifest(manifest({formatVersion: 3, backend: {protocolVersion: 1, entry: "backend/main.mjs"}, consumes: noRequirement}));
  assert.equal(Object.hasOwn(absent, "data"), false);
  const empty = decodePluginManifest(backgroundManifest({data: {backgroundWork: []}, consumes: noRequirement}));
  assert.deepEqual(empty.data, {backgroundWork: []});
  assert.deepEqual(resolveBuiltinPlugins([empty], [empty.id], []).activationOrder, [empty]);
  const {backend, ...withoutBackend} = backgroundManifest();
  assert.ok(backend);
  assert.throws(() => decodePluginManifest(withoutBackend), error => {assert.equal(error.diagnostic.field, "backend"); return true;});
  for (const backgroundWork of [null, {}, Array.from({length: 17}, () => ({}))]) {
    assert.throws(() => decodePluginManifest(backgroundManifest({data: {backgroundWork}})), error => {
      assert.equal(error.diagnostic.field, "data.backgroundWork"); return true;
    });
  }
});

const transformCapability = {id: "core.plugin-model-transforms", version: 1, provider: "core"};
const transformManifest = (overrides = {}) => manifest({formatVersion: 3,
  backend: {protocolVersion: 1, entry: "backend/main.mjs"},
  provides: [{id: "example.explain", version: 1}],
  consumes: {required: [transformCapability], optional: []},
  data: {modelTransforms: [{name: "explain", capability: "example.explain", prepare: "prepare", parse: "parse"}]},
  ...overrides});

test("model transforms require versioned Core support before frontend or headless activation", () => {
  for (const protocolVersion of [1, 2]) for (const frontend of [true, false]) {
    const raw = transformManifest({backend: {protocolVersion, entry: "backend/main.mjs"}});
    if (!frontend) {delete raw.entry; delete raw.styles; delete raw.uiRuntime;}
    const decoded = decodePluginManifest(raw);
    assertPluginCompatibility(decoded);
    assert.throws(() => resolveBuiltinPlugins([decoded], [decoded.id], []), {code: "plugin_capability_missing"});
    assert.deepEqual(resolveBuiltinPlugins([decoded], [decoded.id], [transformCapability]).activationOrder, [decoded]);
    assert.throws(() => resolveBuiltinPlugins([decoded], [decoded.id], [{...transformCapability, version: 2}]), {code: "plugin_capability_incompatible"});
  }
  for (const consumes of [
    {required: [], optional: [transformCapability]},
    {required: [{...transformCapability, version: 2}], optional: []},
    {required: [{...transformCapability, provider: "another_plugin"}], optional: []},
    {required: [{id: transformCapability.id, version: 1}], optional: []},
  ]) assert.throws(() => decodePluginManifest(transformManifest({consumes})), error => {
    assert.equal(error.diagnostic.field, "consumes.required"); return true;
  });
});

test("model transforms retain absent and empty metadata without requiring support", () => {
  const consumes = {required: [], optional: []};
  const absent = decodePluginManifest(manifest({formatVersion: 3, backend: {protocolVersion: 1, entry: "backend/main.mjs"}, consumes}));
  assert.equal(Object.hasOwn(absent, "data"), false);
  const empty = decodePluginManifest(transformManifest({data: {modelTransforms: []}, consumes}));
  assert.deepEqual(empty.data, {modelTransforms: []});
  assert.deepEqual(resolveBuiltinPlugins([empty], [empty.id], []).activationOrder, [empty]);
  const {backend, ...withoutBackend} = transformManifest();
  assert.ok(backend);
  assert.throws(() => decodePluginManifest(withoutBackend), error => {assert.equal(error.diagnostic.field, "backend"); return true;});
  for (const modelTransforms of [null, {}, Array.from({length: 17}, () => ({}))])
    assert.throws(() => decodePluginManifest(transformManifest({data: {modelTransforms}})), error => {
      assert.equal(error.diagnostic.field, "data.modelTransforms"); return true;
    });
});

const fileCapability = {id: "core.plugin-file-results", version: 1, provider: "core"};
const fileManifest = (overrides = {}) => manifest({formatVersion: 3,
  backend: {protocolVersion: 2, entry: "backend/main.mjs"},
  provides: [{id: "example.storage", version: 1}],
  consumes: {required: [fileCapability], optional: []},
  data: {fileResults: [{name: "list_file", capability: "example.storage", operation: "list", statement: "list"}]},
  ...overrides});

test("file result metadata requires an exact backend and supported Core capability", () => {
  for (const frontend of [true, false]) {
    const raw = fileManifest();
    if (!frontend) {delete raw.entry; delete raw.styles; delete raw.uiRuntime;}
    const decoded = decodePluginManifest(raw);
    assertPluginCompatibility(decoded);
    assert.throws(() => resolveBuiltinPlugins([decoded], [decoded.id], []), {code: "plugin_capability_missing"});
    assert.deepEqual(resolveBuiltinPlugins([decoded], [decoded.id], [fileCapability]).activationOrder, [decoded]);
    assert.throws(() => resolveBuiltinPlugins([decoded], [decoded.id], [{...fileCapability, version: 2}]), {code: "plugin_capability_incompatible"});
  }
  for (const consumes of [
    {required: [], optional: [fileCapability]},
    {required: [{...fileCapability, version: 2}], optional: []},
    {required: [{...fileCapability, provider: "other"}], optional: []},
    {required: [{id: fileCapability.id, version: 1}], optional: []},
  ]) assert.throws(() => decodePluginManifest(fileManifest({consumes})), error => {
    assert.equal(error.diagnostic.field, "consumes.required"); return true;
  });
  assert.throws(() => decodePluginManifest(fileManifest({backend: {protocolVersion: 1, entry: "backend/main.mjs"}})), error => {
    assert.equal(error.diagnostic.field, "backend.protocolVersion"); return true;
  });
});

test("absent and empty file result metadata keep the previous activation path", () => {
  const consumes = {required: [], optional: []};
  const absent = decodePluginManifest(manifest({formatVersion: 3, backend: {protocolVersion: 1, entry: "backend/main.mjs"}, consumes}));
  assert.equal(Object.hasOwn(absent, "data"), false);
  const empty = decodePluginManifest(fileManifest({data: {fileResults: []}, consumes, backend: {protocolVersion: 1, entry: "backend/main.mjs"}}));
  assert.deepEqual(empty.data, {fileResults: []});
  assert.deepEqual(resolveBuiltinPlugins([empty], [empty.id], []).activationOrder, [empty]);
  const {backend, ...withoutBackend} = fileManifest();
  assert.ok(backend);
  assert.throws(() => decodePluginManifest(withoutBackend), error => {assert.equal(error.diagnostic.field, "backend"); return true;});
  for (const fileResults of [null, {}, Array.from({length: 17}, () => ({}))])
    assert.throws(() => decodePluginManifest(fileManifest({data: {fileResults}})), error => {
      assert.equal(error.diagnostic.field, "data.fileResults"); return true;
    });
});

test("API/runtime mismatch retains identity and expected/actual versions before import", () => {
  for (const [changes, expected] of [
    [{apiVersion: 2}, {code: "plugin_api_incompatible", expectedVersion: 1, actualVersion: 2}],
    [{uiRuntime: "react@other"}, {code: "plugin_ui_runtime_incompatible", expectedVersion: WORKBENCH_UI_RUNTIME, actualVersion: "react@other"}],
  ]) {
    assert.throws(() => assertPluginCompatibility(decodePluginManifest(manifest(changes))), error => {
      assert.deepEqual(error.diagnostic, {pluginId: "notes_fixture", ...expected}); return true;
    });
  }
});

test("untrusted nested manifests fail with a precise field instead of a runtime TypeError", () => {
  for (const [input, field] of [
    [null, "manifest"], [manifest({dependencies: null}), "dependencies"],
    [manifest({styles: "style.css"}), "styles"],
    [manifest({consumes: {required: [null], optional: []}}), "consumes.required[0]"],
    [manifest({provides: [{id: "catalog", version: "1"}]}), "provides[0].version"],
    [manifest({id: "core"}), "id"], [manifest({formatVersion: 4}), "formatVersion"],
  ]) assert.throws(() => decodePluginManifest(input), error => {
    assert.equal(error.code, "plugin_manifest_invalid"); assert.equal(error.diagnostic.field, field); return true;
  });
});

test("entry and stylesheet paths cannot carry URLs, traversal or encoded separators", () => {
  for (const path of ["/entry.js", "../entry.js", "assets/../entry.js", "./entry.js", "assets//entry.js",
    "https://host/entry.js", "C:\\entry.js", "assets/%2e%2e/entry.js", "entry.js?x", "entry.js#x", "entry\0.js"]) {
    for (const changes of [{entry: path}, {styles: [path]}]) {
      assert.throws(() => decodePluginManifest(manifest(changes)), {code: "plugin_manifest_invalid"});
    }
  }
});

test("decoded package dependencies retain the original absence, duplicate and cycle diagnostics", () => {
  const required = {required: [{id: "provider", apiVersion: 1}], optional: []};
  const consumer = decodePluginManifest(manifest({dependencies: required}));
  assert.throws(() => resolveBuiltinPlugins([consumer], [consumer.id], []), {code: "plugin_dependency_missing"});
  assert.throws(() => resolveBuiltinPlugins([consumer, consumer], [consumer.id], []), {code: "plugin_duplicate_id"});
  const provider = decodePluginManifest(manifest({id: "provider", dependencies: {
    required: [{id: consumer.id, apiVersion: 1}], optional: [],
  }}));
  assert.throws(() => resolveBuiltinPlugins([consumer, provider], [consumer.id], []), {code: "plugin_dependency_cycle"});
});

test("a package publishes its own bounded display metadata for every format version", () => {
  const shown = {displayName: "笔记", description: "组织、搜索和管理笔记。"};
  const decoded = decodePluginManifest(manifest(shown));
  assert.equal(decoded.displayName, "笔记"); assert.equal(decoded.description, "组织、搜索和管理笔记。");
  const bare = decodePluginManifest(manifest());
  assert.equal("displayName" in bare, false); assert.equal("description" in bare, false);
  for (const [changes, field] of [[{displayName: ""}, "displayName"], [{displayName: " 笔记 "}, "displayName"],
    [{displayName: "笔".repeat(65)}, "displayName"], [{displayName: 3}, "displayName"],
    [{description: "笔".repeat(257)}, "description"], [{description: null}, "description"]]) {
    assert.throws(() => decodePluginManifest(manifest(changes)), error => {
      assert.equal(error.code, "plugin_manifest_invalid"); assert.equal(error.diagnostic.field, field); return true;
    });
  }
  const native = {protocolVersion: 1, os: "macos", arch: "aarch64", entry: "native/host"};
  for (const formatVersion of [2, 3]) {
    assert.equal(decodePluginManifest({...nativeManifest(), formatVersion, ...shown}).displayName, "笔记");
  }
});

function nativeManifest(overrides = {}) {
  const {entry: _entry, styles: _styles, uiRuntime: _uiRuntime, ...metadata} = manifest();
  return {...metadata, formatVersion: 2, id: "project_fixture",
    native: {protocolVersion: 1, os: "macos", arch: "aarch64", entry: "native/sample-host"}, ...overrides};
}

test("version 1 retains its decoded shape without interpreting unknown native metadata", () => {
  const decoded = decodePluginManifest(manifest({native: {args: ["ignored legacy metadata"]}}));
  assert.equal(decoded.formatVersion, 1);
  assert.equal("native" in decoded, false);
  assert.equal(hasPluginFrontend(decoded), true);
  assertPluginCompatibility(decoded);
});

test("native-only version 2 owns its declaration without requiring a UI runtime", () => {
  const raw = nativeManifest();
  const decoded = decodePluginManifest(raw);
  assert.equal(hasPluginFrontend(decoded), false);
  assert.equal("entry" in decoded, false);
  assert.equal("styles" in decoded, false);
  assert.equal("uiRuntime" in decoded, false);
  assert.deepEqual(decoded.native, raw.native);
  raw.native.entry = "changed-after-decoding";
  assert.equal(decoded.native.entry, "native/sample-host");
  assertPluginCompatibility(decoded);
});

test("version 2 accepts a frontend alone or together with the same package's backend", () => {
  for (const raw of [manifest({formatVersion: 2}), {...nativeManifest(),
    entry: "entry.js", styles: [], uiRuntime: WORKBENCH_UI_RUNTIME}]) {
    const decoded = decodePluginManifest(raw);
    assert.equal(hasPluginFrontend(decoded), true);
    assertPluginCompatibility(decoded);
  }
});

test("version 2 rejects missing entry kinds and every partial frontend declaration", () => {
  const {native: _native, ...noEntries} = nativeManifest();
  assert.throws(() => decodePluginManifest(noEntries), {code: "plugin_manifest_invalid"});
  const fields = {entry: "entry.js", styles: [], uiRuntime: WORKBENCH_UI_RUNTIME};
  for (let selection = 1; selection < 7; selection++) {
    const partial = Object.fromEntries(Object.entries(fields).filter((_field, index) => selection & (1 << index)));
    assert.throws(() => decodePluginManifest({...nativeManifest(), ...partial}), {code: "plugin_manifest_invalid"});
  }
});

test("native declarations reject unsupported shapes and every unknown execution field", () => {
  const base = nativeManifest().native;
  for (const [native, field] of [
    [null, "native"], [[], "native"], [{...base, protocolVersion: 0}, "native.protocolVersion"],
    [{...base, protocolVersion: 1.1}, "native.protocolVersion"], [{...base, protocolVersion: "1"}, "native.protocolVersion"],
    [{...base, os: "darwin"}, "native.os"], [{...base, arch: "arm64"}, "native.arch"],
    ...["args", "env", "cwd", "methods", "unexpected"].map(field => [{...base, [field]: []}, `native.${field}`]),
  ]) assert.throws(() => decodePluginManifest(nativeManifest({native})), error => {
    assert.equal(error.code, "plugin_manifest_invalid"); assert.equal(error.diagnostic.field, field); return true;
  });
});

test("native entry uses the same canonical relative path policy", () => {
  for (const entry of ["/host", "../host", "native/../host", "./host", "native//host", "https://host",
    "C:\\host", "native/%2e%2e/host", "host?x", "host#x", "host\0"]) {
    assert.throws(() => decodePluginManifest(nativeManifest({native: {...nativeManifest().native, entry}})), error => {
      assert.equal(error.code, "plugin_manifest_invalid"); assert.equal(error.diagnostic.field, "native.entry"); return true;
    });
  }
});

test("native operation declarations are generic, bounded, and unique", () => {
  const decoded = decodePluginManifest(nativeManifest({native: {...nativeManifest().native,
    operations: ["list_runtime_resources", "save_runtime_resource_file"]}}));
  assert.deepEqual(decoded.native.operations, ["list_runtime_resources", "save_runtime_resource_file"]);
  for (const operations of [["Bad"], ["duplicate", "duplicate"]]) {
    assert.throws(() => decodePluginManifest(nativeManifest({native: {...nativeManifest().native, operations}})),
      error => error.code === "plugin_manifest_invalid");
  }
});

test("native protocol compatibility is distinct from UI compatibility and host platform support", () => {
  const decoded = decodePluginManifest(nativeManifest({native: {...nativeManifest().native, protocolVersion: 3}}));
  assert.throws(() => assertPluginCompatibility(decoded), error => {
    assert.deepEqual(error.diagnostic, {pluginId: "project_fixture", code: "plugin_native_protocol_incompatible",
      expectedVersion: "1|2", actualVersion: 3}); return true;
  });
  for (const os of ["macos", "linux", "windows"]) for (const arch of ["aarch64", "x86_64"])
    assertPluginCompatibility(decodePluginManifest(nativeManifest({native: {...nativeManifest().native, os, arch}})));
  assert.throws(() => assertPluginCompatibility(decodePluginManifest({...nativeManifest(),
    entry: "entry.js", styles: [], uiRuntime: "react@other"})), {code: "plugin_ui_runtime_incompatible"});
});

test("native protocol metadata compatibility is independent of plugin identity", () => {
  assert.equal(WORKBENCH_NATIVE_PROTOCOL_VERSION, 1, "the original public v1 constant remains unchanged");
  for (const id of ["source_fixture", "project_fixture"]) for (const protocolVersion of [1, 2]) {
    const provides = id === "source_fixture" ? ["sample.note-trace-decision"]
      : protocolVersion === 1 ? ["project.import-preview"] : ["project.files", "project.import-preview"];
    const decoded = decodePluginManifest(nativeManifest({id,
      provides: provides.map(id => ({id, version: 1})),
      native: {...nativeManifest().native, protocolVersion}}));
    assertPluginCompatibility(decoded);
    assert.deepEqual(resolveBuiltinPlugins([decoded], [decoded.id], []).activationOrder, [decoded]);
  }
  for (const [id, protocolVersion, expectedVersion] of [
    ["source_fixture", 3, "1|2"], ["project_fixture", 3, "1|2"], ["other_native", 3, "1|2"],
  ]) assert.throws(() => assertPluginCompatibility(decodePluginManifest(nativeManifest({id,
    native: {...nativeManifest().native, protocolVersion}}))), error => {
    assert.deepEqual(error.diagnostic, {pluginId: id, code: "plugin_native_protocol_incompatible", expectedVersion,
      actualVersion: protocolVersion});
    return true;
  });
});

test("duplicate-review metadata decodes in native-only and combined packages without importing code", () => {
  const provides = ["sample.note-trace-decision", "sample.catalog-read", "sample.catalog-save",
    "sample.query-collections", "sample.bootstrap", "sample.annotation",
    "sample.mutation", "sample.duplicate-review"].map(id => ({id, version: 1}));
  for (const frontend of [false, true]) {
    const raw = nativeManifest({id: "source_fixture",
      native: {...nativeManifest().native, protocolVersion: 2},
      provides: frontend ? [{id: "source.catalog", version: 1},
        {id: "source.citations", version: 1}, ...provides] : provides,
      ...(frontend ? {entry: "index.js", styles: [], uiRuntime: WORKBENCH_UI_RUNTIME} : {})});
    const decoded = decodePluginManifest(raw);
    assertPluginCompatibility(decoded);
    assert.equal(hasPluginFrontend(decoded), frontend);
    assert.equal(decoded.provides.length, frontend ? 10 : 8);
    assert.deepEqual(decoded.provides.at(-1), {id: "sample.duplicate-review", version: 1});
    assert.deepEqual(resolveBuiltinPlugins([decoded], [decoded.id], []).activationOrder, [decoded]);
  }
});

test("version 3 keeps the package's agent section as declared, for Core to check with its data", () => {
  const base = {formatVersion: 3, backend: {protocolVersion: 1, entry: "backend/main.mjs"}};
  const agent = {tools: [{name: "lookup", description: "Look up.", parameters: {type: "object"}, operation: "lookup_entry"}],
    contextSources: [{kind: "note", operation: "read_context_source"}]};
  const decoded = decodePluginManifest(manifest({...base, agent}));
  assertPluginCompatibility(decoded);
  assert.deepEqual(decoded.agent, agent);
  assert.equal("agent" in decodePluginManifest(manifest(base)), false);
  for (const value of [null, [], "tools"]) assert.throws(() => decodePluginManifest(manifest({...base, agent: value})), error => {
    assert.equal(error.code, "plugin_manifest_invalid"); assert.equal(error.diagnostic.field, "agent"); return true;
  });
  // The earlier formats have no such section.
  for (const formatVersion of [1, 2]) assert.equal("agent" in decodePluginManifest(manifest({formatVersion, agent})), false);
});

test("static contributes.views and activationEvents decode strictly and stay absent when omitted", () => {
  const plain = decodePluginManifest(manifest());
  assert.equal("contributes" in plain, false);
  assert.equal("activationEvents" in plain, false);

  const contributes = {
    views: [{id: "library", title: "文献", icon: "library-big", priority: 300, sourceRole: "reader", homeTabId: "library"}],
  };
  const activationEvents = ["onView:library", "onCapability:source.citations", "onSourceRole:reader", "onSessionKind:manuscript", "onStartupFinished"];
  const decoded = decodePluginManifest(manifest({formatVersion: 3, contributes, activationEvents}));
  assert.deepEqual(decoded.contributes, contributes);
  assert.deepEqual(decoded.activationEvents, activationEvents);

  // Reserved view id, invalid icon name, unknown activation event, and duplicates are rejected.
  assert.throws(() => decodePluginManifest(manifest({contributes: {views: [{id: "settings", title: "S"}]}})), error => {
    assert.equal(error.diagnostic.field, "contributes.views[0].id"); return true;
  });
  assert.throws(() => decodePluginManifest(manifest({contributes: {views: [{id: "a", title: "A", icon: "BadIcon"}]}})), error => {
    assert.equal(error.diagnostic.field, "contributes.views[0].icon"); return true;
  });
  assert.throws(() => decodePluginManifest(manifest({activationEvents: ["onUnknown:foo"]})), error => {
    assert.equal(error.diagnostic.field, "activationEvents[0]"); return true;
  });
  assert.throws(() => decodePluginManifest(manifest({activationEvents: ["onView:a", "onView:a"]})), error => {
    assert.equal(error.diagnostic.field, "activationEvents[1]"); return true;
  });
});
