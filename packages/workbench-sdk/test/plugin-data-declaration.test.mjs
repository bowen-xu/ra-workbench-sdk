import assert from "node:assert/strict";
import {test} from "node:test";
import {assertPluginCompatibility, decodePluginManifest} from "../lib/index.js";
import {decodePluginData, pluginTablePrefix} from "../../workbench-backend-sdk/lib/plugin-data.js";
import {decodeBackendMessage, decodeHostMessage, encodeFrame} from "../../workbench-backend-sdk/lib/plugin-backend.js";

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
test("operation exact JSON encoding is explicit; existing declarations keep their shape", () => {
  const data = manifest().data;
  const decode = input => decodePluginData(input, () => assert.fail(), value => value, ["sample.storage"], true);
  assert.deepEqual(decode(data).operations, [{name: "list_notes", capability: "sample.storage", access: "read"}]);
  const operation = {...data.operations[0], encoding: "exact-json"};
  assert.deepEqual(decode({...data, operations: [operation]}).operations, [operation]);
  for (const encoding of ["json", "EXACT-JSON", null, 1]) {
    strict(manifest({data: {...data, operations: [{...operation, encoding}]}}), "data.operations[0].encoding");
  }
});
const background = () => {
  const base = manifest();
  return {...base, data: {...base.data, operations: [
    {name: "start", capability: "sample.storage", access: "write"},
    {name: "advance", capability: "sample.storage", access: "write"},
    {name: "inspect", capability: "sample.storage", access: "read"},
  ], backgroundWork: [{name: "lookup", capability: "sample.storage", start: "start", advance: "advance", inspect: "inspect"}]}};
};
test("background work is optional and binds fixed operations of the same capability", () => {
  const decode = input => decodePluginData(input.data, () => assert.fail(), value => value, input.provides.map(item => item.id), true);
  const original = decode(manifest());
  assert.equal(Object.hasOwn(original, "backgroundWork"), false);
  const empty = decode({...manifest(), data: {...manifest().data, backgroundWork: []}});
  assert.deepEqual(empty.backgroundWork, []);
  const input = background(), decoded = decode(input);
  assert.deepEqual(decoded.backgroundWork, input.data.backgroundWork);
  assert.notEqual(decoded.backgroundWork[0], input.data.backgroundWork[0]);
  const sixteen = {...input, data: {...input.data, backgroundWork: Array.from({length: 16}, (_, index) => ({...input.data.backgroundWork[0], name: `work_${index}`}))}};
  assert.equal(decode(sixteen).backgroundWork.length, 16);
});
test("background work refuses unknown fields, invalid identities and incompatible operation references", () => {
  const input = background(), work = input.data.backgroundWork[0];
  for (const [entry, expected] of [
    [{...work, extra: true}, "extra"], [{...work, name: "Bad"}, "name"], [{...work, capability: "other"}, "capability"],
    [{...work, start: "missing"}, "start"], [{...work, advance: "inspect"}, "advance"], [{...work, inspect: "start"}, "inspect"],
    [{...work, start: null}, "start"], [{...work, inspect: undefined}, "inspect"],
  ]) strict({...input, data: {...input.data, backgroundWork: [entry]}}, `data.backgroundWork[0].${expected}`);
  strict({...input, data: {...input.data, backgroundWork: [work, work]}}, "data.backgroundWork[1].name");
  strict({...input, data: {...input.data, backgroundWork: null}}, "data.backgroundWork");
  strict({...input, data: {...input.data, backgroundWork: Array.from({length: 17}, (_, index) => ({...work, name: `work_${index}`}))}}, "data.backgroundWork");
  for (const name of ["start", "advance", "inspect"]) {
    const operations = input.data.operations.map(operation => operation.name === name ? {...operation, capability: "other"} : operation);
    strict({...input, provides: [...input.provides, {id: "other", version: 1}], data: {...input.data, operations}}, `data.backgroundWork[0].${name}`);
  }
  const {backend, ...withoutBackend} = input;
  assert.ok(backend);
  strict(withoutBackend, "backend");
});
test("background work stages require ordinary JSON without restricting unrelated exact operations", () => {
  const input = background();
  for (const name of ["start", "advance", "inspect"]) {
    const operations = input.data.operations.map(operation => operation.name === name ? {...operation, encoding: "exact-json"} : operation);
    strict({...input, data: {...input.data, operations}}, `data.backgroundWork[0].${name}`);
  }
  const ordinaryExact = {name: "read_exact", capability: "sample.storage", access: "read", encoding: "exact-json"};
  const decoded = decodePluginData({...input.data, operations: [...input.data.operations, ordinaryExact]},
    () => assert.fail(), value => value, ["sample.storage"], true);
  assert.deepEqual(decoded.operations.at(-1), ordinaryExact);
  assert.deepEqual(decoded.backgroundWork, input.data.backgroundWork);
});
const transforms = () => {
  const base = manifest();
  return {...base, data: {...base.data, operations: [
    {name: "prepare", capability: "sample.storage", access: "read"},
    {name: "parse", capability: "sample.storage", access: "read"},
  ], modelTransforms: [{name: "explain", capability: "sample.storage", prepare: "prepare", parse: "parse"}]}};
};
const fileResults = () => {
  const base = manifest(), operation = {...base.data.operations[0], encoding: "exact-json"};
  return {...base, backend: {...base.backend, protocolVersion: 2}, data: {...base.data, operations: [operation],
    fileResults: [{name: "notes_file", capability: "sample.storage", operation: operation.name, statement: "list"}]}};
};
test("file results are optional and pin an exact read operation to one declared text statement", () => {
  const decode = input => decodePluginData(input.data, () => assert.fail(), value => value, input.provides.map(item => item.id), true);
  const original = decode(manifest());
  assert.equal(Object.hasOwn(original, "fileResults"), false);
  assert.deepEqual(decode({...manifest(), data: {...manifest().data, fileResults: []}}).fileResults, []);
  const input = fileResults(), decoded = decode(input);
  assert.deepEqual(decoded.fileResults, input.data.fileResults);
  assert.notEqual(decoded.fileResults[0], input.data.fileResults[0]);
  input.data.fileResults[0].name = "changed";
  assert.equal(decoded.fileResults[0].name, "notes_file");
  const shared = fileResults(), second = {...shared.data.operations[0], name: "another_read"};
  shared.data.operations.push(second);
  shared.data.fileResults.push({...shared.data.fileResults[0], name: "another_file", operation: second.name});
  assert.equal(decode(shared).fileResults.length, 2);
  const many = fileResults(), template = many.data.operations[0];
  many.data.operations = Array.from({length: 16}, (_, index) => ({...template, name: `read_${index}`}));
  many.data.fileResults = many.data.operations.map((operation, index) => ({...many.data.fileResults[0], name: `file_${index}`, operation: operation.name}));
  assert.equal(decode(many).fileResults.length, 16);
});
test("file results reject malformed declarations and references outside their read contract", () => {
  const input = fileResults(), file = input.data.fileResults[0];
  for (const [entry, suffix] of [
    [{...file, extra: true}, "extra"], [{...file, name: "Bad"}, "name"],
    [{...file, capability: "other"}, "capability"], [{...file, operation: "missing"}, "operation"],
    [{...file, statement: "missing"}, "statement"], [{...file, statement: "put"}, "statement"],
  ]) strict({...input, data: {...input.data, fileResults: [entry]}}, `data.fileResults[0].${suffix}`);
  strict({...input, data: {...input.data, fileResults: [file, file]}}, "data.fileResults[1].name");
  strict({...input, data: {...input.data, fileResults: [file, {...file, name: "second"}]}}, "data.fileResults[1].operation");
  for (const value of [null, {}, Array.from({length: 17}, () => file)])
    strict({...input, data: {...input.data, fileResults: value}}, "data.fileResults");
  for (const change of [{access: "write"}, {encoding: undefined}, {capability: "other.storage"}]) {
    const operations = input.data.operations.map(operation => ({...operation, ...change}));
    strict({...input, provides: [...input.provides, {id: "other.storage", version: 1}], data: {...input.data, operations}}, "data.fileResults[0].operation");
  }
  for (const columns of [[], [{dataType: "integer", nullable: false}], [input.data.statements[0].columns[0], input.data.statements[0].columns[0]]]) {
    const statements = [{...input.data.statements[0], columns}, input.data.statements[1]];
    strict({...input, data: {...input.data, statements}}, columns.length === 0 ? "data.statements[0].columns" : "data.fileResults[0].statement");
  }
  const {backend, ...withoutBackend} = input;
  assert.ok(backend);
  strict(withoutBackend, "backend");
});
test("model transforms preserve absence and empty shape and bind distinct ordinary read operations", () => {
  const decode = input => decodePluginData(input.data, () => assert.fail(), value => value, input.provides.map(item => item.id), true);
  assert.equal(Object.hasOwn(decode(manifest()), "modelTransforms"), false);
  assert.deepEqual(decode({...manifest(), data: {...manifest().data, modelTransforms: []}}).modelTransforms, []);
  const input = transforms(), decoded = decode(input);
  assert.deepEqual(decoded.modelTransforms, input.data.modelTransforms);
  assert.notEqual(decoded.modelTransforms[0], input.data.modelTransforms[0]);
  input.data.modelTransforms[0].parse = "changed";
  assert.equal(decoded.modelTransforms[0].parse, "parse");
  const many = Array.from({length: 16}, (_, index) => ({name: `action_${index}`, capability: "sample.storage", prepare: `prepare_${index}`, parse: `parse_${index}`}));
  const operations = many.flatMap(item => [item.prepare, item.parse].map(name => ({name, capability: item.capability, access: "read"})));
  assert.equal(decode({...transforms(), data: {...transforms().data, operations, modelTransforms: many}}).modelTransforms.length, 16);
});
test("model transforms reject invalid names, fields, shared phases and incompatible operation references", () => {
  const input = transforms(), transform = input.data.modelTransforms[0];
  for (const [entry, expected] of [
    [{...transform, extra: true}, "extra"], [{...transform, name: "Bad"}, "name"], [{...transform, capability: "other"}, "capability"],
    [{...transform, prepare: "missing"}, "prepare"], [{...transform, parse: undefined}, "parse"],
    [{...transform, prepare: null}, "prepare"], [{...transform, parse: "prepare"}, "parse"],
  ]) strict({...input, data: {...input.data, modelTransforms: [entry]}}, `data.modelTransforms[0].${expected}`);
  strict({...input, data: {...input.data, modelTransforms: [transform, transform]}}, "data.modelTransforms[1].name");
  strict({...input, data: {...input.data, modelTransforms: [transform, {...transform, name: "second"}]}}, "data.modelTransforms[1].prepare");
  for (const modelTransforms of [null, {}, Array.from({length: 17}, () => transform)])
    strict({...input, data: {...input.data, modelTransforms}}, "data.modelTransforms");
  for (const name of ["prepare", "parse"]) for (const changes of [
    {access: "write"}, {encoding: "exact-json"}, {capability: "other"},
  ]) {
    const operations = input.data.operations.map(operation => operation.name === name ? {...operation, ...changes} : operation);
    strict({...input, provides: [...input.provides, {id: "other", version: 1}], data: {...input.data, operations}}, `data.modelTransforms[0].${name}`);
  }
  const {backend, ...withoutBackend} = input;
  assert.ok(backend); strict(withoutBackend, "backend");
});
test("model transforms cannot share background stages and leave unrelated exact operations unchanged", () => {
  const input = transforms(), work = background(), transform = input.data.modelTransforms[0];
  strict({...input, data: {...input.data, operations: [...input.data.operations, ...work.data.operations], backgroundWork: work.data.backgroundWork,
    modelTransforms: [{...transform, prepare: "inspect"}]}}, "data.modelTransforms[0].prepare");
  const ordinaryExact = {name: "read_exact", capability: "sample.storage", access: "read", encoding: "exact-json"};
  const decoded = decodePluginData({...input.data, operations: [...input.data.operations, ordinaryExact]},
    () => assert.fail(), value => value, ["sample.storage"], true);
  assert.deepEqual(decoded.operations.at(-1), ordinaryExact);
  assert.deepEqual(decoded.modelTransforms, input.data.modelTransforms);
});
test("an unknown backend protocol is incompatible before any process starts", () => {
  assert.throws(() => assertPluginCompatibility(decodePluginManifest(manifest({backend: {protocolVersion: 9, entry: "b.mjs"}}))),
    error => {assert.equal(error.code, "plugin_backend_protocol_incompatible"); return true;});
});

