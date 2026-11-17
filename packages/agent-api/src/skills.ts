/**
 * Original SDK 864a8e5 skill provenance validation, adapted upstream from Codex
 * skills/src/model.rs and ext/skills/src/render.rs at e363b08c9175ac1cbe5893615dd2cb9ddf95043b.
 * Copyright 2025 OpenAI, Apache-2.0; see ../third-party/codex/{LICENSE,NOTICE}.
 */
export interface SkillIdentity {
  readonly environment_id: string;
  readonly source_id: string;
  readonly revision: string;
}
const MESSAGES = {
  Invalid: 'invalid skill metadata or provenance',
  Budget: 'skill context budget is invalid',
  Stale: 'skill version changed after discovery',
  ExplicitRequired: 'skill requires explicit invocation',
} as const;
export type SkillErrorCode = keyof typeof MESSAGES;
export class SkillError extends Error {
  constructor(readonly code: SkillErrorCode) {super(MESSAGES[code]); this.name = 'SkillError';}
}

export function validateSkillIdentity(identity: SkillIdentity): void {
  for (const value of [identity.environment_id, identity.source_id, identity.revision]) {
    if (!/[^\p{White_Space}]/u.test(value) || new TextEncoder().encode(value).length > 1024
      || /[\u0000-\u001f\u007f-\u009f\ud800-\udfff]/u.test(value)) throw new SkillError('Invalid');
  }
}
