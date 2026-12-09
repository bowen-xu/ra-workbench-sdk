import type {ComponentType, ReactNode, Ref} from "react";
import type {ReadingNoteBlock, ReadingNoteSource} from "@research-assistant/core/notes";
import type {ResearchProject} from "@research-assistant/core/project";
import type {WorkspaceClosePort} from "./workbench.js";
import type {PluginConfigurationDeclaration} from "./configuration.js";
import type {PluginTransport} from "./transport.js";
import type {AgentDomainSessionProps} from "./agentPresentation.js";
import type {AgentDomainExtensionFacets} from "./agentExtensions.js";
import type {WritingSourceNavigation} from "./sourceNavigation.js";
import type {ReferenceNotifier} from "./domainCapabilities.js";

/** Existing source-workspace inputs, projected by the owning Core/App host.
 * Navigation acknowledgments retain their original operation identities. */
export interface PluginWorkspaceHostProps {
  readonly navigationTabId: string | undefined;
  readonly onNavigateTab: (id: string) => void;
  readonly onSessionsChanged: (ids: readonly string[], active: string) => void;
  readonly tabHost: HTMLElement | null;
  readonly project: ResearchProject | undefined;
  readonly openSource: ReadingNoteSource | undefined;
  readonly onSourceOpened: (opened: boolean) => void;
  readonly openItemId: string | undefined;
  readonly onItemOpened: () => void;
}
export interface PluginWorkspaceRestore {
  readonly homeTabId: string;
  readonly readActiveTabId: () => string;
}
export interface PluginSourceActionsProps {readonly note: ReadingNoteBlock; readonly disabled?: boolean;}
export interface PluginSourceTemplateProps {
  readonly initialResourceId?: string;
  readonly onClose: () => void;
  /** Owner is retained for cleanup; preserve drafts but accept no new input. */
  readonly disabled?: boolean;
}
/** Role-based source presentation/navigation actions owned by a source view
 * registration rather than a domain-named global service catalog. */
export interface PluginSourceActionsContribution {
  readonly ObjectActions?: ComponentType<PluginSourceActionsProps>;
  readonly TemplateDialog?: ComponentType<PluginSourceTemplateProps>;
  readonly openDetail?: (id: string) => void;
}
/** @deprecated Use `PluginSourceActionsProps` via `PluginViewContribution.sourceActions`. */
export type PluginReadingActionsProps = PluginSourceActionsProps;
/** @deprecated Use `PluginSourceTemplateProps` via `PluginViewContribution.sourceActions`. */
export type PluginReadingTemplateProps = PluginSourceTemplateProps;
/** The three legacy reading presentation/navigation contributions kept during Stage 6
 * transition. Prefer `PluginViewContribution.sourceActions`. */
export interface PluginReadingContributions {
  readonly ReadingActions?: ComponentType<PluginReadingActionsProps>;
  readonly ReadingTemplateDialog?: ComponentType<PluginReadingTemplateProps>;
  readonly requestPortraitDetail?: (id: string) => void;
}
/** Role-based editor workspace inputs, supplied by the owning App host. */
export interface PluginEditorWorkspaceHostProps {
  readonly sourceNavigation?: WritingSourceNavigation | undefined;
  readonly tabHost?: HTMLElement | null;
  readonly tabsActive?: boolean;
  readonly onOperationBusyChange?: (busy: boolean) => void;
  readonly openTargetId: string | undefined;
  readonly onTargetOpened: () => void;
  readonly onFocusModeChange?: (focused: boolean) => void;
  readonly onEditorVisibilityChange?: (visible: boolean) => void;
}
/** Original writing workspace inputs, supplied by the owning App host.
 * @deprecated Prefer `PluginEditorWorkspaceHostProps` via `PluginViewProps.editorWorkspace`. */
export interface PluginWritingWorkspaceHostProps {
  readonly sourceNavigation?: WritingSourceNavigation | undefined;
  readonly tabHost?: HTMLElement | null;
  readonly tabsActive?: boolean;
  readonly onOperationBusyChange?: (busy: boolean) => void;
  readonly openManuscriptId: string | undefined;
  readonly onManuscriptOpened: () => void;
  readonly onFocusModeChange?: (focused: boolean) => void;
  readonly onEditorVisibilityChange?: (visible: boolean) => void;
}
/** The private file owner stays inside Runtime; Core receives its local scope
 * and original close preparation after that owner has registered its boundary. */
