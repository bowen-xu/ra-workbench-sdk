import assert from "node:assert/strict";
import {test} from "node:test";
import {assertPluginCompatibility, decodePluginManifest} from "../lib/index.js";
import {decodePluginData, pluginTablePrefix} from "../../workbench-backend-sdk/lib/plugin-data.js";

const sha = "a".repeat(64);
function manifest(overrides = {}) {
  return {formatVersion: 3, id: "sample-notes", version: "1.0.0", apiVersion: 1,
    dependencies: {required: [], optional: []}, provides: [{id: "sample.storage", version: 1}], consumes: {required: [], optional: []},
    backend: {protocolVersion: 1, entry: "backend/main.mjs"},
    data: {
      migrations: [{version: 1, path: "data/0001.sql", sha256: sha}, {version: 2, path: "data/0002.sql", sha256: sha}],
      statements: [{id: "list", path: "data/list.sql", sha256: sha, access: "read", parameters: [], columns: [{dataType: "text", nullable: false}]},
        {id: "put", path: "data/put.sql", sha256: sha, access: "write", parameters: [{dataType: "text", nullable: false}], columns: []}],
      operations: [{name: "list_notes", capability: "sample.storage", access: "read"}],
    },
    ...overrides};
}
const field = (input, expected) => assert.throws(() => decodePluginManifest(input), error => {
  assert.equal(error.diagnostic.field, expected); return true;});
/** Core's strict decoding, with the manifest's path and capability rules. */
const strict = (input, expected) => assert.throws(() => decodePluginData(input.data, field => {throw Object.assign(new Error(field), {field});},
  value => {if (typeof value !== "string" || value.split("/").includes("..")) throw Object.assign(new Error("path"), {field: "path"}); return value;},
  input.provides.map(item => item.id), input.backend !== undefined), error => {assert.equal(error.field, expected); return true;});

test("a headless version 3 package declares data and a backend", () => {
  const decoded = decodePluginManifest(manifest());
  assertPluginCompatibility(decoded);
  assert.equal(decoded.formatVersion, 3);
  assert.deepEqual(decodePluginData(decoded.data, () => assert.fail(), value => value, ["sample.storage"], true).migrations.map(item => item.version), [1, 2]);
  assert.equal(decoded.backend.entry, "backend/main.mjs");
  assert.equal(pluginTablePrefix("sample-notes"), "sample_notes__");
});
test("migrations are contiguous from one, ids unique, reads declare columns", () => {
  const data = manifest().data;
  strict(manifest({data: {...data, migrations: [{version: 2, path: "a.sql", sha256: sha}]}}), "data.migrations[0].version");
  strict(manifest({data: {...data, statements: [data.statements[0], data.statements[0]]}}), "data.statements[1].id");
  strict(manifest({data: {...data, statements: [{...data.statements[0], columns: []}]}}), "data.statements[0].columns");
  strict(manifest({data: {...data, statements: [{...data.statements[1], columns: [{dataType: "text", nullable: true}]}]}}), "data.statements[0].columns");
  strict(manifest({data: {...data, migrations: [{version: 1, path: "../a.sql", sha256: sha}]}}), "path");
  strict(manifest({data: {...data, extra: []}}), "data.extra");
});
test("operations name a provided capability and need a backend", () => {
  const data = manifest().data;
  strict(manifest({data: {...data, operations: [{name: "x", capability: "other.storage", access: "read"}]}}), "data.operations[0].capability");
  strict(manifest({data: {...data, operations: [{name: "Bad", capability: "sample.storage", access: "read"}]}}), "data.operations[0].name");
  const {backend, ...withoutBackend} = manifest();
  assert.ok(backend);
  field({...withoutBackend, entry: "a.js", styles: [], uiRuntime: "x"}, "backend");
});
test("an unknown backend protocol is incompatible before any process starts", () => {
  assert.throws(() => assertPluginCompatibility(decodePluginManifest(manifest({backend: {protocolVersion: 9, entry: "b.mjs"}}))),
    error => {assert.equal(error.code, "plugin_backend_protocol_incompatible"); return true;});
});
test("a plugin declares the Core tables it references, its own triggers and views, and the Core views it reads", () => {
  const data = manifest().data;
  const decode = input => decodePluginData(input, () => assert.fail(), value => value, ["sample.storage"], true);
  const empty = decode(data);
  assert.deepEqual([empty.adopts, empty.foreignKeyTargets, empty.triggers, empty.views, empty.reads], [[], [], [], [], []]);
  const declared = decode({...data, adopts: ["legacy_notes"], foreignKeyTargets: ["research_projects"], triggers: ["legacy_trim"], views: ["legacy_open"], reads: ["core_view"]});
  assert.deepEqual([declared.adopts, declared.foreignKeyTargets, declared.triggers, declared.views, declared.reads],
    [["legacy_notes"], ["research_projects"], ["legacy_trim"], ["legacy_open"], ["core_view"]]);
  // Names are lower-case schema names, unique, and no SQLite-internal object.
  strict(manifest({data: {...data, triggers: ["Legacy"]}}), "data.triggers[0]");
  strict(manifest({data: {...data, views: ["sqlite_temp"]}}), "data.views[0]");
  strict(manifest({data: {...data, foreignKeyTargets: ["a", "a"]}}), "data.foreignKeyTargets[1]");
  // A table the plugin takes over is not a foreign key target, and a view it owns is not a Core view.
  strict(manifest({data: {...data, adopts: ["legacy_notes"], foreignKeyTargets: ["legacy_notes"]}}), "data.foreignKeyTargets[0]");
  strict(manifest({data: {...data, views: ["legacy_open"], reads: ["legacy_open"]}}), "data.reads[0]");
});
test("versions 1 and 2 do not accept data", () => {
  const {backend, data, ...base} = manifest({formatVersion: 2, native: {protocolVersion: 1, os: "macos", arch: "aarch64", entry: "host"}});
  assert.ok(backend && data);
  assert.equal("data" in decodePluginManifest({...base, data}), false);
});
