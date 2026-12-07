import {decodeJsonValue, encodeJsonValue, type JsonValue as ExactJsonValue} from './json-wire.js';
export type {JsonValue as ExactJsonValue} from './json-wire.js';

/** The plugin backend protocol, version 1. Core starts the package's backend
 * process and exchanges newline-delimited JSON frames on its standard input and
 * output. Core owns the database connection, the transaction and the
 * authorization; the backend asks Core to run its declared statements.
 *
 * Database integers travel as decimal strings and are bigint here. Version 1
 * payloads are plain JSON; version 2 uses the shared exact JSON value codec.
 * A plugin must bundle this module and its dependencies into its backend. */
/** The same shapes as `./data`, declared here so the module stands alone. */
export type DataValue = {readonly kind: 'null'; readonly value: null}
  | {readonly kind: 'integer'; readonly value: bigint}
  | {readonly kind: 'real'; readonly value: number}
  | {readonly kind: 'text'; readonly value: string}
  | {readonly kind: 'blob'; readonly value: readonly number[]};
export type DataResult = {readonly kind: 'rows'; readonly value: {readonly rows: readonly (readonly DataValue[])[]}}
  | {readonly kind: 'affected'; readonly value: bigint};

/** Plain JSON. Core converts exact integers to numbers before sending. */
export type JsonValue = null | boolean | string | number | readonly JsonValue[] | {readonly [key: string]: JsonValue};
const isJsonObject = (value: unknown): value is {readonly [key: string]: ExactJsonValue} =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export const PLUGIN_BACKEND_PROTOCOL = 1;
export type PluginBackendProtocolVersion = 1 | 2;
/** Larger frames end the connection. */
export const MAX_PLUGIN_BACKEND_FRAME_BYTES = 16 * 1024 * 1024;

export interface BackendError<T extends ExactJsonValue = JsonValue> {readonly code: string; readonly message: string; readonly details?: T}
/** Messages from Core to the backend. */
export type HostMessage<T extends ExactJsonValue = JsonValue> =
  | {readonly type: 'hello'; readonly protocolVersion: number; readonly pluginId: string; readonly packageKey: string}
  | {readonly type: 'operation'; readonly id: string; readonly operation: string; readonly access: 'read' | 'write'; readonly payload: T}
  | {readonly type: 'result'; readonly id: string; readonly sequence: number; readonly result: DataResult}
  | {readonly type: 'participantResult'; readonly id: string; readonly sequence: number; readonly result: T}
  | {readonly type: 'error'; readonly id: string; readonly sequence: number; readonly error: BackendError<T>}
  | {readonly type: 'shutdown'};
/** Messages from the backend to Core. */
export type BackendMessage<T extends ExactJsonValue = JsonValue> =
  | {readonly type: 'ready'; readonly protocolVersion: number}
  | {readonly type: 'execute'; readonly id: string; readonly sequence: number; readonly statement: string; readonly arguments: readonly DataValue[]}
  | {readonly type: 'notifyDelete'; readonly id: string; readonly sequence: number; readonly entity: string; readonly recordId: string}
  | {readonly type: 'participant'; readonly id: string; readonly sequence: number; readonly participant: string; readonly action: string; readonly payload: T}
  | {readonly type: 'complete'; readonly id: string; readonly result: T}
  | {readonly type: 'fail'; readonly id: string; readonly error: BackendError<T>};

export class PluginBackendProtocolError extends Error {
  constructor(message: string) {super(message); this.name = 'PluginBackendProtocolError';}
}
const invalid = (what: string): never => {throw new PluginBackendProtocolError(`plugin_backend_protocol_invalid: ${what}`);};

