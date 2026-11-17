/**
 * Portable path contract from SDK 864a8e5 agent-api/src/workspace.rs.
 * Original workspace comparison was adapted from OpenAI Codex
 * git-utils/src/baseline.rs::diff_entries at
 * e363b08c9175ac1cbe5893615dd2cb9ddf95043b (Copyright 2025 OpenAI,
 * Apache-2.0; see ../third-party/codex/{LICENSE,NOTICE}). No filesystem access.
 */
const MESSAGES = {
  Invalid: 'invalid workspace manifest',
  Budget: 'workspace exceeds its budget',
  Conflict: 'workspace source has changed',
} as const;

export type WorkspaceErrorCode = keyof typeof MESSAGES;

export class WorkspaceError extends Error {
  readonly code: WorkspaceErrorCode;

  constructor(code: WorkspaceErrorCode) {
    super(MESSAGES[code]);
    this.name = 'WorkspaceError';
    this.code = code;
  }
}

/** Reserved recovery names are excluded at every path level. */
export function isRecoveryFileName(name: string): boolean {
  const lower = asciiLowercase(name);
  return lower.startsWith('.agent-before-') || lower.startsWith('.agent-create-');
}

/**
 * Validate the original portable Agent path grammar. Adapters must separately
 * enforce opened-directory ownership, reject links/special files and detect
 * filesystem aliases. This function does not normalize or access a path.
 */
export function validatePath(path: string): void {
  if (path.length === 0 || !isUnicodeString(path) || new TextEncoder().encode(path).length > 1024
    || /[\u0000-\u001f\u007f-\u009f\\:*?"<>|]/u.test(path)) {
    throw new WorkspaceError('Invalid');
  }
  const parts = path.split('/');
  if (parts.length > 64) throw new WorkspaceError('Invalid');
  for (const part of parts) {
    const lower = asciiLowercase(part);
    const stem = lower.split('.')[0] ?? lower;
    if (part === '' || part === '.' || part === '..' || /[ .]$/u.test(part)
      || ['.git', '.agents', '.codex'].includes(lower)
      || isRecoveryFileName(part) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u.test(stem)) {
      throw new WorkspaceError('Invalid');
    }
  }
}

function asciiLowercase(value: string): string {
  return value.replace(/[A-Z]/gu, (character) => character.toLowerCase());
}

function isUnicodeString(value: string): boolean {
  return !/[\ud800-\udfff]/u.test(value);
}
