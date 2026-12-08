import {createElement, useEffect, useRef, useState, type JSX, type ReactNode} from "react";
import type {
  AgentConversationBinding, AgentConversationProjection, AgentConversationSummary, AgentSearchHit,
  AgentCreateBoundRequest, AgentCreateBoundProof, AgentCreateBoundStatus,
} from "@research-assistant/core/agent";
import {decodeAgentCreateBoundProof, decodeAgentCreateBoundRequest, decodeAgentCreateBoundStatus} from "@research-assistant/core/agent";
import type {
  AgentSessionGateway, AgentArchiveGateway, AgentCatalogGateway, AgentMetadataGateway, AgentSearchGateway,
  AgentDeletionGateway, AgentDeletionBatchGateway, AgentConversationExportGateway,
  AgentForkGateway, AgentForkOriginGateway, AgentCreationGateway, AgentConversationSnapshot,
} from "@research-assistant/data/agent";
import type {AgentMessage} from "./agentMessages.js";

export {AgentConversationController} from "@research-assistant/data/agent";
export type {AgentConversationSnapshot} from "@research-assistant/data/agent";
export type ConversationForkLock = ConversationOperationLock;

export interface AgentConversationAccess {
    readonly identity: string;
    readonly gateway: AgentSessionGateway;
}

export interface AgentConversationView extends AgentConversationSnapshot {
    readonly reconnect: () => void;
}

export interface BoundConversationListProps {
    readonly binding: AgentConversationBinding | null;
    readonly onCreate?: () => void;
    readonly selectedId: string | null;
    /** Host-owned local draft identity; absent from the list until persisted on first send. */
    readonly pendingConversationId?: string | null;
    readonly onSelect: (id: string, archived?: boolean, hit?: AgentSearchHit, pending?: boolean) => void;
    readonly onArchiveChange?: (id: string, archived: boolean) => void;
    readonly onRefreshSelected?: () => void;
    readonly refreshToken?: number;
    readonly revealConversation?: AgentConversationSummary | null;
    readonly archives?: AgentArchiveGateway;
    readonly catalog?: AgentCatalogGateway;
    readonly metadata?: AgentMetadataGateway;
    readonly search?: AgentSearchGateway;
    readonly deletions?: AgentDeletionGateway;
    readonly batchDeletions?: AgentDeletionBatchGateway;
    readonly exports?: AgentConversationExportGateway;
    readonly deletionConfirmationPreferences?: ConversationDeleteConfirmationPreferences;
    readonly forceDeletionConfirmationPreferences?: ConversationDeleteConfirmationPreferences;
    readonly deletionRecoveryStorage?: Storage;
    readonly deletionRecoveryLock?: ConversationOperationLock;
    readonly onDeleted?: (id: string) => void;
}

export interface ConversationForkActionsOptions {
    readonly parentId: string | null;
    readonly binding: AgentConversationBinding | null;
    readonly projection: AgentConversationProjection | null;
    readonly disabled: boolean;
    readonly onOpen?: ((conversation: AgentConversationSummary) => void) | undefined;
    readonly additionalActions?: ReactNode;
    readonly gateway?: AgentForkGateway;
    readonly metadata?: Pick<AgentMetadataGateway, "read">;
    readonly lock?: ConversationForkLock;
}

export interface ConversationForkOriginProps {
    readonly conversationId: string;
    readonly binding: AgentConversationBinding;
    readonly onOpen: (parent: AgentConversationSummary, throughTurnId: string) => void;
    readonly gateway?: AgentForkOriginGateway;
}

export interface ConversationCreationPorts {
    readonly creation: AgentCreationGateway;
    readonly metadata: Pick<AgentMetadataGateway, "read">;
}

export interface ConversationCreationSnapshot {
    readonly phase: "idle" | "saving" | "unknown" | "checking" | "notCommitted" | "committing" | "committed" | "reading" | "readError" | "ready" | "rejected";
    readonly intent: AgentCreateBoundRequest | null;
    readonly proof: AgentCreateBoundProof | null;
    readonly status: AgentCreateBoundStatus | null;
    readonly current: AgentConversationSummary | null;
    readonly cause: unknown;
    readonly localIssue: unknown;
    readonly adopted: boolean;
}

