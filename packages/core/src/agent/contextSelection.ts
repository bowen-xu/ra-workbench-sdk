/** Conversation-owned resource selection, independent of any Agent runner or UI. */
export interface AgentContextLeafResource {
    readonly kind: string;
    readonly resourceId: string;
    readonly access?: "readOnly" | "readWrite";
    readonly attachmentId?: string;
    readonly pageIndex?: number;
    readonly excludedNoteIds?: readonly string[];
    readonly path?: string;
}
export interface AgentContextPart {
    readonly resource: AgentContextLeafResource;
    readonly label: string;
    readonly selected: boolean;
    readonly access: "readOnly" | "readWrite";
}
export interface AgentContextGroupResource {
    readonly kind: string;
    readonly resourceId: string;
    readonly parts: readonly AgentContextPart[];
    /** Effective ceiling; child preferences remain stored when this is read-only. */
    readonly groupAccess?: "readOnly" | "readWrite";
    /** Whole-object grant. Saved parts are overrides; absent members inherit this access. */
    readonly newMemberAccess?: "readOnly" | "readWrite";
}
export type AgentContextResource = AgentContextLeafResource | AgentContextGroupResource;
export function isAgentContextGroup(resource: AgentContextResource): resource is AgentContextGroupResource {
    return "parts" in resource && Array.isArray(resource.parts);
}
const KIND_TOKEN = /^[a-z][a-zA-Z0-9_-]{0,63}$/u;
/** Object authority contains defaults and exceptions, never a UI inventory. */
export function compactAgentContextResource(resource: AgentContextResource): AgentContextResource {
    if (!isAgentContextGroup(resource) || !resource.newMemberAccess) return resource;
    const access = resource.newMemberAccess;
    return {...resource, parts: resource.parts.filter(part => {
        if (resource.kind !== "noteGroup" && part.resource.kind === "note" && !part.selected) return false;
        const inherited = canWriteAgentContext(part.resource) ? access : "readOnly";
        return !part.selected || part.access !== inherited || resource.kind !== "noteGroup" && part.resource.kind === "note"
            || (part.resource.excludedNoteIds?.length ?? 0) > 0;
    }).map(part => ({...part, label: "权限覆盖"}))};
}
export function compactAgentContextSelection(selection: AgentContextSelection): AgentContextSelection {
    return {...selection,resource:compactAgentContextResource(selection.resource)};
}
export function canWriteAgentContext(resource: AgentContextLeafResource): boolean {
    return resource.access !== "readOnly" && resource.attachmentId === undefined && resource.pageIndex === undefined;
}
export interface AgentContextSelection {
    readonly resource: AgentContextResource;
    readonly label: string;
}
export interface AgentContextState {
    readonly schemaVersion: 1;
    readonly persistent: readonly AgentContextSelection[];
    readonly temporary: readonly AgentContextSelection[];
}
export const EMPTY_AGENT_CONTEXT: AgentContextState = { schemaVersion: 1, persistent: [], temporary: [] };
export function agentContextKey(resource: AgentContextResource): string {
    if (isAgentContextGroup(resource)) return JSON.stringify([resource.kind, resource.resourceId]);
    if (resource.path !== undefined) return JSON.stringify([resource.kind, resource.resourceId, resource.path]);
    if (resource.attachmentId !== undefined || resource.pageIndex !== undefined)
        return JSON.stringify([resource.kind, resource.resourceId, resource.attachmentId ?? null, resource.pageIndex ?? null]);
    return JSON.stringify([resource.kind, resource.resourceId]);
}
export function decodeAgentContextResource(value: unknown): AgentContextResource {
    if (!value || typeof value !== "object" || Array.isArray(value))
        throw new Error("上下文身份无效");
    const r = value as Record<string, unknown>;
    const safe = (v: unknown): v is string => typeof v === "string" && !!v.trim() && v.length <= 1024 && !/[\u0000-\u001f\u007f]/u.test(v);
    if (typeof r.kind !== "string" || !KIND_TOKEN.test(r.kind) || !safe(r.resourceId))
        throw new Error("上下文身份无效");
    if (Object.hasOwn(r, "parts")) {
        if (Object.keys(r).some(k => !["kind", "resourceId", "parts", "newMemberAccess", "groupAccess"].includes(k))
            || !Array.isArray(r.parts) || (r.parts.length === 0 && r.newMemberAccess === undefined) || r.parts.length > 256)
            throw new Error("上下文类型无效");
        const kind = r.kind, id = r.resourceId;
        if (r.groupAccess !== undefined && !["readOnly", "readWrite"].includes(String(r.groupAccess))) throw new Error("上下文组权限无效");
        if (r.newMemberAccess !== undefined && (kind === "noteGroup" && r.groupAccess === undefined || !["readOnly", "readWrite"].includes(String(r.newMemberAccess)))) throw new Error("上下文范围权限无效");
        const parts = r.parts.map((value): AgentContextPart => {
            if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("上下文子项无效");
            const part = value as Record<string, unknown>, resource = decodeAgentContextResource(part.resource);
            if (isAgentContextGroup(resource) || Object.keys(part).some(k => !["resource", "label", "selected", "access"].includes(k)) || !safe(part.label) || typeof part.selected !== "boolean" || !["readOnly", "readWrite"].includes(String(part.access))) throw new Error("上下文子项无效");
            if (part.access === "readWrite" && !canWriteAgentContext(resource)) throw new Error("该来源仅支持只读");
            if (kind === "noteGroup" ? resource.kind !== "note" || resource.resourceId !== id : resource.kind === "templateCatalog" || resource.kind !== "note" && resource.kind !== "structuredObject" && resource.resourceId !== id) throw new Error("上下文子项不属于此对象");
            return {resource, label: part.label, selected: part.selected, access: part.access as AgentContextPart["access"]};
        });
        if (new Set(parts.map(part => agentContextKey(part.resource))).size !== parts.length) throw new Error("上下文子项重复");
        return {kind, resourceId: id, parts, ...(r.groupAccess === undefined ? {} : {groupAccess:r.groupAccess as "readOnly" | "readWrite"}), ...(r.newMemberAccess === undefined ? {} : {newMemberAccess:r.newMemberAccess as "readOnly" | "readWrite"})};
    }
    const allowedLeafKeys = new Set(["kind", "resourceId", "access", "attachmentId", "pageIndex", "excludedNoteIds", "path"]);
    if (Object.keys(r).some(k => !allowedLeafKeys.has(k))) throw new Error("上下文类型无效");
    if (r.access !== undefined && r.access !== "readOnly" && r.access !== "readWrite") throw new Error("上下文类型无效");
    if (r.path !== undefined) {
        if (!safe(r.path) || r.path.startsWith("/") || r.path.includes("\\") || r.path.split("/").some(p => !p || p === "." || p === ".."))
            throw new Error("上下文文件路径无效");
    }
    if (r.excludedNoteIds !== undefined) {
        if (!Array.isArray(r.excludedNoteIds) || r.excludedNoteIds.length > 256 || !r.excludedNoteIds.every(safe) || new Set(r.excludedNoteIds).size !== r.excludedNoteIds.length)
            throw new Error("上下文类型无效");
    }
    if (r.attachmentId !== undefined && !safe(r.attachmentId)) throw new Error("上下文类型无效");
    if (r.pageIndex !== undefined && (typeof r.pageIndex !== "number" || !Number.isSafeInteger(r.pageIndex) || r.pageIndex < 0 || r.pageIndex > 0xffffffff))
        throw new Error("上下文类型无效");
    return {
        kind: r.kind,
        resourceId: r.resourceId,
        ...(r.access === undefined ? {} : { access: r.access }),
        ...(r.path === undefined ? {} : { path: r.path as string }),
        ...(r.attachmentId === undefined ? {} : { attachmentId: r.attachmentId as string }),
        ...(r.pageIndex === undefined ? {} : { pageIndex: r.pageIndex as number }),
        ...(r.excludedNoteIds === undefined ? {} : { excludedNoteIds: [...(r.excludedNoteIds as string[])] }),
    };
}
/** Resolve inventory against durable scope/overrides without freezing resource bodies.
 * Preferences are for UI restoration only; tool callers use the effective default. */
