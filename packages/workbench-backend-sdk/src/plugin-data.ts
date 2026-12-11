/** Data a plugin brings for Core to execute: its migrations, its fixed
 * statements and the operations its backend serves. Core owns the connection,
 * the transaction and the authorization; the plugin owns the schema and SQL. */
export type PluginDataType = "integer" | "real" | "text" | "blob";
export type PluginDataAccess = "read" | "write";

export interface PluginDataField {
  readonly dataType: PluginDataType;
  readonly nullable: boolean;
}
/** Applied once, in version order, each in its own transaction. Its bytes are
 * recorded and may never change after a database ran it. */
export interface PluginDataMigration {
  readonly version: number;
  readonly path: string;
  readonly sha256: string;
}
/** One fixed SQL statement. A read declares its result columns.
 * When `statementsBundle` is declared on `PluginDataDeclaration`, `path` may be
 * omitted and Core loads the statement text by `id` from the verified bundle,
 * still checking each statement's individual `sha256`. */
export interface PluginDataStatement {
  readonly id: string;
  readonly path?: string;
  readonly sha256: string;
  readonly access: PluginDataAccess;
  readonly parameters: readonly PluginDataField[];
  readonly columns: readonly PluginDataField[];
}
/** Single verified JSON file bundling a package's declared SQL statements
 * (`{ formatVersion: 1, statements: { [id]: sql } }`) to avoid hundreds of
 * individual small `.sql` files on disk. */
export interface PluginDataStatementsBundle {
  readonly path: string;
  readonly sha256: string;
}
/** Served by the plugin backend under a capability the package provides. A
 * write operation runs in one write transaction and needs a request id. */
export interface PluginDataOperation {
  readonly name: string;
  readonly capability: string;
  readonly access: PluginDataAccess;
  /** Exact JSON values require an explicitly marked request and backend protocol 2. */
  readonly encoding?: "exact-json";
}
/** Short, receipted stages of one declared background work. The host releases
 * its SQL guard and backend slot between stages; the declaration grants no
 * additional statements, participants or protocol frames. Stage operations
 * are reserved for this dedicated host path, not ordinary direct requests. */
export interface PluginBackgroundWorkDeclaration {
  readonly name: string;
  readonly capability: string;
  readonly start: string;
  readonly advance: string;
  readonly inspect: string;
}
/** Prompt preparation and result parsing for a Core-owned model request.
 * The dedicated host path offers no Core SQL or participant API and does not
 * pass model instances or model credentials to the package. */
export interface PluginModelTransformDeclaration {
  readonly name: string;
  readonly capability: string;
  readonly prepare: string;
  readonly parse: string;
}
/** Declares one read operation whose large JSON result needs a request-owned
 * file. This metadata alone does not grant file access or enable a protocol. */
export interface PluginFileResultDeclaration {
  readonly name: string;
  readonly capability: string;
  readonly operation: string;
  readonly statement: string;
}
/** Fixed write statements Core runs in the deleting caller's transaction when a
 * record of `entity` is deleted. Each statement takes one non-null text
 * parameter (the deleted record id) and runs under this plugin's authorization. */
export interface PluginDataDeleteHandler {
  readonly entity: string;
  readonly statements: readonly string[];
}
export interface PluginDataDeclaration {
  /** Existing tables, created by frozen Core migrations, that the plugin takes
   * over. Core grants them only when nothing outside them refers to them,
   * except foreign keys the plugin declares below. */
  readonly adopts: readonly string[];
  /** Core tables that the plugin's tables may reference by foreign key. A
   * target must belong to no plugin. The reverse, a Core table referencing a
   * plugin table, is never allowed. */
  readonly foreignKeyTargets: readonly string[];
  /** Triggers, by name, on adopted tables that the plugin owns. Their
   * statements may act only on the plugin's own tables. A trigger on an
   * adopted table that is not declared here belongs to Core. */
  readonly triggers: readonly string[];
  /** Views, by name, that the plugin owns. Their queries may read only the
   * plugin's own tables. */
  readonly views: readonly string[];
  /** Core views, by name, that the plugin's statements may select from. The
   * plugin reads Core data only through them. */
  readonly reads: readonly string[];
  readonly migrations: readonly PluginDataMigration[];
  /** Optional single-file bundle holding the text of `statements` keyed by `id`. */
  readonly statementsBundle?: PluginDataStatementsBundle;
  readonly statements: readonly PluginDataStatement[];
  readonly operations: readonly PluginDataOperation[];
  readonly onDelete: readonly PluginDataDeleteHandler[];
  /** Core-owned participants (e.g. `core.notes`, `core.content-objects`,
   * `core.hbs`, `core.process`) that this backend is permitted to invoke. */
  readonly participants: readonly string[];
  /** Optional version-1 background work. An absent field keeps the original
   * declaration shape; an empty list declares no background work. */
  readonly backgroundWork?: readonly PluginBackgroundWorkDeclaration[];
  /** Optional version-1 pure model transforms. Absence preserves the original
   * declaration shape; an empty list contributes no transforms. */
  readonly modelTransforms?: readonly PluginModelTransformDeclaration[];
  /** Optional file-result declarations; absence keeps the existing shape. */
  readonly fileResults?: readonly PluginFileResultDeclaration[];
}
const NAME = /^[a-z][a-z0-9_]{0,63}$/u;
const STATEMENT_ID = /^[a-z][a-z0-9_.-]{0,127}$/u;
const ENTITY = /^[a-z][a-z0-9_.:-]{0,127}$/u;
const PARTICIPANT = /^[a-z][a-z0-9._-]{0,127}$/u;
const OBJECT = /^[a-z][a-z0-9_]{0,127}$/u;