const INTEGER = /^-?(?:0|[1-9][0-9]{0,18})$/u;
function integer(value: ExactJsonValue | undefined): bigint {
  if (typeof value !== 'string' || !INTEGER.test(value)) return invalid('integer');
  const result = BigInt(value);
  return result >= -(2n ** 63n) && result < 2n ** 63n ? result : invalid('integer');
}
function dataValueJson(value: DataValue): ExactJsonValue {
  switch (value.kind) {
    case 'integer': return {kind: 'integer', value: value.value.toString()};
    case 'blob': return {kind: 'blob', value: [...value.value]};
    default: return {kind: value.kind, value: value.value};
  }
}
function dataValue(value: ExactJsonValue): DataValue {
  if (!isJsonObject(value) || Object.keys(value).some(key => key !== 'kind' && key !== 'value')) return invalid('data value');
  const content = value.value;
  switch (value.kind) {
    case 'null': return content === null ? {kind: 'null', value: null} : invalid('null');
    case 'integer': return {kind: 'integer', value: integer(content)};
    case 'real': return typeof content === 'number' && Number.isFinite(content) ? {kind: 'real', value: content} : invalid('real');
    case 'text': return typeof content === 'string' ? {kind: 'text', value: content} : invalid('text');
    case 'blob': return Array.isArray(content) && content.every(byte => typeof byte === 'bigint' ? byte >= 0n && byte <= 255n : typeof byte === 'number' && Number.isInteger(byte) && byte >= 0 && byte <= 255)
      ? {kind: 'blob', value: content.map(Number)} : invalid('blob');
    default: return invalid('data value');
  }
}
function resultJson(result: DataResult): ExactJsonValue {
  return result.kind === 'affected' ? {kind: 'affected', value: result.value.toString()}
    : {kind: 'rows', value: {rows: result.value.rows.map(row => row.map(dataValueJson))}};
}
function dataResult(value: ExactJsonValue): DataResult {
  if (!isJsonObject(value)) return invalid('result');
  if (value.kind === 'affected') return {kind: 'affected', value: integer(value.value)};
  const rows = isJsonObject(value.value) ? value.value.rows : undefined;
  if (value.kind !== 'rows' || !Array.isArray(rows)) return invalid('result');
  return {kind: 'rows', value: {rows: rows.map(row => Array.isArray(row) ? row.map(dataValue) : invalid('row'))}};
}
function text(value: ExactJsonValue | undefined, what: string): string {return typeof value === 'string' && value.length > 0 ? value : invalid(what);}
function sequence(value: ExactJsonValue | undefined): number {
  if (typeof value === 'bigint') return value >= 0n && value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : invalid('sequence');
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : invalid('sequence');
}
function error(value: ExactJsonValue | undefined): BackendError<ExactJsonValue> {
  if (!isJsonObject(value)) return invalid('error');
  return {code: text(value.code, 'error.code'), message: typeof value.message === 'string' ? value.message : invalid('error.message'),
    ...(value.details === undefined ? {} : {details: value.details})};
}
function fields(value: ExactJsonValue, allowed: readonly string[]): {readonly [key: string]: ExactJsonValue} {
  if (!isJsonObject(value)) return invalid('frame');
  for (const key of Object.keys(value)) if (!allowed.includes(key)) invalid(`field ${key}`);
  return value;
}

