import {
  AgentSubmissionDecodeError,
  decodeAgentSteerResponse,
  type AgentWorkspaceSteerRequest,
  type AgentSteerResponse,
} from "@research-assistant/core/agent";
import type { AgentMetadataInvoke } from "./index.js";

export interface AgentSteeringGateway {
  steerWorkspace(request: AgentWorkspaceSteerRequest): Promise<AgentSteerResponse>;
}
export function createAgentSteeringGateway(invoke: AgentMetadataInvoke): AgentSteeringGateway {
  return {
    async steerWorkspace(request) {
      const response = decodeAgentSteerResponse(await invoke("agent_steer_workspace_turn", { request }));
      if (response.conversationId !== request.conversationId.toLowerCase() || response.turnId !== request.turnId.toLowerCase() || response.inputId !== request.inputId.toLowerCase()) throw new AgentSubmissionDecodeError();
      return response;
    },
  };
}