export interface PluginSessionOwnerBinding {
  readonly Scope: ComponentType<{readonly children: ReactNode}>;
  readonly prepareClose: () => Promise<boolean>;
}
export interface PluginSessionOwnerProps {
  readonly onReady: (binding: PluginSessionOwnerBinding) => () => void;
  readonly isDisabled: () => boolean;
  readonly subscribe: (listener: () => void) => () => void;
}
export type PluginEditorRuntimeBinding = PluginSessionOwnerBinding;
export type PluginEditorRuntimeProps = PluginSessionOwnerProps;

/** The view and its sessions share this one owner and its save boundary. */
export interface PluginSessionOwnerContribution {
  readonly Runtime: ComponentType<PluginSessionOwnerProps>;
}
/** Core treats this binding as an opaque identity; its provider interprets it. */
export interface PluginBoundSessionProps extends Omit<AgentDomainSessionProps, "directory"> {
  readonly binding: {readonly kind: string; readonly resourceId: string};
}
export interface PluginSessionContribution {
  readonly kind: string;
  readonly Session: ComponentType<PluginBoundSessionProps>;
}
/** Role-based editor runtime & session contributions owned by an editor view registration. */
export interface PluginEditorContribution {
  readonly Runtime: ComponentType<PluginEditorRuntimeProps>;
  readonly Session: ComponentType<AgentDomainSessionProps>;
}
/** Names retained for packages using the original writing contribution.
 * @deprecated Use `PluginEditorRuntimeBinding` / `PluginEditorRuntimeProps` / `PluginEditorContribution`. */
export type PluginWritingRuntimeBinding = PluginEditorRuntimeBinding;
export type PluginWritingRuntimeProps = PluginEditorRuntimeProps;
/** These roles share the view registration and its original file owner.
 * @deprecated Use `PluginViewContribution.editor` (`PluginEditorContribution`). */
export type PluginWritingContributions = PluginEditorContribution;
export interface PluginViewProps {
  readonly active: boolean;
  readonly ref?: Ref<WorkspaceClosePort>;
  readonly workspace?: PluginWorkspaceHostProps;
  readonly editorWorkspace?: PluginEditorWorkspaceHostProps;
  /** @deprecated Prefer `editorWorkspace`. */
  readonly writingWorkspace?: PluginWritingWorkspaceHostProps;
}
/** Core sets the size and stroke, so icons of all plugins match. */
export interface PluginViewIconProps {
  readonly size: number;
  readonly strokeWidth: number;
}
export interface PluginViewContribution {
  readonly id: string;
  readonly title: string;
  /** Optional generic source role. The host uses this role to connect a view
   * to source navigation without knowing the package's domain vocabulary. */
  readonly sourceRole?: "reader" | "editor";
  /** Shown in the main navigation, drawn in the current color. A lucide icon
   * can be passed as it is. Hosts show a neutral icon when absent; older hosts
   * may ignore it. */
  readonly icon?: ComponentType<PluginViewIconProps>;
  /** Optional display priority. Higher values appear first, default 0.
   * Equal priorities sort by stable view ID. Older hosts may ignore this hint. */
  readonly priority?: number;
  readonly render: (props: PluginViewProps) => ReactNode;
  readonly restore?: PluginWorkspaceRestore;
  readonly sourceActions?: PluginSourceActionsContribution;
  readonly reading?: PluginReadingContributions;
  readonly editor?: PluginEditorContribution;
  readonly writing?: PluginWritingContributions;
  /** Sessions are explicitly assigned to this view, never selected by view order.
   * Kinds must be uniquely contributed within this package and declared by its
   * backend; the host confirms the package identity before mounting a session. */
  readonly sessions?: readonly PluginSessionContribution[];
  /** If present, this single runtime owns this view's sessions and close gate.
   * With no owner, each session must be self-contained and receives no Scope. */
  readonly sessionOwner?: PluginSessionOwnerContribution;
  /** Optional domain Agent ports owned by this view's plugin instance. */
  readonly agent?: AgentDomainExtensionFacets;
}
/** View registration is owned by the activating instance. Release is
 * idempotent and may reject when Core cannot safely save/close that owner. */
export interface PluginViewRegistration {
  open(): Promise<void>;
  dispose(): Promise<void>;
}
/** A capability implemented by this plugin for other owners. The id and version
 * must be declared in its manifest's `provides`. */
