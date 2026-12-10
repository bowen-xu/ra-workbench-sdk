import type { LlmReasoningEffort } from "./llmReasoning.js";

export const AI_TASK_KINDS = ["provider_diagnostic"] as const;

export type AiTaskKind = string;
export type LlmUseCaseRouteId = string;

export const AI_RUN_STATUSES = [
  "draft", "queued", "resolving_scope", "retrieving", "extracting_evidence",
  "generating", "validating", "needs_review", "partial", "failed", "canceled",
] as const;

export type AiRunStatus = (typeof AI_RUN_STATUSES)[number];

export const AI_STAGE_KINDS = [
  "resolving_scope", "retrieving", "extracting_evidence", "generating", "validating",
] as const;

export type AiRunStageKind = (typeof AI_STAGE_KINDS)[number];
export type AiRunStageStatus = "queued" | "running" | "succeeded" | "failed" | "canceled" | "discarded";

export type AiAnchorStatus = "exact" | "page_level" | "stale" | "missing";

export interface AiEvidenceItem {
  readonly id: string;
  readonly citationKey: string;
  readonly ordinal: number;
  readonly anchorId: string;
  readonly paperId: string;
  readonly paperTitle: string;
  readonly attachmentId: string;
  readonly contentSha256: string;
  readonly pageIndex: number;
  readonly pageLabel?: string;
  readonly quoteExact: string;
  readonly quotePrefix: string;
  readonly quoteSuffix: string;
  readonly contextText: string;
  readonly relationKind: "direct_quote" | "context";
  readonly validationStatus: "valid" | "invalid";
  readonly currentAnchorStatus: AiAnchorStatus;
  readonly createdAt: string;
}

export interface AiCredentialSummary {
  readonly providerId: "deepseek" | "qwen" | "qwen-embedding";
  readonly configured: boolean;
  readonly maskedValue?: string;
}

export interface AiCredentialUpdate {
  readonly providerId: "deepseek" | "qwen";
  readonly apiKey: string;
}

export type LlmProviderId = "deepseek" | "qwen" | "openai";
export type LlmModelKind = "text" | "embedding" | "vision";
export type LlmRouteKind = "default" | "use_case";
export type LlmAuthMode = "api-key" | "chatgpt-login";
export type LlmProtocol = "openai-compatible" | "codex-cli";
export type { LlmReasoningEffort } from "./llmReasoning.js";
export type LlmContextWindowSource = "provider_runtime" | "provider_catalog" | "models_dev";

export interface LlmProviderConfigDraft {
  readonly providerId: LlmProviderId;
  readonly enabled: boolean;
  readonly baseUrl: string;
  readonly timeoutMs: number;
}

export interface LlmProviderConfig extends LlmProviderConfigDraft {
  readonly displayName: string;
  readonly authMode: LlmAuthMode;
  readonly protocol: LlmProtocol;
  readonly modelKinds: readonly LlmModelKind[];
  readonly defaultBaseUrls: readonly string[];
  readonly usesDefaultBaseUrl: boolean;
  readonly credentialConfigured: boolean;
  readonly credentialMask?: string;
}

export interface LlmModelSelection {
  readonly providerId: LlmProviderId;
  readonly modelId: string;
  readonly reasoningEffort?: LlmReasoningEffort;
  readonly serviceTier?: "fast" | "default";
}

export interface LlmModelDescriptor {
  readonly id: string;
  readonly displayName: string;
  readonly description: string;
  readonly isDefault: boolean;
  readonly defaultReasoningEffort?: LlmReasoningEffort;
  readonly supportedReasoningEfforts: readonly LlmReasoningEffort[];
  readonly supportsFastMode?: boolean;
  readonly contextWindowTokens?: number;
  readonly contextWindowSource?: LlmContextWindowSource;
}

export interface LlmModelRoute {
  readonly routeKind: LlmRouteKind;
  readonly routeId: string;
  readonly label: string;
  readonly modelKind: LlmModelKind;
  readonly selection?: LlmModelSelection;
}

export interface LlmModelRouteDraft {
  readonly routeKind: LlmRouteKind;
  readonly routeId: string;
  readonly selection?: LlmModelSelection;
}

export interface LlmConfiguration {
  readonly providers: readonly LlmProviderConfig[];
  readonly defaultModels: readonly LlmModelRoute[];
  readonly useCases: readonly LlmModelRoute[];
}

export interface LlmProviderModels {
  readonly providerId: LlmProviderId;
  readonly models: readonly LlmModelDescriptor[];
  readonly catalog?: { readonly source: "remote" | "cache" | "bundled"; readonly stale: boolean; readonly fetchedAt: number };
}

export interface ChatGptAccountStatus {
  readonly runtimeAvailable: boolean;
  readonly configured: boolean;
  readonly authType: string;
  readonly email?: string;
  readonly planType?: string;
}

export interface ChatGptLoginStart {
  readonly loginId: string;
  readonly authUrl: string;
}

export interface AiScopeItemDraft {
  readonly itemKind: string;
  readonly objectId: string;
  readonly parentObjectId?: string;
  readonly contentSha256?: string;
  readonly objectRevision?: number;
}