/** The table name prefix of a plugin: its id in lower case, with `-` as `_`,
 * followed by two underscores. */
export function pluginTablePrefix(pluginId: string): string {
  return `${pluginId.toLowerCase().replaceAll("-", "_")}__`;
}

type Fail = (field: string) => never;
function object(value: unknown, field: string, fail: Fail, keys: readonly string[]): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail(field);
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) if (!keys.includes(key)) fail(`${field}.${key}`);
  return record;
}
function array(value: unknown, field: string, fail: Fail): readonly unknown[] {
  if (!Array.isArray(value)) fail(field);
  return value as readonly unknown[];
}
function digest(value: unknown, field: string, fail: Fail): string {
  if (typeof value !== "string" || !/^[0-9a-f]{64}$/u.test(value)) fail(field);
  return value as string;
}
function access(value: unknown, field: string, fail: Fail): PluginDataAccess {
  if (value !== "read" && value !== "write") fail(field);
  return value as PluginDataAccess;
}
function dataField(value: unknown, field: string, fail: Fail): PluginDataField {
  const item = object(value, field, fail, ["dataType", "nullable"]);
  if (!["integer", "real", "text", "blob"].includes(item.dataType as string)) fail(`${field}.dataType`);
  if (typeof item.nullable !== "boolean") fail(`${field}.nullable`);
  return {dataType: item.dataType as PluginDataType, nullable: item.nullable as boolean};
}

/** `resource` checks a package-relative path; `provides` lists the package's
 * capabilities. Unknown fields are refused. */
