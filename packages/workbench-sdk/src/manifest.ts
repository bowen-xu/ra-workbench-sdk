import type {BuiltinCapabilityContract, BuiltinCapabilityRequirement, BuiltinPluginManifest, BuiltinPluginRequirement, PluginContributesManifest, PluginViewContributionManifest} from "./contracts.js";

export const WORKBENCH_API_VERSION = 1;
export const WORKBENCH_UI_RUNTIME = "react@19.2.8/react-dom@19.2.8";
export const WORKBENCH_NATIVE_PROTOCOL_VERSION = 1;
export const PLUGIN_BACKEND_PROTOCOL_VERSION = 1;
const SUPPORTED_BACKEND_PROTOCOL_VERSIONS = new Set([PLUGIN_BACKEND_PROTOCOL_VERSION, 2]);
const SUPPORTED_NATIVE_PROTOCOL_VERSIONS = new Set([WORKBENCH_NATIVE_PROTOCOL_VERSION, 2]);
export type RuntimeNativePluginRole = "preview" | "project" | "source";

/** A process Core starts for the package. It speaks the plugin backend protocol
 * on its standard input and output. */
export interface RuntimePluginBackend {
  readonly protocolVersion: number;
  readonly entry: string;
}

interface RuntimePluginMetadata extends BuiltinPluginManifest {
  readonly version: string;
}

interface RuntimePluginFrontendEntry {
  readonly entry: string;
  readonly styles: readonly string[];
  readonly uiRuntime: string;
}

export interface RuntimeNativePluginEntry {
  /** Core selects a native process by role, never by the package id. */
  readonly role?: RuntimeNativePluginRole;
  readonly protocolVersion: number;
  readonly os: "macos" | "linux" | "windows";
  readonly arch: "aarch64" | "x86_64";
  readonly entry: string;
  /** Operations served by this role. The names are opaque to Core. */
  readonly operations?: readonly string[];
}

interface RuntimePluginManifestV1 extends RuntimePluginMetadata, RuntimePluginFrontendEntry {
  readonly formatVersion: 1;
  readonly native?: never;
}

interface RuntimePluginManifestV2Frontend extends RuntimePluginMetadata, RuntimePluginFrontendEntry {
  readonly formatVersion: 2;
  readonly native?: RuntimeNativePluginEntry;
}

interface RuntimePluginManifestV2Native extends RuntimePluginMetadata {
  readonly formatVersion: 2;
  readonly native: RuntimeNativePluginEntry;
  readonly entry?: never;
  readonly styles?: never;
  readonly uiRuntime?: never;
}

/** Version 3 adds plugin-owned data and a generic backend process. */
interface RuntimePluginManifestV3Base extends RuntimePluginMetadata {
  readonly formatVersion: 3;
  readonly native?: RuntimeNativePluginEntry;
  /** Plugin-owned migrations, statements and operations. Core validates the
   * declaration before executing any of it; the workbench only displays it. */
  readonly data?: Readonly<Record<string, unknown>>;
  readonly backend?: RuntimePluginBackend;
  /** What the package offers Agent sessions: tools over its own read operations and
   * the kinds of context source it reads. As with `data`, Core validates it with the
   * package's declaration before using any of it; the workbench only displays it. */
  readonly agent?: Readonly<Record<string, unknown>>;
}
interface RuntimePluginManifestV3Frontend extends RuntimePluginManifestV3Base, RuntimePluginFrontendEntry {}
interface RuntimePluginManifestV3Headless extends RuntimePluginManifestV3Base {
  readonly entry?: never;
  readonly styles?: never;
  readonly uiRuntime?: never;
}

export type RuntimeFrontendPluginManifest = RuntimePluginManifestV1 | RuntimePluginManifestV2Frontend | RuntimePluginManifestV3Frontend;
/** Decoded metadata is neither activation nor permission to execute native code. */
export type RuntimePluginManifest = RuntimeFrontendPluginManifest | RuntimePluginManifestV2Native | RuntimePluginManifestV3Headless;

export function hasPluginFrontend(manifest: RuntimePluginManifest): manifest is RuntimeFrontendPluginManifest {
  return manifest.entry !== undefined;
}