export interface ConversationRenamePorts {
    readonly catalog: Pick<AgentCatalogGateway, "rename" | "renameStatus">;
    readonly metadata: Pick<AgentMetadataGateway, "read">;
}

export interface ConversationOperationLock {
    run<T>(name: string, operation: () => Promise<T>): Promise<T>;
}

/** Confirmation preferences belong to the host; previews use an isolated memory adapter. */
export interface ConversationDeleteConfirmationPreferences {
    readonly shouldSkip: () => boolean;
    readonly setSkipToday: (skip: boolean) => void;
}

export type AgentMessageSearchTarget = {
    readonly requestId: number;
} & ({
    readonly messageId: string;
    readonly turnId?: never;
} | {
    readonly turnId: string;
    readonly messageId?: never;
});

export interface ConversationTitleRenameAccess {
    readonly conversationId: string;
    readonly catalog: Pick<AgentCatalogGateway, "rename" | "renameStatus">;
    readonly metadata?: Pick<AgentMetadataGateway, "read">;
    readonly onRenamed?: (conversation: AgentConversationSummary) => void;
    readonly onConflict?: () => void;
}

export type BoundCreationStage = "pending" | "unknown" | "committed";

export interface BoundConversationCreationAccess {
  state: ConversationCreationSnapshot | null;
  getSnapshot(): ConversationCreationSnapshot | null;
  submit(id?: string): Promise<AgentConversationSummary | null>;
  check(): Promise<void | null>;
  retryOriginal(): Promise<AgentConversationSummary | null>;
  readCurrent(): Promise<AgentConversationSummary | null>;
  consumeAdoption(adopt: () => boolean): boolean;
  clearAdopted(): boolean;
  finishKnown(): boolean;
}

export interface ConversationMetadataAccess {
  status: string;
  conversation: AgentConversationSummary | null;
  refresh(): Promise<void>;
  unavailableReason: string | undefined;
}

export type ConversationCreationRecoveryProps = Pick<BoundConversationCreationAccess,
  "state" | "check" | "retryOriginal" | "readCurrent" | "finishKnown" | "clearAdopted"> & {
  readonly captureAdoption: () => (conversation: AgentConversationSummary | null) => void;
  readonly onFinished?: () => void;
};

export declare function BoundConversationList(props: BoundConversationListProps): JSX.Element;
export declare function useAgentConversation(id: string | null,
  activation?: object | null, access?: AgentConversationAccess): AgentConversationView;
export declare function useConversationMetadata(id: string | null, binding: AgentConversationBinding | null,
  gateway?: AgentMetadataGateway): ConversationMetadataAccess;
export declare function projectConversationMessages(projection: AgentConversationProjection | null): readonly AgentMessage[];
export declare function clearAgentSessionSelection(binding: AgentConversationBinding, conversationId?: string): void;
export declare function readAgentSessionSelection(binding: AgentConversationBinding): string | null;
export declare function writeAgentSessionSelection(binding: AgentConversationBinding, conversationId: string): void;
export declare function pendingBoundConversationId(binding: AgentConversationBinding, storage?: Storage): string | null;
export declare function readBoundCreation(binding: AgentConversationBinding,
  storage?: Storage): {intent: AgentCreateBoundRequest; stage: BoundCreationStage} | null;
export declare function reserveBoundConversation(binding: AgentConversationBinding, id?: string, storage?: Storage): string;
export declare function conversationCreationMessage(cause: unknown): string;
export function ConversationCreationRecovery(props: ConversationCreationRecoveryProps): JSX.Element | null {
  const state = props.state;
  if (!state || (state.phase === "idle" && state.localIssue == null)) return null;
  const retry = state.phase === "notCommitted" ? props.retryOriginal : state.phase === "readError" ? props.readCurrent : props.check;
  const label = state.phase === "notCommitted" ? "重试创建" : state.phase === "readError" ? "重读会话" : "核对创建状态";
  return createElement("div", {role: "status", className: "conversation-creation-recovery"},
    state.localIssue != null ? createElement("p", {role: "alert"}, "创建恢复记录无法读取，请检查本机存储。") : null,
    state.cause != null ? createElement("p", {role: "alert"}, "原会话创建结果尚待核对。") : null,
    createElement("button", {type: "button", onClick: () => { void retry(); }}, label),
    state.phase === "ready" && state.current ? createElement("button", {type: "button", onClick: () => {
      props.captureAdoption()(state.current);
      props.onFinished?.();
    }}, "继续此会话") : null,
    state.adopted ? createElement("button", {type: "button", onClick: props.clearAdopted}, "清理恢复记录") : null);
}
export declare function nameInitialConversation(id: string, sourceRequestId: string, text: string,
  ports: ConversationRenamePorts, storage?: Storage): Promise<AgentConversationSummary | null>;
