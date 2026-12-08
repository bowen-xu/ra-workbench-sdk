import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {encodeFrame, decodeBackendMessage, decodeHostMessage, serveBackend, FrameReader, MAX_PLUGIN_FILE_CHUNK_BYTES} from '../../workbench-backend-sdk/lib/plugin-backend.js';

const frame = value => encodeFrame(value, 2);
const host = value => decodeHostMessage(frame(value).subarray(0, -1), 2);
const backend = value => decodeBackendMessage(frame(value).subarray(0, -1), 2);
const id = 'file-id';
const start = [{type: 'hello', protocolVersion: 2, pluginId: 'sample', packageKey: 'package'},
  {type: 'fileOperation', id, operation: 'list', payload: {revision: 9007199254740993n}}];
const ready = sequence => ({type: 'fileReady', id, sequence});
const input = (sequence, bytesBase64, eof = false) => ({type: 'fileInput', id, sequence, bytesBase64, eof});
const ack = sequence => ({type: 'fileAck', id, sequence});
async function run(handler, replies) {
  const out = [];
  async function* incoming() {for (const message of [...start, ...replies, {type: 'shutdown'}]) yield frame(message);}
  await serveBackend({list: handler}, {input: incoming(), write: bytes => out.push(decodeBackendMessage(bytes.subarray(0, -1), 2))}, {protocolVersion: 2});
  return out;
}

test('file frames preserve exact payload, fixed arguments, sequence and bounded bytes', async () => {
  const bytes = new Uint8Array(MAX_PLUGIN_FILE_CHUNK_BYTES).fill(255), base64 = Buffer.from(bytes).toString('base64');
  const out = await run(async ({payload, fileResult, access}) => {
    assert.equal(access, 'read'); assert.equal(payload.revision, 9007199254740993n);
    await fileResult.open('declared', [{kind: 'integer', value: -4n}]);
    assert.deepEqual(await fileResult.read(), bytes); assert.equal(await fileResult.read(), null);
    await fileResult.write(bytes); return null;
  }, [ready(0), input(1, base64), input(2, '', true), ack(3)]);
  assert.deepEqual(out, [{type:'ready', protocolVersion:2},
    {type:'fileOpen', id, sequence:0, statement:'declared', arguments:[{kind:'integer',value:-4n}]},
    {type:'fileRead', id, sequence:1}, {type:'fileRead', id, sequence:2},
    {type:'fileWrite', id, sequence:3, bytesBase64:base64}, {type:'complete', id, result:null}]);
  assert.deepEqual(host(input(0, '', true)), input(0, '', true));
  assert.deepEqual(backend({type:'fileWrite', id, sequence:4, bytesBase64:'AA=='}), {type:'fileWrite', id, sequence:4, bytesBase64:'AA=='});
});

test('file frames refuse v1, malformed base64, empty data and oversized blocks', () => {
  for (const value of [{type:'fileRead', id, sequence:0}, input(0, '', true)])
    assert.throws(() => encodeFrame(value, 1), /file protocol version/);
  const unsafe = ['AB==', 'AA=', 'AA==\n', '@@@@', Buffer.alloc(MAX_PLUGIN_FILE_CHUNK_BYTES + 1).toString('base64')];
  for (const bytesBase64 of unsafe) {
    assert.throws(() => host(input(0, bytesBase64)), /file bytes/);
    assert.throws(() => backend({type:'fileWrite', id, sequence:0, bytesBase64}), /file bytes/);
  }
  assert.throws(() => host(input(0, '')), /file bytes/);
  assert.throws(() => host(input(0, 'AA==', true)), /file bytes/);
  assert.throws(() => backend({type:'fileWrite', id, sequence:0, bytesBase64:''}), /file bytes/);
  const newFrames = [
    {type:'fileOperation', id, operation:'list', payload:{}}, {type:'fileReady', id, sequence:0},
    input(0, '', true), {type:'fileAck', id, sequence:0},
    {type:'fileOpen', id, sequence:0, statement:'s', arguments:[]}, {type:'fileRead', id, sequence:0},
    {type:'fileWrite', id, sequence:0, bytesBase64:'AA=='},
  ];
  for (const value of newFrames) for (const decode of [decodeHostMessage, decodeBackendMessage])
    assert.throws(() => decode(frame(value).subarray(0, -1), 1), /plugin_backend_protocol_invalid/);
});

test('existing protocol v2 operation bytes do not change', () => {
  const operation = {type:'operation', id:'x', operation:'read', access:'read', payload:{n:2, text:'中文'}};
  assert.equal(new TextDecoder().decode(frame(operation)), '{"type":"operation","id":"x","operation":"read","access":"read","payload":{"n":2.0,"text":"中文"}}\n');
});

