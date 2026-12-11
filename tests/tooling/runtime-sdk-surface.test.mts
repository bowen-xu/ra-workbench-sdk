import assert from 'node:assert/strict';
import {mkdir, mkdtemp, rm, stat, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {createPluginArchive} from '../../tooling/plugin-archive.mts';
import {
  assertPluginRuntimeSdkSurface,
  extractRuntimeSdkImports,
  loadRuntimeSdkSurface,
  type RuntimeSdkSurface,
} from '../../tooling/runtime-sdk-surface.mts';

test('checked-in runtime-sdk-surface.json is valid and unique', async () => {
  const surface = await loadRuntimeSdkSurface();
  assert.equal(surface.formatVersion, 1);
  assert.ok(surface.facades.length >= 60);
  const coreAgent = surface.facades.find(facade => facade.name === 'core-agent');
  assert.ok(coreAgent?.exports.includes('AgentSubmissionDecodeError'));
  const structured = surface.facades.find(facade => facade.name === 'core-structured-resources');
  assert.ok(structured?.exports.includes('decodeStructuredResource'));
});

test('extractRuntimeSdkImports parses named, aliased, default, mixed, and re-export clauses', () => {
  const sample = `
    // import { IgnoredComment } from "/sdk/v1/core-agent.js";
    /* import { IgnoredBlock } from "/sdk/v1/core-agent.js"; */
    import React, { useState as u, useEffect } from "/sdk/v1/react.js";
    import WorkerUrl from "/sdk/v1/pdfjs-worker.js";
    import { AgentSubmissionDecodeError as E } from "/sdk/v1/core-agent.js";
    import{PromptTemplate as P}from"/sdk/v1/core-agent.js";
    import * as ns from "/sdk/v1/core-notes.js";
    export { formatSourceLink as fmt } from "/sdk/v1/core-source.js";
    const text = 'import { NotAnImport } from "/sdk/v1/core-agent.js"';
  `;
  const imports = extractRuntimeSdkImports(sample);
  assert.deepEqual(imports.map(item => [item.facade, item.symbols]), [
    ['react', ['default', 'useState', 'useEffect']],
    ['pdfjs-worker', ['default']],
    ['core-agent', ['AgentSubmissionDecodeError']],
    ['core-agent', ['PromptTemplate']],
    ['core-notes', []],
    ['core-source', ['formatSourceLink']],
  ]);
});

test('assertPluginRuntimeSdkSurface passes valid imports, skips backend/native, and rejects missing exports', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'ra-sdk-surface-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const surface: RuntimeSdkSurface = {
    formatVersion: 1,
    facades: [
      {name: 'core-agent', source: '@research-assistant/core/agent', exports: ['PromptTemplate']},
      {name: 'react', source: 'react', exports: ['default', 'useState']},
    ],
  };
  await mkdir(path.join(directory, 'backend'), {recursive: true});
  await writeFile(path.join(directory, 'entry.js'),
    'import React, { useState as s } from "/sdk/v1/react.js";\nimport { PromptTemplate } from "/sdk/v1/core-agent.js";\nconsole.log(React, s, PromptTemplate);\n');
  await writeFile(path.join(directory, 'backend/main.mjs'),
    'import { UndeclaredBackendOnly } from "/sdk/v1/core-agent.js";\nconsole.log(UndeclaredBackendOnly);\n');

  await assertPluginRuntimeSdkSurface(directory, surface);

  await writeFile(path.join(directory, 'chunk.js'),
    'import { AgentSubmissionDecodeError } from "/sdk/v1/core-agent.js";\nimport { Missing } from "/sdk/v1/unknown-facade.js";\nconsole.log(AgentSubmissionDecodeError, Missing);\n');
  await assert.rejects(
    assertPluginRuntimeSdkSurface(directory, surface),
    error => {
      assert.ok(error instanceof Error);
      assert.match(error.message, /plugin_runtime_sdk_exports_missing/u);
      assert.match(error.message, /chunk\.js: \/sdk\/v1\/core-agent\.js -> AgentSubmissionDecodeError/u);
      assert.match(error.message, /chunk\.js: \/sdk\/v1\/unknown-facade\.js \(facade not declared/u);
      return true;
    },
  );
});

test('createPluginArchive refuses to write a .rax archive when frontend imports undeclared /sdk/v1 exports', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'ra-sdk-archive-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const pkg = path.join(directory, 'pkg');
  const destination = path.join(directory, 'out.rax');
  await mkdir(pkg, {recursive: true});
  await writeFile(path.join(pkg, 'manifest.json'), JSON.stringify({id: 'sample', version: '0.1.0'}));
  await writeFile(path.join(pkg, 'entry.js'), 'import { DefinitelyNotInSurface } from "/sdk/v1/core-agent.js";\nconsole.log(DefinitelyNotInSurface);\n');

  await assert.rejects(
    createPluginArchive(pkg, destination),
    /plugin_runtime_sdk_exports_missing[\s\S]*entry\.js: \/sdk\/v1\/core-agent\.js -> DefinitelyNotInSurface/u,
  );
  await assert.rejects(stat(destination));
});
