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
export interface PluginReadingActionsProps {readonly note: ReadingNoteBlock; readonly disabled?: boolean;}
export interface PluginReadingTemplateProps {
  readonly initialResourceId?: string;
  readonly onClose: () => void;
  /** Owner is retained for cleanup; preserve drafts but accept no new input. */
  readonly disabled?: boolean;
}
/** The three existing reading presentation/navigation contributions. They are
 * owned by the same view registration, not a separate global service catalog. */
export interface PluginReadingContributions {
  readonly ReadingActions?: ComponentType<PluginReadingActionsProps>;
  readonly ReadingTemplateDialog?: ComponentType<PluginReadingTemplateProps>;
  readonly requestPortraitDetail?: (id: string) => void;
}
/** Original writing workspace inputs, supplied by the owning App host. */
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
export interface PluginWritingRuntimeBinding {
  readonly Scope: ComponentType<{readonly children: ReactNode}>;
  readonly prepareClose: () => Promise<boolean>;
}
export interface PluginWritingRuntimeProps {
  readonly onReady: (binding: PluginWritingRuntimeBinding) => () => void;
  readonly isDisabled: () => boolean;
  readonly subscribe: (listener: () => void) => () => void;
}
/** These roles share the view registration and its original file owner. */
export interface PluginWritingContributions {
  readonly Runtime: ComponentType<PluginWritingRuntimeProps>;
  readonly Session: ComponentType<AgentDomainSessionProps>;
}
export interface PluginViewProps {
  readonly active: boolean;
  readonly ref?: Ref<WorkspaceClosePort>;
  readonly workspace?: PluginWorkspaceHostProps;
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
  readonly reading?: PluginReadingContributions;
  readonly writing?: PluginWritingContributions;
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