test('SDK rejects invalid phase order, multiple open and non-null completion', async () => {
  const bad = [
    async ({fileResult}) => {await fileResult.read(); return null;},
    async ({fileResult}) => {await fileResult.open('s'); await fileResult.write(Uint8Array.of(1)); return null;},
    async ({fileResult}) => {await fileResult.open('s'); await fileResult.open('s'); return null;},
    async ({fileResult}) => {await fileResult.open('s'); await fileResult.read(); await fileResult.read(); return null;},
    async ({fileResult}) => {await fileResult.open('s'); return null;},
    async ({fileResult}) => {await fileResult.open('s'); await fileResult.read(); return null;},
    async ({fileResult}) => {await fileResult.open('s'); await fileResult.read(); return {};},
    async ({fileResult}) => {await fileResult.open('s'); await fileResult.read(); await fileResult.write(new Uint8Array(MAX_PLUGIN_FILE_CHUNK_BYTES + 1)); return null;},
    async ({read}) => {await read('s'); return null;},
  ];
  for (const handler of bad) await assert.rejects(run(handler, [ready(0), input(1, '', true)]), /plugin_backend_protocol_invalid/);
});

test('one exchange is in flight and host replies must match type, id and sequence', async () => {
  await assert.rejects(run(async ({fileResult}) => {await Promise.all([fileResult.open('s'), fileResult.open('s')]); return null;}, [ready(0)]), /concurrent file request/);
  for (const reply of [{...ready(0), id:'other'}, ready(1), ack(0)])
    await assert.rejects(run(async ({fileResult}) => {await fileResult.open('s'); return null;}, [reply]), /file reply/);
});

test('declared host failures retain existing fail frames; ordinary operations have no file context', async () => {
  const out = await run(async ({fileResult}) => {await fileResult.open('s'); return null;},
    [{type:'error', id, sequence:0, error:{code:'declined',message:'no'}}]);
  assert.equal(out.at(-1).type, 'fail'); assert.equal(out.at(-1).error.code, 'declined');
  const old = {type:'operation', id:'old', operation:'old', access:'read', payload:{}};
  const messages=[];
  async function* incoming() {for (const value of [start[0], old, {type:'shutdown'}]) yield frame(value);}
  await serveBackend({old: async context => {assert.equal(context.fileResult, undefined); return null;}},
    {input:incoming(),write:bytes=>messages.push(decodeBackendMessage(bytes.subarray(0,-1),2))}, {protocolVersion:2});
  assert.deepEqual(messages, [{type:'ready',protocolVersion:2},{type:'complete',id:'old',result:null}]);
});

test('a real stdio backend exchanges bounded chunks with per-frame ACK', async t => {
  const producer = new URL('../../workbench-backend-sdk/lib/plugin-backend.js', import.meta.url).href;
  const program = `import {serveBackend} from ${JSON.stringify(producer)};
    await serveBackend({list: async ({fileResult}) => {
      await fileResult.open('declared', [{kind:'text',value:'input'}]);
      const chunks = []; for (;;) {const bytes = await fileResult.read(); if (bytes === null) break; chunks.push(bytes);}
      for (const bytes of chunks) await fileResult.write(bytes);
      return null;
    }}, {input:process.stdin,write:bytes=>process.stdout.write(bytes)}, {protocolVersion:2});`;
  const child = spawn(process.execPath, ['--input-type=module', '-e', program], {stdio:['pipe','pipe','pipe']});
  const closed = once(child, 'close');
  t.after(() => {if (child.exitCode === null) child.kill();});
  let stderr = ''; child.stderr.setEncoding('utf8'); child.stderr.on('data', text => {stderr += text;});
  const reader = new FrameReader(), seen = [], blocks = [Buffer.alloc(65536, 0x41), Buffer.from('终')];
  child.stdin.write(frame(start[0]));
  for await (const chunk of child.stdout) for (const bytes of reader.push(chunk)) {
    const message = decodeBackendMessage(bytes, 2); seen.push(message.type);
    if (message.type === 'ready') child.stdin.write(frame(start[1]));
    else if (message.type === 'fileOpen') child.stdin.write(frame(ready(message.sequence)));
    else if (message.type === 'fileRead') {
      const block = blocks.shift(); child.stdin.write(frame(block ? input(message.sequence, block.toString('base64')) : input(message.sequence, '', true)));
    } else if (message.type === 'fileWrite') child.stdin.write(frame(ack(message.sequence)));
    else if (message.type === 'complete') {assert.equal(message.result, null); child.stdin.end(frame({type:'shutdown'}));}
    else assert.fail(`unexpected backend frame ${message.type}`);
  }
  const [code] = await closed; assert.equal(code, 0, stderr);
  assert.deepEqual(seen, ['ready','fileOpen','fileRead','fileRead','fileRead','fileWrite','fileWrite','complete']);
});