export interface PluginCapabilityContribution {
  readonly id: string;
  readonly version: number;
  /** Only its own function members are callable by consumers. */
  readonly service: object;
}
export interface PluginCapabilityRegistration {
  /** Idempotent. Retained references reject every later call. */
  dispose(): void;
}
/** Core-owned byte cache of one plugin instance (`core.cache` v1). Values are
 * disposable: Core chooses where they live, may evict them at any time, and a
 * plugin cannot address another plugin's entries. Anything kept here must be
 * rebuildable from the plugin's own data. A failed call rejects with an Error
 * whose `code` starts with `plugin_cache_`; an unreadable entry is a miss. */
export interface PluginCache {
  /** The stored value with its media type, or undefined when absent. */
  get(key: string): Promise<Blob | undefined>;
  /** Replaces any value under `key`. A key is 1 to 512 characters without
   * control characters; a value is 1 byte to 8 MiB. */
  put(key: string, value: Blob): Promise<void>;
  /** Resolves whether or not the key exists. */
  remove(key: string): Promise<void>;
}
export interface PluginActivationContext {
  readonly pluginId: string;
  readonly apiVersion: 1;
  /** Capability-scoped Core transport bound to this plugin instance. */
  readonly transport: PluginTransport;
  /** Byte cache bound to this plugin instance; it ends with the instance. A
   * Workbench always provides it. It is absent only in an older host and in test
   * doubles; a plugin then keeps its disposable values for the session instead. */
  readonly cache?: PluginCache | undefined;
  /** Reference notifications (`core.references` v1): tells the holders of the
   * references a plugin recorded that its content was stored, each after a
   * handshake. A Workbench always provides it. It is absent in an older host
   * and in test doubles; a plugin then keeps its record without telling. */
  readonly references?: ReferenceNotifier | undefined;
  /** Offer a declared capability while this instance is ready. */
  readonly provideCapability: (contribution: PluginCapabilityContribution) => PluginCapabilityRegistration;
  readonly registerView: (view: PluginViewContribution) => PluginViewRegistration;
  /** Hooks are awaited; failure does not authorize forced document disposal. */
  readonly onDispose: (dispose: () => void | Promise<void>) => void;
}
export interface RuntimePluginModule {
  /** Pure owner-scoped declarations; Core chooses persistence mappings. */
  readonly configuration?: PluginConfigurationDeclaration;
  activate(context: PluginActivationContext): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}

/** Validate a single package's complete registered set before routing sessions.
 * `declaredKinds` comes from the package manifest, not the component's claim;
 * this check does not establish authority. The host must still match each kind
 * to Core's verified provider and the active package before use. An old package
 * with no contributions stays valid. */
export function validatePluginSessionContributions(
  views: readonly Pick<PluginViewContribution, "id" | "sessions" | "sessionOwner" | "editor" | "writing">[],
  declaredKinds: readonly string[],
): void {
  const kindPattern = /^[A-Za-z][A-Za-z0-9_.:-]{0,63}$/u;
  const declared = new Set(declaredKinds), seen = new Set<string>();
  const component = (value: unknown): boolean => typeof value === "function"
    || (typeof value === "object" && value !== null && "$$typeof" in value
      && (value.$$typeof === Symbol.for("react.memo") || value.$$typeof === Symbol.for("react.forward_ref")));
  for (const view of views) {
    if (view.editor !== undefined && view.writing !== undefined)
      throw new Error("plugin_view_invalid");
    const editorRuntime = view.editor?.Runtime ?? view.writing?.Runtime;
    if (view.sessionOwner !== undefined) {
      if (!view.sessionOwner || typeof view.sessionOwner !== "object" || Array.isArray(view.sessionOwner)
        || Reflect.ownKeys(view.sessionOwner).length !== 1 || !component(view.sessionOwner.Runtime)
        || (view.editor !== undefined || view.writing !== undefined) && editorRuntime !== view.sessionOwner.Runtime)
        throw new Error("plugin_session_owner_invalid");
    }
    if (view.sessions === undefined) continue;
    if (!Array.isArray(view.sessions) || view.sessions.length === 0 || view.sessions.length > 16)
      throw new Error("plugin_session_contribution_invalid");
    for (const session of view.sessions) {
      if (!session || typeof session !== "object" || Array.isArray(session)
        || Reflect.ownKeys(session).length !== 2 || typeof session.kind !== "string"
        || !kindPattern.test(session.kind) || !component(session.Session) || !declared.has(session.kind))
        throw new Error("plugin_session_contribution_invalid");
      if (seen.has(session.kind)) throw new Error("plugin_session_kind_duplicate");
      seen.add(session.kind);
    }
  }
}