export type PluginPackageErrorCode = "plugin_manifest_invalid" | "plugin_api_incompatible"
  | "plugin_ui_runtime_incompatible" | "plugin_native_protocol_incompatible" | "plugin_backend_protocol_incompatible";
export interface PluginPackageDiagnostic {
  readonly code: PluginPackageErrorCode;
  readonly pluginId: string;
  readonly field?: string;
  readonly expectedVersion?: string | number;
  readonly actualVersion?: string | number;
}

export class PluginPackageError extends Error {
  readonly code: PluginPackageErrorCode;
  constructor(readonly diagnostic: PluginPackageDiagnostic) {
    super(`${diagnostic.code}: ${diagnostic.pluginId}${diagnostic.field ? ` / ${diagnostic.field}` : ""}`);
    this.name = "PluginPackageError";
    this.code = diagnostic.code;
  }
}

function invalid(pluginId: string, field: string): never {
  throw new PluginPackageError({code: "plugin_manifest_invalid", pluginId, field});
}

function object(value: unknown, pluginId: string, field: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid(pluginId, field);
  return value as Record<string, unknown>;
}

function text(value: unknown, pluginId: string, field: string): string {
  if (typeof value !== "string" || !value || value.trim() !== value) invalid(pluginId, field);
  return value;
}

function version(value: unknown, pluginId: string, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) invalid(pluginId, field);
  return value;
}

function list<T>(value: unknown, pluginId: string, field: string, decode: (value: unknown, field: string) => T): readonly T[] {
  if (!Array.isArray(value)) invalid(pluginId, field);
  return value.map((item, index) => decode(item, `${field}[${index}]`));
}

