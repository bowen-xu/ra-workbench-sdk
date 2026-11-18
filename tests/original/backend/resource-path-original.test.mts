/** Both original resource_path/tests.rs complete cases. */
import {expect, test} from 'vitest';
import {validateRelativePath, InvalidRelativePath, isRecoveryFileName} from '@research-assistant/workbench-backend-sdk/resource-path';
test('retains_original_component_normalization_and_character_policy', () => {
  for (const path of ['main.tex', '目录/稿件.tex', 'a//b.tex', 'a/./b.tex', '.git/config', 'a\tb.tex', 'com10.tex']) expect(validateRelativePath(path)).toBe(path);
  for (const path of ['', '.', './main.tex', '../main.tex', 'a/../b', '/main.tex', 'a/', 'a\\b', 'a\0b', 'a/CON.tex', 'Lpt9.log', 'a. ', 'a.']) expect(() => validateRelativePath(path), JSON.stringify(path)).toThrow(InvalidRelativePath);
});
test('byte_limit_and_recovery_name_policy_are_unchanged', () => {
  expect(() => validateRelativePath('é'.repeat(512))).not.toThrow(); expect(() => validateRelativePath('é'.repeat(512) + 'a')).toThrow(InvalidRelativePath);
  for (const name of ['.agent-before-original.bak', '.AGENT-CREATE-stage.tmp']) {expect(isRecoveryFileName(name)).toBe(true); expect(() => validateRelativePath(name)).toThrow(InvalidRelativePath); expect(() => validateRelativePath(`a/${name}`)).toThrow(InvalidRelativePath);} expect(() => validateRelativePath('main.tex.bak')).not.toThrow();
});
