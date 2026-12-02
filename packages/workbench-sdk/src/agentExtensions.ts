/**
 * Opaque Agent extension ports.
 *
 * Core owns admission, cancellation, budgets, persistence and the execution
 * loop. A plugin owns the meaning of the operation name and payload. Keeping
 * the payload opaque lets old records remain readable when the provider is
 * absent and prevents the host SDK from becoming a second domain model.
 */
export interface AgentExtensionRequest {
  readonly conversationId?: string;
  readonly turnId?: string;
  readonly operation: string;
  readonly payload: unknown;
  readonly signal?: AbortSignal;
}

export interface AgentExtensionResult {
  readonly operation: string;
  readonly payload: unknown;
}

export interface AgentContextExtension {
  readonly list: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
  readonly read: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
}

export interface AgentToolDescriptor {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly inputSchema: unknown;
}

export interface AgentToolExtension {
  readonly list: () => Promise<readonly AgentToolDescriptor[]>;
  readonly invoke: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
}

export interface AgentSubmissionExtension {
  readonly prepare: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
  readonly review: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
  readonly apply: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
  readonly undo: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
}

export interface AgentWorkspaceExtension {
  readonly list: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
  readonly read: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
}

export interface AgentAiExtension {
  readonly run: (request: AgentExtensionRequest) => Promise<AgentExtensionResult>;
}

/** Domain-owned Agent capabilities bound to one plugin view instance. */
export interface AgentDomainExtensionFacets {
  readonly context?: AgentContextExtension;
  readonly tools?: AgentToolExtension;
  readonly submissions?: AgentSubmissionExtension;
  readonly workspace?: AgentWorkspaceExtension;
  readonly ai?: AgentAiExtension;
}