export function encodeFrame(message: HostMessage<ExactJsonValue> | BackendMessage<ExactJsonValue>, protocolVersion: PluginBackendProtocolVersion = 1): Uint8Array {
  if (protocolVersion !== 1 && protocolVersion !== 2) return invalid('protocol version');
  const value: ExactJsonValue = message.type === 'execute' ? {...message, arguments: message.arguments.map(dataValueJson)}
    : message.type === 'result' ? {...message, result: resultJson(message.result)} : message as unknown as ExactJsonValue;
  let text: string;
  try {text = protocolVersion === 2 ? new TextDecoder().decode(encodeJsonValue({
    ...value as Record<string, ExactJsonValue>,
    ...('sequence' in message ? {sequence: BigInt(message.sequence)} : {}),
    ...('protocolVersion' in message ? {protocolVersion: BigInt(message.protocolVersion)} : {}),
  })) : JSON.stringify(value, (_key, item: unknown) => {
    if (typeof item === 'bigint') throw new PluginBackendProtocolError('plugin_backend_value_unsafe');
    if (typeof item === 'number' && !Number.isFinite(item)) throw new PluginBackendProtocolError('plugin_backend_value_unsafe');
    return item;
  });} catch (cause) {throw cause instanceof PluginBackendProtocolError ? cause : new PluginBackendProtocolError('plugin_backend_value_unsafe');}
  const body = new TextEncoder().encode(text);
  if (body.length >= MAX_PLUGIN_BACKEND_FRAME_BYTES) throw new PluginBackendProtocolError('plugin_backend_frame_too_large');
  const frame = new Uint8Array(body.length + 1);
  frame.set(body); frame[body.length] = 0x0a;
  return frame;
}
function parse(bytes: Uint8Array, protocolVersion: PluginBackendProtocolVersion): ExactJsonValue {
  if (protocolVersion !== 1 && protocolVersion !== 2) return invalid('protocol version');
  if (protocolVersion === 2 && bytes.length >= MAX_PLUGIN_BACKEND_FRAME_BYTES) throw new PluginBackendProtocolError('plugin_backend_frame_too_large');
  try {return protocolVersion === 2 ? decodeJsonValue(bytes) : JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)) as JsonValue;} catch {return invalid('json');}
}
export function decodeBackendMessage(bytes: Uint8Array, protocolVersion?: 1): BackendMessage;
export function decodeBackendMessage(bytes: Uint8Array, protocolVersion: 2): BackendMessage<ExactJsonValue>;
export function decodeBackendMessage(bytes: Uint8Array, protocolVersion: PluginBackendProtocolVersion): BackendMessage<ExactJsonValue>;
export function decodeBackendMessage(bytes: Uint8Array, protocolVersion: PluginBackendProtocolVersion = 1): BackendMessage<ExactJsonValue> {
  const value = parse(bytes, protocolVersion), type = isJsonObject(value) ? value.type : undefined;
  switch (type) {
    case 'ready': {const frame = fields(value, ['type', 'protocolVersion']); return {type, protocolVersion: sequence(frame.protocolVersion)};}
    case 'execute': {
      const frame = fields(value, ['type', 'id', 'sequence', 'statement', 'arguments']);
      if (!Array.isArray(frame.arguments)) return invalid('arguments');
      return {type, id: text(frame.id, 'id'), sequence: sequence(frame.sequence), statement: text(frame.statement, 'statement'), arguments: frame.arguments.map(dataValue)};
    }
    case 'notifyDelete': {
      const frame = fields(value, ['type', 'id', 'sequence', 'entity', 'recordId']);
      return {type, id: text(frame.id, 'id'), sequence: sequence(frame.sequence), entity: text(frame.entity, 'entity'), recordId: text(frame.recordId, 'recordId')};
    }
    case 'participant': {
      const frame = fields(value, ['type', 'id', 'sequence', 'participant', 'action', 'payload']);
      return {type, id: text(frame.id, 'id'), sequence: sequence(frame.sequence),
        participant: text(frame.participant, 'participant'), action: text(frame.action, 'action'), payload: frame.payload ?? null};
    }
    case 'complete': {const frame = fields(value, ['type', 'id', 'result']); return {type, id: text(frame.id, 'id'), result: frame.result ?? null};}
    case 'fail': {const frame = fields(value, ['type', 'id', 'error']); return {type, id: text(frame.id, 'id'), error: error(frame.error)};}
    default: return invalid('type');
  }
}
export function decodeHostMessage(bytes: Uint8Array, protocolVersion?: 1): HostMessage;
export function decodeHostMessage(bytes: Uint8Array, protocolVersion: 2): HostMessage<ExactJsonValue>;
export function decodeHostMessage(bytes: Uint8Array, protocolVersion: PluginBackendProtocolVersion): HostMessage<ExactJsonValue>;
export function decodeHostMessage(bytes: Uint8Array, protocolVersion: PluginBackendProtocolVersion = 1): HostMessage<ExactJsonValue> {
  const value = parse(bytes, protocolVersion), type = isJsonObject(value) ? value.type : undefined;
  switch (type) {
    case 'hello': {const frame = fields(value, ['type', 'protocolVersion', 'pluginId', 'packageKey']);
      return {type, protocolVersion: sequence(frame.protocolVersion), pluginId: text(frame.pluginId, 'pluginId'), packageKey: text(frame.packageKey, 'packageKey')};}
    case 'operation': {const frame = fields(value, ['type', 'id', 'operation', 'access', 'payload']);
      if (frame.access !== 'read' && frame.access !== 'write') return invalid('access');
      return {type, id: text(frame.id, 'id'), operation: text(frame.operation, 'operation'), access: frame.access, payload: frame.payload ?? null};}
    case 'result': {const frame = fields(value, ['type', 'id', 'sequence', 'result']);
      return {type, id: text(frame.id, 'id'), sequence: sequence(frame.sequence), result: dataResult(frame.result ?? null)};}
    case 'participantResult': {const frame = fields(value, ['type', 'id', 'sequence', 'result']);
      return {type, id: text(frame.id, 'id'), sequence: sequence(frame.sequence), result: frame.result ?? null};}
    case 'error': {const frame = fields(value, ['type', 'id', 'sequence', 'error']);
      return {type, id: text(frame.id, 'id'), sequence: sequence(frame.sequence), error: error(frame.error)};}
    case 'shutdown': fields(value, ['type']); return {type};
    default: return invalid('type');
  }
}