function resource(value: unknown, pluginId: string, field: string): string {
  const path = text(value, pluginId, field);
  // Package paths are canonical relative POSIX paths, not URLs or encoded paths.
  // The loader must additionally check real paths/symlinks against its root.
  if (/[:\\%?#\u0000-\u001f\u007f]/u.test(path) || path.startsWith("/") ||
      path.split("/").some(part => !part || part === "." || part === "..")) invalid(pluginId, field);
  return path;
}

function nativeEntry(value: unknown, pluginId: string): RuntimeNativePluginEntry {
  const native = object(value, pluginId, "native");
  for (const field of Object.keys(native)) {
    if (!["role", "protocolVersion", "os", "arch", "entry", "operations"].includes(field)) invalid(pluginId, `native.${field}`);
  }
  const role = native.role === undefined ? undefined : text(native.role, pluginId, "native.role");
  if (role !== undefined && role !== "preview" && role !== "project" && role !== "source") invalid(pluginId, "native.role");
  const protocolVersion = version(native.protocolVersion, pluginId, "native.protocolVersion");
  const os = text(native.os, pluginId, "native.os");
  if (os !== "macos" && os !== "linux" && os !== "windows") invalid(pluginId, "native.os");
  const arch = text(native.arch, pluginId, "native.arch");
  if (arch !== "aarch64" && arch !== "x86_64") invalid(pluginId, "native.arch");
  const entry: Omit<RuntimeNativePluginEntry, "role"> = {
    protocolVersion,
    os: os as RuntimeNativePluginEntry["os"],
    arch: arch as RuntimeNativePluginEntry["arch"],
    entry: resource(native.entry, pluginId, "native.entry"),
  };
  const operations = native.operations === undefined ? undefined : list(native.operations, pluginId, "native.operations", (item, field) => {
    const operation = text(item, pluginId, field);
    if (!/^[a-z][a-z0-9_]{0,63}$/u.test(operation)) invalid(pluginId, field);
    return operation;
  });
  if (operations !== undefined && new Set(operations).size !== operations.length) invalid(pluginId, "native.operations");
  const declared = operations === undefined ? entry : {...entry, operations};
  return role === undefined ? declared : {...declared, role: role as NonNullable<RuntimeNativePluginEntry["role"]>};
}

function declaredNativeRole(value: unknown, pluginId: string): RuntimeNativePluginRole | undefined {
  if (value === undefined) return undefined;
  const role = text(value, pluginId, "nativeRole");
  if (role !== "preview" && role !== "project" && role !== "source") invalid(pluginId, "nativeRole");
  return role;
}

function backendEntry(value: unknown, pluginId: string): RuntimePluginBackend {
  const backend = object(value, pluginId, "backend");
  for (const field of Object.keys(backend)) if (!["protocolVersion", "entry"].includes(field)) invalid(pluginId, `backend.${field}`);
  return {protocolVersion: version(backend.protocolVersion, pluginId, "backend.protocolVersion"), entry: resource(backend.entry, pluginId, "backend.entry")};
}

function displayText(value: unknown, pluginId: string, field: "displayName" | "description", maximum: number): string {
  const result = text(value, pluginId, field);
  if (result.length > maximum) invalid(pluginId, field);
  return result;
}

const VIEW_ID_PATTERN = /^[a-z][a-zA-Z0-9_-]{0,127}$/u;
const ICON_NAME_PATTERN = /^[a-z][a-z0-9-]{0,63}$/u;
const ACTIVATION_EVENT_PATTERNS = [
  /^\*$/u,
  /^onStartupFinished$/u,
  /^onView:[a-z][a-zA-Z0-9_-]{0,127}$/u,
  /^onCapability:[a-z][a-zA-Z0-9._-]{0,127}$/u,
  /^onSourceRole:(?:reader|editor)$/u,
  /^onSessionKind:[A-Za-z][A-Za-z0-9_.:-]{0,63}$/u,
] as const;

function decodeContributes(value: unknown, pluginId: string): PluginContributesManifest {
  const raw = object(value, pluginId, "contributes");
  for (const field of Object.keys(raw)) if (field !== "views") invalid(pluginId, `contributes.${field}`);
  if (raw.views === undefined) return {};
  const seen = new Set<string>();
  const views = list(raw.views, pluginId, "contributes.views", (item, field): PluginViewContributionManifest => {
    const view = object(item, pluginId, field);
    for (const key of Object.keys(view)) {
      if (!["id", "title", "icon", "priority", "sourceRole", "homeTabId"].includes(key)) invalid(pluginId, `${field}.${key}`);
    }
    const viewId = text(view.id, pluginId, `${field}.id`);
    if (!VIEW_ID_PATTERN.test(viewId) || viewId === "settings" || seen.has(viewId)) invalid(pluginId, `${field}.id`);
    seen.add(viewId);
    const title = text(view.title, pluginId, `${field}.title`);
    if (title.length > 256 || /[\u0000-\u001f\u007f]/u.test(title)) invalid(pluginId, `${field}.title`);
    const icon = view.icon === undefined ? undefined : text(view.icon, pluginId, `${field}.icon`);
    if (icon !== undefined && !ICON_NAME_PATTERN.test(icon)) invalid(pluginId, `${field}.icon`);
    const priority = view.priority === undefined ? undefined : view.priority;
    if (priority !== undefined && (typeof priority !== "number" || !Number.isFinite(priority))) invalid(pluginId, `${field}.priority`);
    const sourceRole = view.sourceRole === undefined ? undefined : text(view.sourceRole, pluginId, `${field}.sourceRole`);
    if (sourceRole !== undefined && sourceRole !== "reader" && sourceRole !== "editor") invalid(pluginId, `${field}.sourceRole`);
    const homeTabId = view.homeTabId === undefined ? undefined : text(view.homeTabId, pluginId, `${field}.homeTabId`);
    if (homeTabId !== undefined && homeTabId.length > 128) invalid(pluginId, `${field}.homeTabId`);
    return {
      id: viewId, title,
      ...(icon === undefined ? {} : {icon}),
      ...(priority === undefined ? {} : {priority}),
      ...(sourceRole === undefined ? {} : {sourceRole}),
      ...(homeTabId === undefined ? {} : {homeTabId}),
    };
  });
  if (views.length > 16) invalid(pluginId, "contributes.views");
  return {views};
}

function decodeActivationEvents(value: unknown, pluginId: string): readonly string[] {
  const seen = new Set<string>();
  const events = list(value, pluginId, "activationEvents", (item, field) => {
    const event = text(item, pluginId, field);
    if (!ACTIVATION_EVENT_PATTERNS.some(pattern => pattern.test(event)) || seen.has(event)) invalid(pluginId, field);
    seen.add(event);
    return event;
  });
  if (events.length > 32) invalid(pluginId, "activationEvents");
  return events;
}

/** Decode untrusted JSON into owned records before resolving dependencies.
 * Filesystem containment and existence remain loader responsibilities. */
export function decodePluginManifest(value: {readonly formatVersion: 1; readonly [key: string]: unknown}): RuntimePluginManifestV1;
export function decodePluginManifest(value: unknown): RuntimePluginManifest;
export function decodePluginManifest(value: unknown): RuntimePluginManifest {
  const raw = object(value, "<unknown>", "manifest");
  const id = text(raw.id, "<unknown>", "id");
  if (!/^[a-z][a-z0-9_-]*$/u.test(id) || id === "core") invalid(id, "id");
  if (raw.formatVersion !== 1 && raw.formatVersion !== 2 && raw.formatVersion !== 3) invalid(id, "formatVersion");
  const packageVersion = text(raw.version, id, "version");
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u.test(packageVersion)) invalid(id, "version");
  const dependencies = object(raw.dependencies, id, "dependencies");
  const consumes = object(raw.consumes, id, "consumes");
  const dependency = (input: unknown, field: string): BuiltinPluginRequirement => {
    const item = object(input, id, field);
    return {id: text(item.id, id, `${field}.id`), apiVersion: version(item.apiVersion, id, `${field}.apiVersion`)};
  };
  const capability = (input: unknown, field: string): BuiltinCapabilityContract => {
    const item = object(input, id, field);
    return {id: text(item.id, id, `${field}.id`), version: version(item.version, id, `${field}.version`)};
  };
  const requirement = (input: unknown, field: string): BuiltinCapabilityRequirement => {
    const item = object(input, id, field);
    return {...capability(item, field), ...(item.provider === undefined ? {} : {provider: text(item.provider, id, `${field}.provider`)})};
  };
  const apiVersion = version(raw.apiVersion, id, "apiVersion");
  const nativeRole = declaredNativeRole(raw.nativeRole, id);
  const frontend = raw.formatVersion === 1 || ["entry", "styles", "uiRuntime"].some(field => field in raw)
    ? {
      entry: resource(raw.entry, id, "entry"),
      styles: list(raw.styles, id, "styles", (item, field) => resource(item, id, field)),
      uiRuntime: text(raw.uiRuntime, id, "uiRuntime"),
    } : undefined;
  const contributes = raw.contributes === undefined ? undefined : decodeContributes(raw.contributes, id);
  const activationEvents = raw.activationEvents === undefined ? undefined : decodeActivationEvents(raw.activationEvents, id);
  const metadata = {
    id, version: packageVersion, apiVersion,
    ...(nativeRole === undefined ? {} : {nativeRole}),
    ...(raw.displayName === undefined ? {} : {displayName: displayText(raw.displayName, id, "displayName", 64)}),
    ...(raw.description === undefined ? {} : {description: displayText(raw.description, id, "description", 256)}),
    ...(contributes === undefined ? {} : {contributes}),
    ...(activationEvents === undefined ? {} : {activationEvents}),
    dependencies: {
      required: list(dependencies.required, id, "dependencies.required", dependency),
      optional: list(dependencies.optional, id, "dependencies.optional", dependency),
    },
    provides: list(raw.provides, id, "provides", capability),
    consumes: {
      required: list(consumes.required, id, "consumes.required", requirement),
      optional: list(consumes.optional, id, "consumes.optional", requirement),
    },
  };
  // Version 1 keeps its original decoded shape, including ignoring unknown
  // metadata. A native declaration is meaningful only in explicit version 2.
  if (raw.formatVersion === 1 && frontend) return {formatVersion: 1, ...metadata, ...frontend};
  const native = "native" in raw ? nativeEntry(raw.native, id) : undefined;
  if (native?.role !== undefined && nativeRole !== undefined && native.role !== nativeRole) invalid(id, "native.role");
  if (raw.formatVersion === 3) {
    const backend = "backend" in raw ? backendEntry(raw.backend, id) : undefined;
    const data = "data" in raw ? object(raw.data, id, "data") : undefined;
    if (data && Array.isArray(data.operations) && data.operations.length > 0 && !backend) invalid(id, "backend");
    if (data?.backgroundWork !== undefined) {
      if (!Array.isArray(data.backgroundWork) || data.backgroundWork.length > 16) invalid(id, "data.backgroundWork");
      if (data.backgroundWork.length > 0) {
        if (!backend) invalid(id, "backend");
        if (!metadata.consumes.required.some(requirement => requirement.id === "core.plugin-background-work"
          && requirement.version === 1 && requirement.provider === "core")) invalid(id, "consumes.required");
      }
    }
    if (data?.modelTransforms !== undefined) {
      if (!Array.isArray(data.modelTransforms) || data.modelTransforms.length > 16) invalid(id, "data.modelTransforms");
      if (data.modelTransforms.length > 0) {
        if (!backend) invalid(id, "backend");
        if (!metadata.consumes.required.some(requirement => requirement.id === "core.plugin-model-transforms"
          && requirement.version === 1 && requirement.provider === "core")) invalid(id, "consumes.required");
      }
    }
    if (data?.fileResults !== undefined) {
      if (!Array.isArray(data.fileResults) || data.fileResults.length > 16) invalid(id, "data.fileResults");
      if (data.fileResults.length > 0) {
        if (!backend) invalid(id, "backend");
        if (backend.protocolVersion !== 2) invalid(id, "backend.protocolVersion");
        if (!metadata.consumes.required.some(requirement => requirement.id === "core.plugin-file-results"
          && requirement.version === 1 && requirement.provider === "core")) invalid(id, "consumes.required");
      }
    }
    const agent = "agent" in raw ? object(raw.agent, id, "agent") : undefined;
    const extensions = {...(native ? {native} : {}), ...(backend ? {backend} : {}), ...(data ? {data} : {}), ...(agent ? {agent} : {})};
    if (frontend) return {formatVersion: 3, ...metadata, ...frontend, ...extensions};
    if (!native && !backend) invalid(id, "entry");
    return {formatVersion: 3, ...metadata, ...extensions};
  }
  if (frontend) return {formatVersion: 2, ...metadata, ...frontend, ...(native ? {native} : {})};
  if (!native) invalid(id, "entry");
  return {formatVersion: 2, ...metadata, native};
}

