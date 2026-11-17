/** Shared immutable submission contract from SDK 864a8e5 submission.rs. */
export type ContextSourceKind = 'manuscript' | 'paper' | 'note' | 'retrieval' | 'userResource';
export interface ContextText {
  readonly sourceId: string;
  readonly kind: ContextSourceKind;
  readonly resourceId: string;
  readonly revision: string;
  readonly anchor: string | null;
  readonly text: string;
}
const MESSAGES = {
  InvalidInput: 'invalid submission input',
  Conflict: 'submission identity reused with different input',
  NotFound: 'conversation or submission not found',
  Unavailable: 'submission storage unavailable',
  Corrupt: 'submission is corrupt or unsupported',
} as const;
export type SubmissionErrorCode = keyof typeof MESSAGES;
export class SubmissionError extends Error {
  constructor(readonly code: SubmissionErrorCode) {super(MESSAGES[code]); this.name = 'SubmissionError';}
}

/** Host validates scope/query/expiry/authorization before freezing this fragment. */
export function retrievalContext(traceId: string, resourceId: string, revision: string,
  query: string, text: string, anchor: string | null): ContextText {
  const empty = (value: string) => !/[^\p{White_Space}]/u.test(value);
  const controls = /[\u0000-\u001f\u007f-\u009f]/u;
  if (empty(traceId) || new TextEncoder().encode(traceId).length > 160 || controls.test(traceId)
    || empty(resourceId) || empty(revision) || empty(query)
    || new TextEncoder().encode(query).length > 16_384 || controls.test(query)) {
    throw new SubmissionError('InvalidInput');
  }
  return {sourceId: `retrieval:${traceId}`, kind: 'retrieval', resourceId, revision, anchor, text};
}
