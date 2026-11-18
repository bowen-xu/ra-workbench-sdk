/** Original serde_json Value operations delegate to the single public SDK JSON codec. */
import {encodeJsonValue, decodeJsonValue, type JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
import type {Serde} from '@research-assistant/workbench-backend-sdk/serde';
export {encodeJsonValue, decodeJsonValue};
export function object(value: JsonValue): Record<string, JsonValue> {if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('expected original wire object'); return value;}
export function array(value: JsonValue): JsonValue[] {if (!Array.isArray(value)) throw new Error('expected original wire array'); return value;}
export function fromValue<T>(codec: Serde<T>, value: JsonValue): T {return codec.decode(encodeJsonValue(value));}
export function toValue<T>(codec: Serde<T>, value: T): JsonValue {return decodeJsonValue(codec.encode(value));}
export function roundtrip<T>(codec: Serde<T>, value: T): T {return codec.decode(codec.encode(value));}
export function text(bytes: Uint8Array): string {return new TextDecoder('utf-8', {fatal: true}).decode(bytes);}
export function errorMessage(action: () => unknown): string {try {action();} catch (cause) {if (!(cause instanceof Error)) throw cause; return cause.message;} throw new Error('original operation unexpectedly succeeded');}
