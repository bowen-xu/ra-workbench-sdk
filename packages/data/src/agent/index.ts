import {
  decodeAgentCatalogPage, decodeAgentConversationActivity, decodeAgentRenameRequest, decodeAgentRenameProof, decodeAgentRenameStatus,
  type AgentCatalogPage, type AgentCatalogRequest, type AgentRenameRequest, type AgentRenameProof, type AgentRenameStatusResponse,
  AgentCatalogDecodeError, type AgentConversationBinding, type AgentConversationActivity,
} from "@research-assistant/core/agent";

export * from "./session.js";
export * from "./conversationExport.js";
export * from "./archive.js";
export * from "./metadata.js";
export * from "./historyFeed.js";
export * from "./turn.js";
export * from "./taskObservation.js";
export * from "./submission.js";
export * from "./skillCatalog.js";
export * from "./steeringRecovery.js";
export * from "./inputQueue.js";
export type { AgentQueueEditInspection } from "./queueEditInspection.js";
export * from "./contextQueue.js";
export * from "./inputQueueController.js";
export * from "./inputQueuePreview.js";

export interface AgentCatalogGateway {
  activity?(request: {readonly binding?: AgentConversationBinding | null}): Promise<readonly AgentConversationActivity[]>;
  /** Lifecycle invalidation only; never carries chat content. */
  subscribeActivity?(changed: () => void): Promise<() => void>;
  list(request: AgentCatalogRequest): Promise<AgentCatalogPage>;
  rename(request: AgentRenameRequest): Promise<AgentRenameProof>;
  /** Read-only inspection, including blocked owners. Missing SQL receipt is not permission to retry. */
  renameStatus(request: AgentRenameRequest): Promise<AgentRenameStatusResponse>;
}
/** Host supplies the native invoke function; this module never imports Tauri. */
export type AgentMetadataInvoke = (command: string, args: Record<string, unknown>, options?: { signal?: AbortSignal }) => Promise<unknown>;
export function createAgentCatalogGateway(invoke: AgentMetadataInvoke): AgentCatalogGateway {
  return {
    async activity(request) { return decodeAgentConversationActivity(await invoke("agent_read_conversation_activity", {request})); },
    async list(request) {
      const page = decodeAgentCatalogPage(await invoke("agent_list_conversations", { request }));
      if (page.conversations.some(row => Boolean(row.internal) !== Boolean(request.internal))) throw new AgentCatalogDecodeError();
      return page;
    },
    async rename(request) {
      const frozen = decodeAgentRenameRequest(request);
      const result = decodeAgentRenameProof(await invoke("agent_rename_conversation", { request: frozen }));
      if (result.conversationId !== frozen.id || result.operationId !== frozen.operationId) throw new AgentCatalogDecodeError();
      return result;
    },
    async renameStatus(request) {
      const frozen = decodeAgentRenameRequest(request);
      const result = decodeAgentRenameStatus(await invoke("agent_read_conversation_rename_status", { request: frozen }));
      if (result.conversationId !== frozen.id || result.operationId !== frozen.operationId) throw new AgentCatalogDecodeError();
      return result;
    },
  };
}

export * from "./queueAdmissions.js";
export * from "./writingFileDelivery.js";
export * from "./instructionTrust.js";
export * from "./workspace.js";
export * from "./workspaceSuccessor.js";
export * from "./workspaceReview.js";
export * from "./proposals.js";
export * from "./proposalApplications.js";
export * from "./editorRestorations.js";
export * from "./undoEditorRestorations.js";

export * from "./proposalUndos.js";
export * from "./pendingWritingUndos.js";
export * from "./pendingWritingApplications.js";

export * from "./creation.js";
export * from "./childCreationStatus.js";
export * from "./compaction.js";

export * from "./search.js";
export * from "./fork.js";
export * from "./deletion.js";
export * from "./deletionBatch.js";
export * from "./workspaceDiscard.js";
export * from "./noteContext.js";
export * from "./noteSubmission.js";
export * from "./noteRecovery.js";
export * from "./noteReview.js";
export * from "./noteRejection.js";
export * from "./noteApplication.js";
export * from "./noteUndo.js";
export * from "./readingNoteContext.js";
export * from "./readingNoteSubmission.js";
export * from "./readingNoteRecovery.js";
export * from "./noteQueue.js";
export * from "./noteSteering.js";
export * from "./steeringController.js";
export * from "./steeringHandoff.js";
export * from "./steeringHandoffController.js";
export * from "./steeringHandoffRegistry.js";
export * from "./steeringRegistry.js";
export * from "./inputQueueRegistry.js";
export * from "./paperContext.js";
export * from "./paperSubmission.js";
export * from "./paperPreparationStatus.js";
export * from "./contextPreparationStatus.js";
export * from "./contextConfigurationSave.js";
export * from "./contextConfigurationSeed.js";
export * from "./contextConfigurationDocumentPort.js";
export * from "./contextStartStatus.js";
export * from "./paperStartStatus.js";
export * from "./paperRecovery.js";
export * from "./paperMigration.js";
export * from "./paperQueue.js";
export * from "./compileResult.js";
export * from "./subtasks.js";
export * from "./childSpawn.js";

export {AgentConversationController} from "./conversationController.js";
export type {AgentConversationSnapshot} from "./conversationController.js";
export {ReviewedSubmissionController} from "./reviewedSubmissionController.js";
export type {SubmissionReviewAdapter, ReviewedSubmissionGateway, ReviewedSubmissionSnapshot} from "./reviewedSubmissionController.js";
export {ReviewedSubmissionOwnerRegistry} from "./reviewedSubmissionOwner.js";
export type {ReviewedSubmissionOwnerController} from "./reviewedSubmissionOwner.js";
