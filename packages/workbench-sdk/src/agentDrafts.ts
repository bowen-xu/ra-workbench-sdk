import type {
  AgentInputDraft,
  AgentQueueEdit,
  AgentQueueState,
  AgentReferenceInput,
  AgentUserInput,
} from "@research-assistant/core/agent";
import {decodeAgentQueueState} from "@research-assistant/core/agent";

export interface ConversationDraftScope {
  readonly hostKind: "manuscript" | "paper" | "note" | "readingNote";
  readonly hostId: string;
  readonly conversationId: string | null;
}

export interface ConversationDraftAcknowledgmentToken {
  readonly schemaVersion: 1;
  readonly originKey: string;
  readonly revision: string;
  readonly sourceInputId?: string;
  readonly sourceQueueRevision?: string;
}

export interface QueueDraftPlacement {
  readonly input: AgentQueueState["inputs"][number];
  readonly index: number;
  readonly preceding: readonly string[];
  readonly following: readonly string[];
}

export interface ConversationInputDraft extends AgentInputDraft {
  readonly queuePlacement?: QueueDraftPlacement;
}

/** The original Core instance owns draft content, provenance and persistence. */
export interface ConversationDraftStore {
  error(): string;
  read(key: string): string;
  readStructured(key: string): ConversationInputDraft;
  input(key: string, text: string): readonly AgentUserInput[];
  flush(): Promise<void>;
  retryPersistence(): Promise<void>;
  captureAcknowledgmentToken(key: string, text: string): ConversationDraftAcknowledgmentToken | null;
  consumeAcknowledgment(value: ConversationDraftAcknowledgmentToken,
    acceptedScope: ConversationDraftScope): Promise<"cleared" | "preserved">;
  captureAcknowledgment(key: string, text: string): () => void;
  adoptPending(scope: Omit<ConversationDraftScope, "conversationId">, conversationId: string): void;
  forgetConversation(id: string): void;
  update(key: string, next: string | ((current: string) => string)): void;
  updateStructured(key: string, value: AgentInputDraft, placement?: QueueDraftPlacement | null): void;
  restoreQueue(key: string, placement: QueueDraftPlacement): void;
  subscribe(key: string, listener: () => void): () => void;
}

export interface ConversationDraftResources {
  subscribe(listener: () => void): () => void;
  error(): string;
  draft(): ConversationInputDraft;
  set(value: AgentInputDraft): void;
  input(text: string): readonly AgentUserInput[];
  acknowledgmentToken(text: string): ConversationDraftAcknowledgmentToken | null;
  insert(reference: AgentReferenceInput, start?: number, end?: number): void;
  restore(text: string, input?: readonly AgentUserInput[]): void;
  restoreQueue(input: AgentQueueState["inputs"][number], index: number, queue: AgentQueueState): void;
}

export declare function useAgentDraftStore(): ConversationDraftStore;
export declare function useConversationDraft(store: ConversationDraftStore,
  scope: ConversationDraftScope | null, observeText?: boolean): readonly [
    string,
    (next: string | ((current: string) => string)) => void,
    (text: string) => () => void,
    ConversationDraftResources,
  ];
const uuid = (value: unknown): value is string => typeof value === "string"
  && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu.test(value)
  && !/^0{8}-(?:0{4}-){3}0{12}$/u.test(value);

function draftScope(value: unknown): void {
  if (typeof value !== "string") throw new Error("AGENT_DRAFT_ACKNOWLEDGMENT_INVALID");
  let parsed: unknown;
  try { parsed = JSON.parse(value); } catch { throw new Error("AGENT_DRAFT_ACKNOWLEDGMENT_INVALID"); }
  if (!Array.isArray(parsed) || parsed.length !== 3 || !["manuscript", "paper", "note", "readingNote"].includes(parsed[0] as string)
    || typeof parsed[1] !== "string" || (parsed[2] !== null && typeof parsed[2] !== "string") || JSON.stringify(parsed) !== value)
    throw new Error("AGENT_DRAFT_ACKNOWLEDGMENT_INVALID");
}

export function decodeConversationDraftAcknowledgmentToken(value: unknown): ConversationDraftAcknowledgmentToken {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("AGENT_DRAFT_ACKNOWLEDGMENT_INVALID");
  const row = value as Record<string, unknown>;
  const queued = Object.hasOwn(row, "sourceInputId") || Object.hasOwn(row, "sourceQueueRevision");
  const expected = queued ? "originKey,revision,schemaVersion,sourceInputId,sourceQueueRevision" : "originKey,revision,schemaVersion";
  if (Object.keys(row).sort().join() !== expected || row.schemaVersion !== 1 || !uuid(row.revision)
    || (queued && (!uuid(row.sourceInputId) || !uuid(row.sourceQueueRevision)))) throw new Error("AGENT_DRAFT_ACKNOWLEDGMENT_INVALID");
  draftScope(row.originKey);
  return {schemaVersion: 1, originKey: row.originKey as string, revision: row.revision as string,
    ...(queued ? {sourceInputId: row.sourceInputId as string, sourceQueueRevision: row.sourceQueueRevision as string} : {})};
}

export function queueDraftEdit(draft: ConversationInputDraft, queue: AgentQueueState, text: string,
  userInput: readonly AgentUserInput[], newId: () => string = () => crypto.randomUUID()): AgentQueueEdit {
  const placement = draft.queuePlacement;
  if (!placement) return {type: "add", inputId: newId(), text, userInput};
  if (queue.inputs.some(input => input.inputId === placement.input.inputId))
    return {type: "update", inputId: placement.input.inputId, text, userInput};
  const following = placement.following.map(id => queue.inputs.findIndex(input => input.inputId === id)).find(index => index >= 0);
  const preceding = [...placement.preceding].reverse().map(id => queue.inputs.findIndex(input => input.inputId === id)).find(index => index >= 0);
  const index = following ?? (preceding === undefined ? Math.min(placement.index, queue.inputs.length) : preceding + 1);
  // Decode the queue input once more at the public boundary so callers cannot
  // smuggle a stale or structurally invalid placement into the edit contract.
  decodeAgentQueueState({...queue, inputs: queue.inputs});
  return {type: "restore", inputId: newId(), sourceInputId: placement.input.inputId, index, text, userInput};
}