export declare function useConversationForkActions(options: ConversationForkActionsOptions): {
  readonly messageActions: (messageId: string) => ReactNode;
  readonly historyActions: ReactNode;
};
export declare function ConversationForkOrigin(props: ConversationForkOriginProps): JSX.Element | null;
interface CreationRecord {readonly schemaVersion: 1; readonly intent: AgentCreateBoundRequest; readonly stage: BoundCreationStage}
const creationControllers = new Map<string, CreationController>();
const memoryStorage = new Map<string, string>();
const defaultStorage = (): Storage => {
  try { if (typeof globalThis.localStorage !== "undefined") return globalThis.localStorage; } catch { /* restricted browser context */ }
  return {
    get length() { return memoryStorage.size; }, clear() { memoryStorage.clear(); }, key(index) { return [...memoryStorage.keys()][index] ?? null; },
    getItem(key) { return memoryStorage.get(key) ?? null; }, removeItem(key) { memoryStorage.delete(key); }, setItem(key, value) { memoryStorage.set(key, value); },
  } as Storage;
};
const creationScope = (binding: AgentConversationBinding): string => `${binding.kind}:${encodeURIComponent(binding.resourceId)}`;
const creationKey = (binding: AgentConversationBinding): string => `research-assistant:bound-conversation-creation:v1:${creationScope(binding)}`;
const sameCreation = (a: AgentCreateBoundRequest, b: AgentCreateBoundRequest): boolean =>
  a.operationId === b.operationId && a.id === b.id && a.binding.kind === b.binding.kind && a.binding.resourceId === b.binding.resourceId;
function readCreation(binding: AgentConversationBinding, storage: Storage): {intent: AgentCreateBoundRequest; stage: BoundCreationStage} | null {
  const raw = storage.getItem(creationKey(binding)); if (raw === null) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (value.schemaVersion !== 1 || typeof value.stage !== "string" || !["pending", "unknown", "committed"].includes(value.stage)) throw new Error();
    const intent = decodeAgentCreateBoundRequest(value.intent);
    if (creationScope(intent.binding) !== creationScope(binding)) throw new Error();
    return {intent, stage: value.stage as BoundCreationStage};
  } catch { throw new Error("CREATION_RECOVERY_INVALID"); }
}
function saveCreation(intent: AgentCreateBoundRequest, stage: BoundCreationStage, storage: Storage): void {
  const previous = readCreation(intent.binding, storage);
  if (previous && !sameCreation(previous.intent, intent)) throw new Error("CREATION_RECOVERY_CONFLICT");
  storage.setItem(creationKey(intent.binding), JSON.stringify({schemaVersion: 1, intent, stage} satisfies CreationRecord));
}
function reserveCreation(binding: AgentConversationBinding, id: string | undefined, storage: Storage): AgentCreateBoundRequest {
  const previous = readCreation(binding, storage);
  if (previous) { if (id && previous.intent.id !== id.toLowerCase()) throw new Error("CREATION_RECOVERY_CONFLICT"); return previous.intent; }
  const intent = decodeAgentCreateBoundRequest({operationId: crypto.randomUUID(), id: id ?? crypto.randomUUID(), binding});
  saveCreation(intent, "pending", storage); return intent;
}

