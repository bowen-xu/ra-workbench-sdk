import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import {compilerExecutable} from '../../../scripts/typescript-compiler.mts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

test('the public SDK declares one generic transport and no domain gateway', () => {
  const workbench = read('packages/workbench-sdk/package.json').exports, data = read('packages/data/package.json').exports;
  assert.ok(workbench['./transport']); assert.ok(workbench['./host-ports']);
  assert.equal(workbench['./literature-runtime'], undefined);
  for (const domain of ['./literature', './nal', './collections']) assert.equal(data[domain], undefined);
  const source = fs.readFileSync(path.join(root, 'packages/workbench-sdk/src/transport.ts'), 'utf8')
    + fs.readFileSync(path.join(root, 'packages/workbench-sdk/src/hostPorts.ts'), 'utf8')
    + fs.readFileSync(path.join(root, 'packages/workbench-sdk/src/activation.ts'), 'utf8');
  assert.doesNotMatch(source, /source_fixture|project_fixture|notes_fixture|map_fixture|RuntimeLiteraturePort/u);
  const capabilities = fs.readFileSync(path.join(root, "packages/workbench-sdk/src/domainCapabilities.ts"), "utf8");
  assert.doesNotMatch(capabilities, /LiteratureInteroperability|getOptionalLiteratureGateway|@research-assistant\/core\/literature/u);
});

