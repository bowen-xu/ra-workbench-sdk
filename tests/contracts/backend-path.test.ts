import {readFileSync} from 'node:fs';
import {expect, test} from 'vitest';
import {isRecoveryFileName, validatePath, WorkspaceError} from '@research-assistant/agent-api/workspace';
import {InvalidRelativePath, isNoteInput, validateRelativePath, writingNoteAssetPath} from '@research-assistant/workbench-backend-sdk/resource-path';

interface Golden {
  paths: {path: string; relative: boolean; workspace: boolean; noteInput: boolean}[];
  assetIds: {id: string; path: string | null}[];
}
const golden = JSON.parse(readFileSync(new URL('./backend-fixtures/path-golden.json', import.meta.url), 'utf8')) as Golden;

test.each(golden.paths)('original Rust path policies: $path', (entry) => {
  if (entry.relative) expect(validateRelativePath(entry.path)).toBe(entry.path);
  else expect(() => validateRelativePath(entry.path)).toThrow(InvalidRelativePath);
  if (entry.workspace) expect(validatePath(entry.path)).toBeUndefined();
  else expect(() => validatePath(entry.path)).toThrow(WorkspaceError);
  expect(isNoteInput(entry.path)).toBe(entry.noteInput);
});

test.each(golden.assetIds)('original UUID spelling: $id', (entry) => {
  if (entry.path === null) expect(() => writingNoteAssetPath(entry.id)).toThrow(InvalidRelativePath);
  else expect(writingNoteAssetPath(entry.id)).toBe(entry.path);
});

test('original UTF-8 budgets and portable depth remain distinct', () => {
  expect(validateRelativePath('é'.repeat(512))).toBe('é'.repeat(512));
  expect(() => validateRelativePath(`${'é'.repeat(512)}a`)).toThrow(InvalidRelativePath);
  expect(validatePath('a/'.repeat(63) + 'a')).toBeUndefined();
  expect(() => validatePath('a/'.repeat(64) + 'a')).toThrow(WorkspaceError);
  expect(validateRelativePath('a/'.repeat(64) + 'a')).toBeTruthy();
  expect(isRecoveryFileName('.AGENT-CREATE-stage.tmp')).toBe(true);
  expect(isRecoveryFileName('.agent-notes.tex')).toBe(false);
  expect(() => validateRelativePath('\ud800')).toThrow(InvalidRelativePath);
});