class CreationController {
  private state: ConversationCreationSnapshot = {phase: "idle", intent: null, proof: null, status: null, current: null, cause: null, localIssue: null, adopted: false};
  private pending: Promise<AgentConversationSummary | null> | null = null;
  private readonly listeners = new Set<() => void>();
  constructor(private readonly binding: AgentConversationBinding, private readonly ports: ConversationCreationPorts, private readonly storage: Storage) {
    try { const saved = readCreation(binding, storage); if (saved) this.state = {...this.state, intent: saved.intent, phase: saved.stage === "pending" ? "idle" : "unknown"}; }
    catch (cause) { this.state = {...this.state, phase: "unknown", localIssue: cause}; }
  }
  getSnapshot = (): ConversationCreationSnapshot => this.state;
  subscribe = (listener: () => void): (() => void) => { this.listeners.add(listener); return () => this.listeners.delete(listener); };
  private update(patch: Partial<ConversationCreationSnapshot>): void { this.state = {...this.state, ...patch}; for (const listener of this.listeners) listener(); }
  async submit(id?: string): Promise<AgentConversationSummary | null> {
    if (this.pending) return this.pending; if (this.state.adopted) return null; if (this.state.phase === "ready") return this.state.current;
    if (!this.state.intent || ["idle", "rejected"].includes(this.state.phase)) {
      try { const intent = reserveCreation(this.binding, id, this.storage); this.update({...this.state, intent, phase: "idle", cause: null, localIssue: null, proof: null, status: null, current: null, adopted: false}); }
      catch (cause) { this.update({phase: "unknown", localIssue: cause}); return null; }
    }
    const promise = this.mutate(this.state.intent!); this.pending = promise;
    try { return await promise; } finally { if (this.pending === promise) this.pending = null; }
  }
  private async mutate(intent: AgentCreateBoundRequest): Promise<AgentConversationSummary | null> {
    try { saveCreation(intent, "unknown", this.storage); this.update({phase: "saving", cause: null, status: null});
      const proof = decodeAgentCreateBoundProof(await this.ports.creation.createBound(structuredClone(intent)));
      if (proof.operationId !== intent.operationId || proof.conversationId !== intent.id) throw new Error("CREATION_PROOF_MISMATCH");
      this.update({phase: "committing", proof}); saveCreation(intent, "committed", this.storage); return await this.readCurrent();
    } catch (cause) { this.update({phase: "unknown", cause}); return null; }
  }
  async check(): Promise<void> {
    const intent = this.state.intent; if (!intent || ["saving", "checking", "reading"].includes(this.state.phase)) return;
    this.update({phase: "checking", cause: null});
    try { const response = decodeAgentCreateBoundStatus(await this.ports.creation.createBoundStatus(structuredClone(intent)));
      if (response.operationId !== intent.operationId || response.conversationId !== intent.id) throw new Error("CREATION_PROOF_MISMATCH");
      if (response.status.type === "committed") { this.update({phase: "committed", proof: response.status.proof, status: response.status}); saveCreation(intent, "committed", this.storage); }
      else this.update({phase: response.status.type === "noSqlReceipt" ? "notCommitted" : "unknown", status: response.status});
    } catch (cause) { this.update({phase: "unknown", cause}); }
  }
  async retryOriginal(): Promise<AgentConversationSummary | null> { if (this.state.phase !== "notCommitted" || !this.state.intent) return null; return this.mutate(this.state.intent); }
  async readCurrent(): Promise<AgentConversationSummary | null> {
    const intent = this.state.intent; if (!intent || !this.state.proof) return null; this.update({phase: "reading", cause: null});
    try { const current = await this.ports.metadata.read({id: intent.id, binding: structuredClone(intent.binding)}); if (current.id !== intent.id) throw new Error("CREATION_METADATA_MISMATCH"); this.update({phase: "ready", current}); return current; }
    catch (cause) { this.update({phase: "readError", cause}); return null; }
  }
  consumeAdoption(adopt: () => boolean): boolean { if (this.state.phase !== "ready" || !this.state.intent || this.state.current?.archived) return false; try { if (!adopt()) return false; storageRemove(this.state.intent.binding, this.storage); this.update({...this.state, adopted: true}); return true; } catch (cause) { this.update({localIssue: cause}); return false; } }
  clearAdopted(): boolean { if (!this.state.intent || !this.state.adopted) return false; storageRemove(this.state.intent.binding, this.storage); this.update({...this.state, phase: "idle", intent: null, proof: null, status: null, current: null, adopted: false}); return true; }
  finishKnown(): boolean { if (!this.state.intent || !this.state.proof || !(this.state.phase === "ready" || (this.state.phase === "readError" && this.state.cause === "notFound"))) return false; storageRemove(this.state.intent.binding, this.storage); this.update({...this.state, phase: "idle", intent: null, proof: null, status: null, current: null, adopted: false}); return true; }
}
function storageRemove(binding: AgentConversationBinding, storage: Storage): void { storage.removeItem(creationKey(binding)); }