/** Must run before importing executable package resources. */
export function assertPluginCompatibility(manifest: RuntimePluginManifest): void {
  if (manifest.apiVersion !== WORKBENCH_API_VERSION) throw new PluginPackageError({
    code: "plugin_api_incompatible", pluginId: manifest.id,
    expectedVersion: WORKBENCH_API_VERSION, actualVersion: manifest.apiVersion,
  });
  if (hasPluginFrontend(manifest) && manifest.uiRuntime !== WORKBENCH_UI_RUNTIME) throw new PluginPackageError({
    code: "plugin_ui_runtime_incompatible", pluginId: manifest.id,
    expectedVersion: WORKBENCH_UI_RUNTIME, actualVersion: manifest.uiRuntime,
  });
  if (manifest.formatVersion === 3 && manifest.backend && !SUPPORTED_BACKEND_PROTOCOL_VERSIONS.has(manifest.backend.protocolVersion)) throw new PluginPackageError({
    code: "plugin_backend_protocol_incompatible", pluginId: manifest.id,
    expectedVersion: PLUGIN_BACKEND_PROTOCOL_VERSION, actualVersion: manifest.backend.protocolVersion,
  });
  if (manifest.native) {
    // This finite metadata compatibility does not authorize a Core service or
    // capability. The selected native operation validates its own protocol
    // after the package has been accepted.
    if (!SUPPORTED_NATIVE_PROTOCOL_VERSIONS.has(manifest.native.protocolVersion)) throw new PluginPackageError({
      code: "plugin_native_protocol_incompatible", pluginId: manifest.id,
      expectedVersion: "1|2",
      actualVersion: manifest.native.protocolVersion,
    });
  }
}