test("backend protocol v2 is accepted only by a host that supports it", () => {
  const decoded = decodePluginManifest(manifest({backend: {protocolVersion: 2, entry: "b.mjs"}}));
  assert.doesNotThrow(() => assertPluginCompatibility(decoded));
  assert.equal(decoded.backend.protocolVersion, 2);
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
test("onDelete registers verified single-text-parameter write statements without requiring a backend", () => {
  const data = manifest().data;
  const decode = (input, hasBackend = false) => decodePluginData(input, () => assert.fail(), value => value, ["sample.storage"], hasBackend);
  assert.deepEqual(decode(data, true).onDelete, []);
  const declared = decode({...data, operations: [], onDelete: [{entity: "demo.item", statements: ["put"]}]}, false);
  assert.deepEqual(declared.onDelete, [{entity: "demo.item", statements: ["put"]}]);
  strict(manifest({data: {...data, onDelete: [{entity: "Bad Entity", statements: ["put"]}]}}), "data.onDelete[0].entity");
  strict(manifest({data: {...data, onDelete: [{entity: "demo.item", statements: ["put"]}, {entity: "demo.item", statements: ["put"]}]}}), "data.onDelete[1].entity");
  strict(manifest({data: {...data, onDelete: [{entity: "demo.item", statements: []}]}}), "data.onDelete[0].statements");
  strict(manifest({data: {...data, onDelete: [{entity: "demo.item", statements: ["missing"]}]}}), "data.onDelete[0].statements[0]");
  strict(manifest({data: {...data, onDelete: [{entity: "demo.item", statements: ["list"]}]}}), "data.onDelete[0].statements[0]");
  strict(manifest({data: {...data, onDelete: [{entity: "demo.item", statements: ["put", "put"]}]}}), "data.onDelete[0].statements[1]");
  const nullablePut = {...data.statements[1], parameters: [{dataType: "text", nullable: true}]};
  strict(manifest({data: {...data, statements: [data.statements[0], nullablePut], onDelete: [{entity: "demo.item", statements: ["put"]}]}}), "data.onDelete[0].statements[0]");
  const intPut = {...data.statements[1], parameters: [{dataType: "integer", nullable: false}]};
  strict(manifest({data: {...data, statements: [data.statements[0], intPut], onDelete: [{entity: "demo.item", statements: ["put"]}]}}), "data.onDelete[0].statements[0]");
  strict(manifest({data: {...data, onDelete: [{entity: "demo.item", statements: ["put"], extra: true}]}}), "data.onDelete[0].extra");
});
test("plugin backend protocol round-trips notifyDelete frames and rejects malformed ones", () => {
  const frame = encodeFrame({type: "notifyDelete", id: "req-1", sequence: 2, entity: "demo.item", recordId: "rec-9"});
  assert.equal(frame.at(-1), 0x0a);
  assert.deepEqual(decodeBackendMessage(frame.subarray(0, -1)), {type: "notifyDelete", id: "req-1", sequence: 2, entity: "demo.item", recordId: "rec-9"});
  assert.throws(() => decodeBackendMessage(new TextEncoder().encode(JSON.stringify({type: "notifyDelete", id: "req-1", sequence: 0, entity: "", recordId: "r"}))));
  assert.throws(() => decodeBackendMessage(new TextEncoder().encode(JSON.stringify({type: "notifyDelete", id: "req-1", sequence: 0, entity: "demo.item", recordId: ""}))));
  assert.throws(() => decodeBackendMessage(new TextEncoder().encode(JSON.stringify({type: "notifyDelete", id: "req-1", sequence: 0, entity: "demo.item", recordId: "r", extra: 1}))));
});
test("participants require a backend, valid unique names, and participant frames round-trip", () => {
  const data = manifest().data;
  const decode = (input, hasBackend = true) => decodePluginData(input, () => assert.fail(), value => value, ["sample.storage"], hasBackend);
  assert.deepEqual(decode(data, true).participants, []);
  const declared = decode({...data, participants: ["core.notes", "core.content-objects", "core.process"]}, true);
  assert.deepEqual(declared.participants, ["core.notes", "core.content-objects", "core.process"]);
  strict(manifest({data: {...data, participants: ["Bad Name"]}}), "data.participants[0]");
  strict(manifest({data: {...data, participants: ["core.notes", "core.notes"]}}), "data.participants[1]");
  const noBackend = {...manifest({data: {...data, operations: [], participants: ["core.notes"]}})};
  delete noBackend.backend;
  strict(noBackend, "backend");

  const req = encodeFrame({type: "participant", id: "req-2", sequence: 1, participant: "core.notes", action: "createPage", payload: {title: "Demo"}});
  assert.deepEqual(decodeBackendMessage(req.subarray(0, -1)), {type: "participant", id: "req-2", sequence: 1, participant: "core.notes", action: "createPage", payload: {title: "Demo"}});
  const res = encodeFrame({type: "participantResult", id: "req-2", sequence: 1, result: {id: "p1"}});
  assert.deepEqual(decodeHostMessage(res.subarray(0, -1)), {type: "participantResult", id: "req-2", sequence: 1, result: {id: "p1"}});
  assert.throws(() => decodeBackendMessage(new TextEncoder().encode(JSON.stringify({type: "participant", id: "req-2", sequence: 1, participant: "", action: "a", payload: {}}))));
  assert.throws(() => decodeHostMessage(new TextEncoder().encode(JSON.stringify({type: "participantResult", id: "req-2", sequence: 1, result: {}, extra: 1}))));
});
test("statementsBundle allows omitting per-statement path while still requiring every statement sha256", () => {
  const data = manifest().data;
  const decode = (input) => decodePluginData(input, field => {throw new Error(field);}, value => {
    if (typeof value !== "string" || !value) throw new Error("bad_path");
    return value;
  }, ["sample.storage"], true);
  const bundledStatements = data.statements.map(({path: _omitted, ...rest}) => rest);
  const bundle = {path: "data/statements.bundle.json", sha256: "b".repeat(64)};
  const decoded = decode({...data, statementsBundle: bundle, statements: bundledStatements});
  assert.deepEqual(decoded.statementsBundle, bundle);
  assert.equal(decoded.statements[0].path, undefined);
  assert.equal(decoded.statements[0].sha256, data.statements[0].sha256);
  // Without statementsBundle, omitting statement path is still rejected.
  assert.throws(() => decode({...data, statements: bundledStatements}));
  // Invalid bundle sha256 or unknown field is rejected.
  assert.throws(() => decode({...data, statementsBundle: {path: "data/statements.bundle.json", sha256: "short"}, statements: bundledStatements}), /data\.statementsBundle\.sha256/);
  assert.throws(() => decode({...data, statementsBundle: {...bundle, extra: 1}, statements: bundledStatements}), /data\.statementsBundle\.extra/);
});
