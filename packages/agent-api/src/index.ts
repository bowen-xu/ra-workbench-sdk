export {FrameDecoder, MAX_FRAME_BYTES, McpError} from './mcp.js';
export type {McpErrorCode} from './mcp.js';
export {isRecoveryFileName, validatePath, WorkspaceError} from './workspace.js';
export type {WorkspaceErrorCode} from './workspace.js';
export {Template, TemplateError, TemplateParseError, TemplateRenderError, render} from './prompt-template.js';
export type {TemplateParseErrorCode, TemplateRenderErrorCode} from './prompt-template.js';
export {SkillError, validateSkillIdentity} from './skills.js';
export type {SkillIdentity, SkillErrorCode} from './skills.js';
export {SubmissionError, retrievalContext} from './submission.js';
export type {ContextSourceKind, ContextText, SubmissionErrorCode} from './submission.js';

export {validateUserInput, userInputWire} from './user-input.js';
export type {UserInput,TextElement,MentionTarget} from './user-input.js';
export {evidenceImageValid,evidenceImageValidatesBytes,validTarget} from './user-input/evidence.js';
export type {EvidenceImage} from './user-input/evidence.js';
export * as textPatch from './text-patch/index.js';
