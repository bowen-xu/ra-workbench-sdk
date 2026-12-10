import type * as Agent from "@research-assistant/data/agent";

/** Core-selected transports retain their existing admission and recovery owners. */
export declare const agentCatalogGateway: Agent.AgentCatalogGateway;
export declare const agentCompactionGateway: ReturnType<typeof Agent.createAgentCompactionGateway>;
export declare const agentCreationGateway: ReturnType<typeof Agent.createAgentCreationGateway>;
export declare const agentInputQueueGateway: ReturnType<typeof Agent.createAgentInputQueueGateway>;
export declare const agentInputQueuePreviewGateway: ReturnType<typeof Agent.createAgentInputQueuePreviewGateway>;
export declare const agentMetadataGateway: ReturnType<typeof Agent.createAgentMetadataGateway>;
export declare const agentSessionGateway: Agent.AgentSessionGateway;
export declare const agentSteeringGateway: ReturnType<typeof Agent.createAgentSteeringGateway>;
export declare const agentSubmissionGateway: ReturnType<typeof Agent.createAgentSubmissionGateway>;
export declare const agentSubtaskGateway: Agent.AgentSubtaskGateway;
export declare const agentTurnGateway: Agent.AgentTurnGateway;

/** Generic plugin-neutral Agent & platform transport bridges for plugin-owned gateways. */
export declare const invokeAgentCommand: Agent.AgentMetadataInvoke;
export declare function createRuntimeAgentGateway<T extends object>(name: string, production: T): T;
export declare function resolveRuntimeAgentGateway<T>(name: string, production: T): T;
export declare function invokePlatformCommand<T = unknown>(command: string, args?: Record<string, unknown>): Promise<T>;
export declare function listenPlatformEvent<T>(event: string, receive: (event: { readonly payload: T }) => void): Promise<() => void>;
