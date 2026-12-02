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
/** One fixed SQL statement. A read declares its result columns. */
export interface PluginDataStatement {
  readonly id: string;
  readonly path: string;
  readonly sha256: string;
  readonly access: PluginDataAccess;
  readonly parameters: readonly PluginDataField[];
  readonly columns: readonly PluginDataField[];
}
/** Served by the plugin backend under a capability the package provides. A
 * write operation runs in one write transaction and needs a request id. */
export interface PluginDataOperation {
  readonly name: string;
  readonly capability: string;
  readonly access: PluginDataAccess;
}
export interface PluginDataDeclaration {
  /** Existing tables, created by frozen Core migrations, that the plugin takes
   * over. Core grants them only when nothing outside them refers to them. */
  readonly adopts: readonly string[];
  readonly migrations: readonly PluginDataMigration[];
  readonly statements: readonly PluginDataStatement[];
  readonly operations: readonly PluginDataOperation[];
}
const NAME = /^[a-z][a-z0-9_]{0,63}$/u;
const STATEMENT_ID = /^[a-z][a-z0-9_.-]{0,127}$/u;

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
  const raw = object(value, "data", fail, ["adopts", "migrations", "statements", "operations"]);
  const adopted = new Set<string>();
  const adopts = (raw.adopts === undefined ? [] : array(raw.adopts, "data.adopts", fail)).map((entry, index) => {
    if (typeof entry !== "string" || !/^[a-z][a-z0-9_]{0,127}$/u.test(entry) || entry.startsWith("sqlite_") || adopted.has(entry)) fail(`data.adopts[${index}]`);
    adopted.add(entry as string);
    return entry as string;
  });
  const migrations = array(raw.migrations, "data.migrations", fail).map((entry, index): PluginDataMigration => {
    const field = `data.migrations[${index}]`, item = object(entry, field, fail, ["version", "path", "sha256"]);
    if (item.version !== index + 1) fail(`${field}.version`);
    return {version: index + 1, path: resource(item.path, `${field}.path`), sha256: digest(item.sha256, `${field}.sha256`, fail)};
  });
  const statementIds = new Set<string>();
  const statements = array(raw.statements, "data.statements", fail).map((entry, index): PluginDataStatement => {
    const field = `data.statements[${index}]`;
    const item = object(entry, field, fail, ["id", "path", "sha256", "access", "parameters", "columns"]);
    if (typeof item.id !== "string" || !STATEMENT_ID.test(item.id) || statementIds.has(item.id)) fail(`${field}.id`);
    statementIds.add(item.id as string);
    const kind = access(item.access, `${field}.access`, fail);
    const columns = array(item.columns, `${field}.columns`, fail).map((column, at) => dataField(column, `${field}.columns[${at}]`, fail));
    if ((kind === "read") !== (columns.length > 0)) fail(`${field}.columns`);
    return {id: item.id as string, path: resource(item.path, `${field}.path`), sha256: digest(item.sha256, `${field}.sha256`, fail), access: kind,
      parameters: array(item.parameters, `${field}.parameters`, fail).map((parameter, at) => dataField(parameter, `${field}.parameters[${at}]`, fail)), columns};
  });
  const operationNames = new Set<string>();
  const operations = array(raw.operations, "data.operations", fail).map((entry, index): PluginDataOperation => {
    const field = `data.operations[${index}]`, item = object(entry, field, fail, ["name", "capability", "access"]);
    if (typeof item.name !== "string" || !NAME.test(item.name) || operationNames.has(item.name)) fail(`${field}.name`);
    operationNames.add(item.name as string);
    if (typeof item.capability !== "string" || !provides.includes(item.capability)) fail(`${field}.capability`);
    return {name: item.name as string, capability: item.capability as string, access: access(item.access, `${field}.access`, fail)};
  });
  if (operations.length > 0 && !hasBackend) fail("backend");
  return {adopts, migrations, statements, operations};
}
