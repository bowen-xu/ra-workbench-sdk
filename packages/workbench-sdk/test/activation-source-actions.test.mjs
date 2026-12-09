import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {test} from 'node:test';

const root = fileURLToPath(new URL('../../../', import.meta.url));

test('packed workbench-sdk exports role-based PluginSourceActionsContribution on PluginViewContribution', async () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'ra-source-actions-'));
  try {
    const installed = path.join(temporary, 'workbench-sdk');
    fs.mkdirSync(installed, {recursive: true});
    const unpack = spawnSync('tar', ['-xzf', path.join(root, '.tmp/artifacts/workbench-sdk-0.1.0.tgz'), '--strip-components=1', '-C', installed]);
    assert.equal(unpack.status, 0, unpack.stderr?.toString());

    const dts = fs.readFileSync(path.join(installed, 'lib/activation.d.ts'), 'utf8');
    assert.match(dts, /export interface PluginSourceActionsProps\b/u);
    assert.match(dts, /export interface PluginSourceTemplateProps\b/u);
    assert.match(dts, /export interface PluginSourceActionsContribution\b/u);
    assert.match(dts, /readonly sourceActions\?: PluginSourceActionsContribution;/u);
    assert.match(dts, /export type PluginEditorRuntimeBinding = PluginSessionOwnerBinding;/u);
    assert.match(dts, /export type PluginEditorRuntimeProps = PluginSessionOwnerProps;/u);
    assert.match(dts, /export interface PluginEditorContribution\b/u);
    assert.match(dts, /readonly editor\?: PluginEditorContribution;/u);

    const mod = await import(pathToFileURL(path.join(installed, 'lib/activation.js')).href);
    const Runtime = () => null;
    const Session = () => null;
    assert.doesNotThrow(() => mod.validatePluginSessionContributions([
      {id: 'library', sourceRole: 'reader', sourceActions: {openDetail: () => undefined}},
      {id: 'editor', sourceRole: 'editor', editor: {Runtime, Session}, sessionOwner: {Runtime}},
    ], []));
    assert.throws(() => mod.validatePluginSessionContributions([
      {id: 'mismatch', editor: {Runtime, Session}, sessionOwner: {Runtime: () => null}},
    ], []), /plugin_session_owner_invalid/u);
  } finally {
    fs.rmSync(temporary, {recursive: true, force: true});
  }
});