test('packed transport declarations keep the package identity and execution owner with the host', async () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'ra-transport-types-'));
  try {
    for (const name of ['core', 'writing', 'data', 'workbench-sdk']) {
      const installed = path.join(temporary, 'node_modules/@research-assistant', name);
      fs.mkdirSync(installed, {recursive: true});
      const result = spawnSync('tar', ['-xzf', path.join(root, '.tmp/artifacts', name + '-0.1.0.tgz'), '--strip-components=1', '-C', installed]);
      assert.equal(result.status, 0, result.stderr?.toString());
    }
    fs.writeFileSync(path.join(temporary, 'package.json'), JSON.stringify({private: true, type: 'module'}));
    fs.writeFileSync(path.join(temporary, 'consumer.ts'), `
      import type {PluginTransport, PluginTransportErrorCode} from '@research-assistant/workbench-sdk/transport';
      import type {PluginBackgroundWorkTicket} from '@research-assistant/workbench-sdk';
      import {resolveHostPort} from '@research-assistant/workbench-sdk/host-ports';
      import {getOptionalCapability} from '@research-assistant/workbench-sdk/domain-capabilities';
      import {readConversationBindings, readConversationBindingResolutions, readConversationSessionReadiness} from '@research-assistant/workbench-sdk/agent-conversations';
      import type {ConversationBindingWithProvider, ConversationBindingResolution, ConversationSessionReadiness} from '@research-assistant/workbench-sdk/agent-conversations';
      // @ts-expect-error Domain-specific gateway lookup is owned by plugins.
      import {getOptionalLiteratureGateway} from '@research-assistant/workbench-sdk/domain-capabilities';
      declare const transport: PluginTransport;
      const controller = new AbortController();
      const rows: Promise<readonly string[]> = transport.request<readonly string[]>({
        capability: 'example.read', operation: 'list_examples', payload: {query: 'a'}, signal: controller.signal});
      // @ts-expect-error A capability is always named.
      void transport.request({operation: 'list_examples'});
      // @ts-expect-error A payload is an object, so the host can add the package identity.
      void transport.request({capability: 'example.read', operation: 'list_examples', payload: 'a'});
      const settlement = transport.prepareSettlement({capability: 'example.read', operation: 'reject_example'});
      const settled: Promise<void> = settlement.settle<void>({id: 'a'}); settlement.release();
      // A settlement reserved for a declared write carries that request id; a read needs none.
      const writeSettlement = transport.prepareSettlement({capability: 'example.read', operation: 'reject_example', requestId: 'reject-1'});
      writeSettlement.release();
      // @ts-expect-error A request id is a string.
      void transport.prepareSettlement({capability: 'example.read', operation: 'reject_example', requestId: 1});
      // Existing hosts remain structurally compatible with both methods absent.
      declare const oldTransport: Omit<PluginTransport, 'startBackground' | 'waitBackground'>;
      const compatible: PluginTransport = oldTransport;
      if (transport.startBackground && transport.waitBackground) {
        const ticket: Promise<PluginBackgroundWorkTicket> = transport.startBackground({
          capability: 'example.lookup', name: 'lookup', requestId: 'user-1', input: {query: 'a'}, signal: controller.signal});
        const done: Promise<{value: string}> = transport.waitBackground<{value: string}>({
          capability: 'example.lookup', name: 'lookup', workId: 'attempt-1', signal: controller.signal});
        // @ts-expect-error Admission requires the user request identity.
        void transport.startBackground({capability: 'example.lookup', name: 'lookup', input: {}});
        // @ts-expect-error The input is an object, as in ordinary transport requests.
        void transport.startBackground({capability: 'example.lookup', name: 'lookup', requestId: 'user-1', input: 'a'});
        // @ts-expect-error Package identities are always supplied by the host.
        void transport.startBackground({capability: 'example.lookup', name: 'lookup', requestId: 'user-1', input: {}, packageKey: 'caller'});
        // @ts-expect-error A work ticket has an opaque string identity.
        void transport.waitBackground({capability: 'example.lookup', name: 'lookup', workId: 1});
        void ticket; void done;
      }
      // @ts-expect-error Plugins receive neither an invoke function nor a connection.
      void transport.invoke;
      const code: PluginTransportErrorCode = 'plugin_operation_unavailable';
      const port: {read(): string} = resolveHostPort('example.port', {read: () => 'browser'});
      const provider = getOptionalCapability<{read(): Promise<string>}>('example.read', 1);
      const oldBindings: Promise<readonly ConversationBindingWithProvider[]> = readConversationBindings('conversation');
      const oldResolutions: Promise<readonly ConversationBindingResolution[]> = readConversationBindingResolutions('conversation');
      const readiness: Promise<readonly ConversationSessionReadiness[]> = readConversationSessionReadiness('conversation');
      for (const row of await readiness) {
        if (row.resolution === 'provider') {
          const packageKey: string = row.provider.packageKey;
          const state: 'ready' | 'notPrepared' | 'refused' | 'identityMismatch' = row.data;
          void packageKey; void state;
        } else {
          const provider: null = row.provider;
          const data: null = row.data;
          void provider; void data;
        }
      }
      // @ts-expect-error A provider needs both its package identity and data state.
      const missingProvider: ConversationSessionReadiness = {kind: 'example', resourceId: 'id', resolution: 'provider', provider: null, data: null};
      // @ts-expect-error Unknown is not evidence of a selected or ready provider.
      const guessedProvider: ConversationSessionReadiness = {kind: 'example', resourceId: 'id', resolution: 'unknown', provider: {pluginId: 'p', packageKey: 'key'}, data: 'ready'};
      // @ts-expect-error The conversation identity is a string.
      void readConversationSessionReadiness(1);
      void oldBindings; void oldResolutions; void missingProvider; void guessedProvider;
      void provider; void getOptionalLiteratureGateway;
      void rows; void settled; void code; void port; void compatible;
    `);
    const compiled = spawnSync(compilerExecutable(), ['--noEmit', '--strict', '--exactOptionalPropertyTypes', '--skipLibCheck', '--target', 'ES2022', '--lib', 'ES2022,DOM',
      '--module', 'NodeNext', '--moduleResolution', 'NodeNext', path.join(temporary, 'consumer.ts')], {cwd: temporary, encoding: 'utf8'});
    assert.equal(compiled.status, 0, compiled.stdout + compiled.stderr);
    const {resolveHostPort} = await import(path.join(temporary, 'node_modules/@research-assistant/workbench-sdk/lib/hostPorts.js'));
    const fallback = {};
    assert.equal(resolveHostPort('example.port', fallback), fallback);
  } finally {fs.rmSync(temporary, {recursive: true, force: true});}
});
