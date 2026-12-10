import { AgentSubmissionDecodeError, decodeAgentWorkspaceQueueScope, decodeAgentWorkspaceQueueEditRequest,
  decodeAgentWorkspaceQueueResponse, type AgentWorkspaceQueueScope, type AgentWorkspaceQueueEditRequest,
  type AgentWorkspaceQueueResponse } from "@research-assistant/core/agent";
import type { AgentMetadataInvoke } from "./index.js";
import { freezeQueueEditRequest, inspectQueueEdit, type AgentQueueEditInspection } from "./queueEditInspection.js";

export interface AgentInputQueueGateway {
  read(request: AgentWorkspaceQueueScope): Promise<AgentWorkspaceQueueResponse>;
  edit(request: AgentWorkspaceQueueEditRequest): Promise<AgentWorkspaceQueueResponse>;
}
function scoped(value: unknown, request: AgentWorkspaceQueueScope): AgentWorkspaceQueueResponse {
  const response = decodeAgentWorkspaceQueueResponse(value);
  if (response.conversationId !== request.conversationId || response.resourceId !== request.resourceId) {
    throw new AgentSubmissionDecodeError();
  }
  return response;
}
/** No automatic retries: callers retain request IDs and reconcile revision changes. */
export function createAgentInputQueueGateway(invoke: AgentMetadataInvoke): AgentInputQueueGateway & AgentQueueEditInspection<AgentWorkspaceQueueEditRequest> {
  return {
    async read(input) {
      const request = decodeAgentWorkspaceQueueScope(input);
      return scoped(await invoke("agent_read_workspace_input_queue", { request }), request);
    },
    async edit(input) {
      const request = freezeQueueEditRequest(input, decodeAgentWorkspaceQueueEditRequest);
      const response = scoped(await invoke("agent_edit_workspace_input_queue", { request }), request);
      if (response.revision !== request.expectedRevision + 1) throw new AgentSubmissionDecodeError();
      return response;
    },
    inspectEdit: input => inspectQueueEdit(invoke, "agent_read_workspace_input_queue_edit_status", input, decodeAgentWorkspaceQueueEditRequest),
  };
}