/** Splits a byte stream into frames. A frame without its newline at the end of
 * the stream is incomplete and refused. */
export class FrameReader {
  private buffered = new Uint8Array(0);
  push(chunk: Uint8Array): Uint8Array[] {
    const joined = new Uint8Array(this.buffered.length + chunk.length);
    joined.set(this.buffered); joined.set(chunk, this.buffered.length);
    const frames: Uint8Array[] = [];
    let start = 0;
    for (let index = joined.indexOf(0x0a); index !== -1; index = joined.indexOf(0x0a, start)) {
      frames.push(joined.subarray(start, index)); start = index + 1;
    }
    this.buffered = joined.slice(start);
    if (this.buffered.length >= MAX_PLUGIN_BACKEND_FRAME_BYTES) throw new PluginBackendProtocolError('plugin_backend_frame_too_large');
    return frames;
  }
  get pending(): boolean {return this.buffered.length > 0;}
}

/** What an operation handler can do inside Core's transaction. */
export interface OperationContext<T extends ExactJsonValue = JsonValue> {
  readonly operation: string;
  readonly access: 'read' | 'write';
  readonly payload: T;
  /** Runs a declared read statement and returns its rows. */
  read(statement: string, args?: readonly DataValue[]): Promise<readonly (readonly DataValue[])[]>;
  /** Runs a declared write statement and returns the number of changed rows. */
  write(statement: string, args?: readonly DataValue[]): Promise<bigint>;
  /** Notifies plugins registered for `entity` in this same write transaction. */
  notifyDelete(entity: string, recordId: string): Promise<bigint>;
  /** Invokes a Core-owned participant declared under `data.participants`. */
  callParticipant(participant: string, action: string, payload?: T): Promise<T>;
}
/** A handler's thrown `BackendFailure` rolls back with its code; anything else
 * is reported as `plugin_backend_operation_failed`. */
export class BackendFailure extends Error {
  constructor(readonly code: string, message: string, readonly details?: ExactJsonValue) {super(message); this.name = 'BackendFailure';}
}
export type OperationHandler<T extends ExactJsonValue = JsonValue> = (context: OperationContext<T>) => Promise<T>;

/** Serves a backend on Node streams. It answers one operation at a time, the
 * way Core sends them, and returns when Core asks it to shut down. */
