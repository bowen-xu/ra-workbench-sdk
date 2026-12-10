import {
  AgentSubmissionDecodeError,
  decodeAgentWritingSteerResponse,
  type AgentWritingSteerRequest,
  type AgentWritingSteerResponse,
} from "@research-assistant/core/agent";
import type { AgentMetadataInvoke } from "./index.js";

export interface AgentSteeringGateway {
  steerWriting(request: AgentWritingSteerRequest): Promise<AgentWritingSteerResponse>;
}
export function createAgentSteeringGateway(invoke: AgentMetadataInvoke): AgentSteeringGateway {
  return {
    async steerWriting(request) {
      const response = decodeAgentWritingSteerResponse(await invoke("agent_steer_workspace_turn", { request }));
      if (response.conversationId !== request.conversationId.toLowerCase() || response.turnId !== request.turnId.toLowerCase() || response.inputId !== request.inputId.toLowerCase()) throw new AgentSubmissionDecodeError();
      return response;
    },
  };
}