export function decodePluginData(value: unknown, fail: Fail, resource: (value: unknown, field: string) => string,
  provides: readonly string[], hasBackend: boolean): PluginDataDeclaration {
  const raw = object(value, "data", fail, ["adopts", "foreignKeyTargets", "triggers", "views", "reads", "migrations", "statementsBundle", "statements", "operations", "onDelete", "participants", "backgroundWork", "modelTransforms", "fileResults"]);
  /** Lower-case table, trigger or view names; none repeats within its list or
   * in `taken`. */
  const names = (list: unknown, field: string, taken: ReadonlySet<string> = new Set()): readonly string[] => {
    if (list === undefined) return [];
    const seen = new Set<string>();
    return array(list, field, fail).map((entry, index) => {
      if (typeof entry !== "string" || !OBJECT.test(entry) || entry.startsWith("sqlite_") || seen.has(entry) || taken.has(entry)) fail(`${field}[${index}]`);
      seen.add(entry as string);
      return entry as string;
    });
  };
  const adopts = names(raw.adopts, "data.adopts");
  const views = names(raw.views, "data.views");
  const foreignKeyTargets = names(raw.foreignKeyTargets, "data.foreignKeyTargets", new Set(adopts));
  const triggers = names(raw.triggers, "data.triggers");
  const reads = names(raw.reads, "data.reads", new Set(views));
  const migrations = array(raw.migrations, "data.migrations", fail).map((entry, index): PluginDataMigration => {
    const field = `data.migrations[${index}]`, item = object(entry, field, fail, ["version", "path", "sha256"]);
    if (item.version !== index + 1) fail(`${field}.version`);
    return {version: index + 1, path: resource(item.path, `${field}.path`), sha256: digest(item.sha256, `${field}.sha256`, fail)};
  });
  const statementsBundle = raw.statementsBundle === undefined ? undefined : ((): PluginDataStatementsBundle => {
    const item = object(raw.statementsBundle, "data.statementsBundle", fail, ["path", "sha256"]);
    return {path: resource(item.path, "data.statementsBundle.path"), sha256: digest(item.sha256, "data.statementsBundle.sha256", fail)};
  })();
  const statementsById = new Map<string, PluginDataStatement>();
  const statements = array(raw.statements, "data.statements", fail).map((entry, index): PluginDataStatement => {
    const field = `data.statements[${index}]`;
    const item = object(entry, field, fail, ["id", "path", "sha256", "access", "parameters", "columns"]);
    if (typeof item.id !== "string" || !STATEMENT_ID.test(item.id) || statementsById.has(item.id)) fail(`${field}.id`);
    const kind = access(item.access, `${field}.access`, fail);
    const columns = array(item.columns, `${field}.columns`, fail).map((column, at) => dataField(column, `${field}.columns[${at}]`, fail));
    if ((kind === "read") !== (columns.length > 0)) fail(`${field}.columns`);
    const statementPath = item.path === undefined
      ? (statementsBundle === undefined ? resource(item.path, `${field}.path`) : undefined)
      : resource(item.path, `${field}.path`);
    const decoded: PluginDataStatement = {id: item.id as string, ...(statementPath === undefined ? {} : {path: statementPath}),
      sha256: digest(item.sha256, `${field}.sha256`, fail), access: kind,
      parameters: array(item.parameters, `${field}.parameters`, fail).map((parameter, at) => dataField(parameter, `${field}.parameters[${at}]`, fail)), columns};
    statementsById.set(decoded.id, decoded);
    return decoded;
  });
  const operationNames = new Set<string>();
  const operations = array(raw.operations, "data.operations", fail).map((entry, index): PluginDataOperation => {
    const field = `data.operations[${index}]`, item = object(entry, field, fail, ["name", "capability", "access", "encoding"]);
    if (typeof item.name !== "string" || !NAME.test(item.name) || operationNames.has(item.name)) fail(`${field}.name`);
    operationNames.add(item.name as string);
    if (typeof item.capability !== "string" || !provides.includes(item.capability)) fail(`${field}.capability`);
    if (item.encoding !== undefined && item.encoding !== "exact-json") fail(`${field}.encoding`);
    return {name: item.name as string, capability: item.capability as string, access: access(item.access, `${field}.access`, fail),
      ...(item.encoding === undefined ? {} : {encoding: "exact-json" as const})};
  });
  const workNames = new Set<string>();
  const backgroundWork = raw.backgroundWork === undefined ? undefined : array(raw.backgroundWork, "data.backgroundWork", fail).map((entry, index): PluginBackgroundWorkDeclaration => {
    if (index >= 16) fail("data.backgroundWork");
    const field = `data.backgroundWork[${index}]`, item = object(entry, field, fail, ["name", "capability", "start", "advance", "inspect"]);
    if (typeof item.name !== "string" || !NAME.test(item.name) || workNames.has(item.name)) fail(`${field}.name`);
    workNames.add(item.name as string);
    if (typeof item.capability !== "string" || !provides.includes(item.capability)) fail(`${field}.capability`);
    const stage = (key: "start" | "advance" | "inspect", access: PluginDataAccess): string => {
      const operation = typeof item[key] === "string" ? operations.find(candidate => candidate.name === item[key]) : undefined;
      if (operation === undefined || operation.access !== access || operation.capability !== item.capability
        || operation.encoding !== undefined) fail(`${field}.${key}`);
      return operation.name;
    };
    return {name: item.name as string, capability: item.capability as string,
      start: stage("start", "write"), advance: stage("advance", "write"), inspect: stage("inspect", "read")};
  });
  const rawTransforms = raw.modelTransforms === undefined ? undefined : array(raw.modelTransforms, "data.modelTransforms", fail);
  if (rawTransforms !== undefined && rawTransforms.length > 16) fail("data.modelTransforms");
  const transformNames = new Set<string>();
  const reservedPhases = new Set(backgroundWork?.flatMap(work => [work.start, work.advance, work.inspect]) ?? []);
  const modelTransforms = rawTransforms?.map((entry, index): PluginModelTransformDeclaration => {
    const field = `data.modelTransforms[${index}]`, item = object(entry, field, fail, ["name", "capability", "prepare", "parse"]);
    if (typeof item.name !== "string" || !NAME.test(item.name) || transformNames.has(item.name)) fail(`${field}.name`);
    transformNames.add(item.name as string);
    if (typeof item.capability !== "string" || !provides.includes(item.capability)) fail(`${field}.capability`);
    const phase = (key: "prepare" | "parse"): string => {
      const operation = typeof item[key] === "string" ? operations.find(candidate => candidate.name === item[key]) : undefined;
      if (operation === undefined || operation.access !== "read" || operation.capability !== item.capability
        || operation.encoding !== undefined || reservedPhases.has(operation.name)) fail(`${field}.${key}`);
      reservedPhases.add(operation.name);
      return operation.name;
    };
    return {name: item.name as string, capability: item.capability as string, prepare: phase("prepare"), parse: phase("parse")};
  });
  const rawFileResults = raw.fileResults === undefined ? undefined : array(raw.fileResults, "data.fileResults", fail);
  if (rawFileResults !== undefined && rawFileResults.length > 16) fail("data.fileResults");
  const fileNames = new Set<string>(), fileOperations = new Set<string>();
  const fileResults = rawFileResults?.map((entry, index): PluginFileResultDeclaration => {
    const field = `data.fileResults[${index}]`, item = object(entry, field, fail, ["name", "capability", "operation", "statement"]);
    if (typeof item.name !== "string" || !NAME.test(item.name) || fileNames.has(item.name)) fail(`${field}.name`);
    fileNames.add(item.name as string);
    if (typeof item.capability !== "string" || !provides.includes(item.capability)) fail(`${field}.capability`);
    const operation = typeof item.operation === "string" ? operations.find(candidate => candidate.name === item.operation) : undefined;
    if (operation === undefined || operation.access !== "read" || operation.encoding !== "exact-json"
      || operation.capability !== item.capability || reservedPhases.has(operation.name) || fileOperations.has(operation.name)) fail(`${field}.operation`);
    fileOperations.add(operation.name);
    const statement = typeof item.statement === "string" ? statementsById.get(item.statement) : undefined;
    if (statement === undefined || statement.access !== "read" || statement.columns.length !== 1
      || statement.columns[0]?.dataType !== "text") fail(`${field}.statement`);
    return {name: item.name as string, capability: item.capability as string, operation: operation.name, statement: statement.id};
  });
  const deleteEntities = new Set<string>();
  const onDelete = raw.onDelete === undefined ? [] : array(raw.onDelete, "data.onDelete", fail).map((entry, index): PluginDataDeleteHandler => {
    const field = `data.onDelete[${index}]`, item = object(entry, field, fail, ["entity", "statements"]);
    if (typeof item.entity !== "string" || !ENTITY.test(item.entity) || deleteEntities.has(item.entity)) fail(`${field}.entity`);
    deleteEntities.add(item.entity as string);
    const list = array(item.statements, `${field}.statements`, fail);
    if (list.length === 0) fail(`${field}.statements`);
    const seen = new Set<string>();
    const ids = list.map((statementId, at): string => {
      const statement = typeof statementId === "string" ? statementsById.get(statementId) : undefined;
      if (statement === undefined || seen.has(statement.id) || statement.access !== "write" || statement.columns.length !== 0
        || statement.parameters.length !== 1 || statement.parameters[0]?.dataType !== "text" || statement.parameters[0]?.nullable !== false) {
        fail(`${field}.statements[${at}]`);
      }
      seen.add(statement.id);
      return statement.id;
    });
    return {entity: item.entity as string, statements: ids};
  });
  const seenParticipants = new Set<string>();
  const participants = raw.participants === undefined ? [] : array(raw.participants, "data.participants", fail).map((entry, index): string => {
    if (typeof entry !== "string" || !PARTICIPANT.test(entry) || seenParticipants.has(entry)) fail(`data.participants[${index}]`);
    seenParticipants.add(entry as string);
    return entry as string;
  });
  if ((operations.length > 0 || participants.length > 0 || (backgroundWork?.length ?? 0) > 0 || (modelTransforms?.length ?? 0) > 0 || (fileResults?.length ?? 0) > 0) && !hasBackend) fail("backend");
  return {adopts, foreignKeyTargets, triggers, views, reads, migrations,
    ...(statementsBundle === undefined ? {} : {statementsBundle}), statements, operations, onDelete, participants,
    ...(backgroundWork === undefined ? {} : {backgroundWork}), ...(modelTransforms === undefined ? {} : {modelTransforms}),
    ...(fileResults === undefined ? {} : {fileResults})};
}