export function agentContextGroupParts(current: AgentContextGroupResource, saved: AgentContextGroupResource, preferences = false): readonly AgentContextPart[] {
    return current.parts.map(part => {
        const override = saved.parts.find(value => agentContextKey(value.resource) === agentContextKey(part.resource));
        const resolved: AgentContextPart = override ? {...override,label:part.label} : {
            ...part, selected: saved.newMemberAccess !== undefined && !(saved.kind !== "noteGroup" && part.resource.kind === "note"),
            access: canWriteAgentContext(part.resource) ? saved.newMemberAccess ?? "readOnly" : "readOnly",
        };
        return {...resolved, access: !preferences && saved.groupAccess === "readOnly" ? "readOnly" : resolved.access};
    });
}
/** Managed text-directory permission, with exact path overrides taking precedence. */
export function agentContextPathAccess(group: AgentContextGroupResource, path: string, write = false): boolean {
    if (path.startsWith("/") || path.includes("\\") || path.split("/").some(part => !part || part === "." || part === "..")) return false;
    if (write && group.groupAccess === "readOnly") return false;
    const part = group.parts.find(part => part.resource.path === path);
    if (part) return part.selected && (!write || part.access === "readWrite");
    return /\.(tex|bib|sty|cls|bst|bbx|cbx)$/iu.test(path) && !!group.newMemberAccess && (!write || group.newMemberAccess === "readWrite");
}
export function decodeAgentContextSelection(value: unknown): AgentContextSelection {
    if (!value || typeof value !== "object" || Array.isArray(value))
        throw new Error("上下文选择无效");
    const r = value as Record<string, unknown>;
    if (Object.keys(r).some(k => !["resource", "label"].includes(k)) || typeof r.label !== "string" || !r.label.trim() || r.label.length > 1024)
        throw new Error("上下文标签无效");
    return { resource: decodeAgentContextResource(r.resource), label: r.label };
}
export function decodeAgentContextState(value: unknown): AgentContextState {
    if (!value || typeof value !== "object")
        throw new Error("上下文配置无效");
    const r = value as Record<string, unknown>;
    if (r.schemaVersion !== 1 || Object.keys(r).some(k => !["schemaVersion", "persistent", "temporary"].includes(k)) || !Array.isArray(r.persistent) || !Array.isArray(r.temporary) || r.persistent.length + r.temporary.length > 32)
        throw new Error("上下文配置无效");
    const decode = (value: unknown) => compactAgentContextSelection(decodeAgentContextSelection(value));
    const state: AgentContextState = { schemaVersion: 1, persistent: r.persistent.map(decode), temporary: r.temporary.map(decode) };
    const keys = [...state.persistent, ...state.temporary].map(s => agentContextKey(s.resource));
    if (new Set(keys).size !== keys.length)
        throw new Error("上下文身份重复");
    return state;
}
export function selectAgentContext(state: AgentContextState, selected: AgentContextSelection, lifetime: "persistent" | "temporary"): AgentContextState {
    const item = decodeAgentContextSelection(selected), key = agentContextKey(item.resource);
    const next = { schemaVersion: 1 as const, persistent: state.persistent.filter(s => agentContextKey(s.resource) !== key), temporary: state.temporary.filter(s => agentContextKey(s.resource) !== key) };
    return decodeAgentContextState({ ...next, [lifetime]: [...next[lifetime], item] });
}
export function removeAgentContext(state: AgentContextState, resource: AgentContextResource): AgentContextState {
    const key = agentContextKey(resource);
    return { ...state, persistent: state.persistent.filter(s => agentContextKey(s.resource) !== key), temporary: state.temporary.filter(s => agentContextKey(s.resource) !== key) };
}
/** Freeze a deep copy before async materialization; UI navigation cannot mutate it. */
export function freezeAgentContext(state: AgentContextState): readonly AgentContextSelection[] {
    const valid = decodeAgentContextState(state);
    return [...valid.persistent, ...valid.temporary].map(s => ({ ...s, resource: decodeAgentContextResource(s.resource) }));
}