export async function serveBackend<T extends ExactJsonValue = JsonValue>(handlers: Readonly<Record<string, OperationHandler<T>>>,
  io: {readonly input: AsyncIterable<Uint8Array>; readonly write: (bytes: Uint8Array) => void},
  options: {readonly protocolVersion?: PluginBackendProtocolVersion} = {}): Promise<void> {
  const protocolVersion = options.protocolVersion ?? 1;
  if (protocolVersion !== 1 && protocolVersion !== 2) return invalid('protocol version');
  const reader = new FrameReader(), frames = (async function* () {
    for await (const chunk of io.input) for (const frame of reader.push(chunk)) yield decodeHostMessage(frame, protocolVersion);
    if (reader.pending) throw new PluginBackendProtocolError('plugin_backend_frame_incomplete');
  })();
  const next = async (): Promise<HostMessage<ExactJsonValue> | undefined> => (await frames.next()).value ?? undefined;
  const hello = await next();
  if (hello?.type !== 'hello' || hello.protocolVersion !== protocolVersion) throw new PluginBackendProtocolError('plugin_backend_hello_invalid');
  io.write(encodeFrame({type: 'ready', protocolVersion}, protocolVersion));
  for (let message = await next(); message !== undefined; message = await next()) {
    if (message.type === 'shutdown') return;
    if (message.type !== 'operation') throw new PluginBackendProtocolError('plugin_backend_message_unexpected');
    const {id, operation, access, payload} = message;
    let counter = 0;
    const sendRequest = async (frame: {readonly type: 'execute'; readonly statement: string; readonly arguments: readonly DataValue[]}
      | {readonly type: 'notifyDelete'; readonly entity: string; readonly recordId: string}): Promise<DataResult> => {
      const sequence = counter++;
      io.write(encodeFrame({...frame, id, sequence}, protocolVersion));
      const reply = await next();
      if ((reply?.type !== 'result' && reply?.type !== 'error') || reply.id !== id || reply.sequence !== sequence)
        throw new PluginBackendProtocolError('plugin_backend_reply_unexpected');
      if (reply.type === 'error') throw new BackendFailure(reply.error.code, reply.error.message, reply.error.details);
      return reply.result;
    };
    const sendParticipant = async (participant: string, action: string, payload: T): Promise<T> => {
      const sequence = counter++;
      io.write(encodeFrame({type: 'participant', id, sequence, participant, action, payload}, protocolVersion));
      const reply = await next();
      if ((reply?.type !== 'participantResult' && reply?.type !== 'error') || reply.id !== id || reply.sequence !== sequence)
        throw new PluginBackendProtocolError('plugin_backend_reply_unexpected');
      if (reply.type === 'error') throw new BackendFailure(reply.error.code, reply.error.message, reply.error.details);
      return reply.result as T;
    };
    const context: OperationContext<T> = {operation, access, payload: payload as T,
      read: async (statement, args = []) => {const result = await sendRequest({type: 'execute', statement, arguments: args}); return result.kind === 'rows' ? result.value.rows : invalid('read result');},
      write: async (statement, args = []) => {const result = await sendRequest({type: 'execute', statement, arguments: args}); return result.kind === 'affected' ? result.value : invalid('write result');},
      notifyDelete: async (entity, recordId) => {const result = await sendRequest({type: 'notifyDelete', entity, recordId}); return result.kind === 'affected' ? result.value : invalid('notifyDelete result');},
      callParticipant: (participant, action, input) => sendParticipant(participant, action, (input ?? {}) as T)};
    const handler = handlers[operation];
    try {
      if (!handler) throw new BackendFailure('plugin_backend_operation_unknown', `Operation ${operation} is not served.`);
      io.write(encodeFrame({type: 'complete', id, result: await handler(context)}, protocolVersion));
    } catch (cause) {
      if (cause instanceof PluginBackendProtocolError) throw cause;
      const failure = cause instanceof BackendFailure ? cause : new BackendFailure('plugin_backend_operation_failed', cause instanceof Error ? cause.message : String(cause));
      io.write(encodeFrame({type: 'fail', id, error: {code: failure.code, message: failure.message, ...(failure.details === undefined ? {} : {details: failure.details})}}, protocolVersion));
    }
  }
}