export function useBoundConversationCreation(binding: AgentConversationBinding | null,
  ports: ConversationCreationPorts): BoundConversationCreationAccess {
  const storage = defaultStorage();
  const key = binding ? creationScope(binding) : "";
  const owner = useRef<CreationController | null>(null);
  const [owned, setOwned] = useState<{scope: string; state: ConversationCreationSnapshot} | null>(null);
  useEffect(() => {
    if (!binding) { owner.current = null; setOwned(null); return; }
    let controller = creationControllers.get(key); if (!controller) { controller = new CreationController(binding, ports, storage); creationControllers.set(key, controller); }
    owner.current = controller; const sync = () => setOwned({scope: key, state: controller!.getSnapshot()}); const detach = controller.subscribe(sync); sync();
    return () => { detach(); if (owner.current === controller) owner.current = null; };
  }, [binding?.kind, binding?.resourceId, key, ports.creation, ports.metadata]);
  const retained = async <T,>(operation: (controller: CreationController) => Promise<T>): Promise<T | null> => {
    if (!binding) return null; let controller = creationControllers.get(key); if (!controller) { controller = new CreationController(binding, ports, storage); creationControllers.set(key, controller); } return operation(controller);
  };
  return {state: owned?.scope === key ? owned.state : null, getSnapshot: () => owner.current?.getSnapshot() ?? null,
    submit: id => retained(value => value.submit(id)), check: () => retained(value => value.check()), retryOriginal: () => retained(value => value.retryOriginal()), readCurrent: () => retained(value => value.readCurrent()),
    consumeAdoption: adopt => owner.current?.consumeAdoption(adopt) ?? false, clearAdopted: () => owner.current?.clearAdopted() ?? false, finishKnown: () => owner.current?.finishKnown() ?? false};
}

/** Available on desktop with `core.agent.conversation-bindings` v1. The provider
 * is the unique owner in Core's provider snapshot, not proof the instance is ready;
 * revalidate its package identity and lifecycle before use.
 * Core-owned kinds and kinds with no unique provider have a null provider. This
 * is a compatibility declaration in the trusted renderer, not a plugin sandbox. */
export interface ConversationBindingProvider {readonly pluginId: string; readonly packageKey: string}
export interface ConversationBindingWithProvider {
    readonly kind: string;
    readonly resourceId: string;
    readonly provider: ConversationBindingProvider | null;
}
export declare function readConversationBindings(conversationId: string): Promise<readonly ConversationBindingWithProvider[]>;

/** Desktop `core.agent.conversation-binding-resolutions` v1. Status describes
 * the startup selection, not the currently mounted renderer instance. Unknown
 * means the selected package inventory could not be fully inspected. */
export type ConversationBindingResolution = {
    readonly kind: string;
    readonly resourceId: string;
} & ({readonly status: "provider"; readonly provider: ConversationBindingProvider}
  | {readonly status: "core" | "missing" | "conflict" | "unknown"; readonly provider: null});
export declare function readConversationBindingResolutions(conversationId: string): Promise<readonly ConversationBindingResolution[]>;

/** Data preparation for the uniquely selected provider in Core's startup
 * snapshot. `ready` requires a ready schema and the same selected package key;
 * it does not prove that the backend, renderer, or bound resource is ready. */
export type ConversationSessionDataReadiness = "ready" | "notPrepared" | "refused" | "identityMismatch";

/** Reserved for desktop `core.agent.conversation-session-readiness` v1. The
 * current Workbench does not yet advertise this capability or provide its public
 * facade; this declaration alone is not a guarantee of availability. The resolution and
 * preparation state are observed together; non-provider resolutions never
 * carry a provider or data state. `unknown` is not evidence of absence. */
export type ConversationSessionReadiness = {
    readonly kind: string;
    readonly resourceId: string;
} & ({readonly resolution: "provider"; readonly provider: ConversationBindingProvider; readonly data: ConversationSessionDataReadiness}
  | {readonly resolution: "core" | "missing" | "conflict" | "unknown"; readonly provider: null; readonly data: null});

/** Reads existing bindings without starting a plugin or changing stored data.
 * This is a startup/schema snapshot: callers must separately validate the
 * current renderer instance and resource scope before use. */
export declare function readConversationSessionReadiness(conversationId: string): Promise<readonly ConversationSessionReadiness[]>;