export interface AiTaskSpecDraft {
  readonly taskKind: AiTaskKind;
  readonly providerId: "" | "fixture-generation" | "deepseek" | "openai";
  readonly modelSelection?: LlmModelSelection;
  readonly userGoal: string;
  readonly pipelineVersion: string;
  readonly promptVersion: string;
  readonly outputSchemaVersion: number;
  readonly maxInputTokens: number;
  readonly maxOutputTokens: number;
  readonly timeoutMs: number;
  readonly scopeItems: readonly AiScopeItemDraft[];
  readonly overviewFields?: readonly string[];
  readonly overviewProfileSelectionRevision?: number;
  readonly paperTemplateRef?: unknown;
  readonly suggestionCandidateKind?: string;
  readonly matrixSynthesisContext?: unknown;
  readonly baseCandidateId?: string;
  readonly baseCandidateRevision?: number;
  readonly confirmedScopeHash?: string;
  readonly cloudConsentVersion?: string;
}

export interface AiOverviewRetryContext {
  readonly candidateId: string;
  readonly baseRevision: number;
  readonly targetFields: readonly string[];
}

export interface AiOverviewProfileContext {
  readonly [key: string]: unknown;
}

export interface AiMatrixSynthesisContext {
  readonly [key: string]: unknown;
}

export interface AiMatrixSynthesisContextDraft {
  readonly [key: string]: unknown;
}

export interface AiTaskPreview {
  readonly taskKind: AiTaskKind;
  readonly providerId: string;
  readonly modelId: string;
  readonly reasoningEffort?: LlmReasoningEffort;
  readonly isCloud: boolean;
  readonly scopeHash: string;
  readonly inputItemCount: number;
  readonly scopeItems: readonly AiScopeItem[];
  readonly requiresCloudConsent: boolean;
  readonly evidencePreview: readonly AiEvidencePreview[];
  readonly overviewProfile?: AiOverviewProfileContext;
  readonly suggestionCandidateKind?: string;
  readonly matrixSynthesisContext?: AiMatrixSynthesisContext;
  readonly sharedConversationId?: string;
  readonly sharedRequestId?: string;
}

export interface AiEvidencePreview {
  readonly citationKey: string;
  readonly anchorId: string;
  readonly paperTitle: string;
  readonly attachmentId: string;
  readonly contentSha256: string;
  readonly pageIndex: number;
  readonly pageLabel?: string;
  readonly quoteExact: string;
  readonly contextText: string;
  readonly relationKind: "direct_quote" | "context";
}

export interface AiScopeItem {
  readonly id: string;
  readonly ordinal: number;
  readonly itemKind: AiScopeItemDraft["itemKind"];
  readonly objectId: string;
  readonly parentObjectId?: string;
  readonly contentSha256?: string;
  readonly objectRevision?: number;
  readonly snapshotHash: string;
  readonly createdAt: string;
}

export interface AiTokenUsage {
  readonly inputTokens?: number;
  readonly outputTokens?: number;
  readonly cacheHitTokens?: number;
  readonly cacheMissTokens?: number;
}

export interface AiRunStage extends AiTokenUsage {
  readonly id: string;
  readonly runId: string;
  readonly stageKind: AiRunStageKind;
  readonly attempt: number;
  readonly status: AiRunStageStatus;
  readonly inputHash?: string;
  readonly outputHash?: string;
  readonly durationMs?: number;
  readonly errorCode?: string;
  readonly errorMessage?: string;
  readonly startedAt?: string;
  readonly finishedAt?: string;
  readonly createdAt: string;
}

export interface AiRun extends AiTokenUsage {
  readonly id: string;
  readonly taskKind: AiTaskKind;
  readonly status: AiRunStatus;
  readonly providerId: string;
  readonly modelId: string;
  readonly reasoningEffort?: LlmReasoningEffort;
  readonly pipelineVersion: string;
  readonly promptVersion: string;
  readonly outputSchemaVersion: number;
  readonly userGoal: string;
  readonly scopeHash: string;
  readonly inputItemCount: number;
  readonly maxInputTokens: number;
  readonly maxOutputTokens: number;
  readonly timeoutMs: number;
  readonly cloudConsentVersion?: string;
  readonly cloudConsentedAt?: string;
  readonly cancelRequested: boolean;
  readonly errorCode?: string;
  readonly errorMessage?: string;
  readonly createdAt: string;
  readonly startedAt?: string;
  readonly finishedAt?: string;
  readonly updatedAt: string;
  readonly scopeItems: readonly AiScopeItem[];
  readonly stages: readonly AiRunStage[];
  readonly overviewRetry?: AiOverviewRetryContext;
  readonly overviewProfile?: AiOverviewProfileContext;
  readonly suggestionCandidateKind?: string;
  readonly matrixSynthesisContext?: AiMatrixSynthesisContext;
  readonly sharedConversationId?: string;
  readonly sharedRequestId?: string;
  readonly sharedTurnId?: string;
  readonly sharedTurnOutcome?: "completed" | "failed" | "canceled" | "interrupted";
  readonly sharedCandidateId?: string;
  readonly sharedTerminalStatus?: string;
}

export interface AiRunProgressEvent {
  readonly runId: string;
  readonly sequence: number;
}
