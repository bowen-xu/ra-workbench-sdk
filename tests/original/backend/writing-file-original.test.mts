/** Original writing_file.rs complete package-supplied policy test. */
import {expect, test} from 'vitest';
import {FileKindPolicyV1Serde, fileKindPolicyKind, fileKindPolicyIsTextPath} from '@research-assistant/workbench-backend-sdk/writing-file';
import {fromValue, toValue, object} from './fixture.mts';
test('lookup_is_driven_only_by_the_supplied_package_data', () => {
  const policy = fromValue(FileKindPolicyV1Serde, {formatVersion: 1n, kinds: {example: 'editable'}, textKinds: ['editable'], fallbackKind: 'unknown'}); expect(fileKindPolicyIsTextPath(policy, 'nested/File.EXAMPLE')).toBe(true);
  for (const path of ['main.tex', 'refs.bib', 'file.example/child', '.example', 'file.example.']) {expect(fileKindPolicyKind(policy, path), path).toBe('unknown'); expect(fileKindPolicyIsTextPath(policy, path), path).toBe(false);}
  const value = object(toValue(FileKindPolicyV1Serde, policy)); expect(fromValue(FileKindPolicyV1Serde, value)).toEqual(policy); value.extra = true; expect(() => fromValue(FileKindPolicyV1Serde, value)).toThrow();
});
