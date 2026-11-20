/** Language primitives used by the one-time port of the original pure algorithms. */
import type {JsonValue} from './json-wire.js';

/** Inspect an already decoded value; this neither validates unknown input nor copies it. */
export function isJsonObject(value: JsonValue | undefined): value is Readonly<Record<string, JsonValue>> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function rustTrim(value: string): string {
  return value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '');
}
export function utf8Length(value: string): number {return new TextEncoder().encode(value).length;}

/** Rust-derived PartialEq: NaN differs from itself, signed zero compares equal. */
export function rustEqual(left: unknown, right: unknown): boolean {
  if (typeof left !== typeof right) return false;
  if (left === null || right === null || typeof left !== 'object' || typeof right !== 'object') return left === right;
  if (Array.isArray(left) || Array.isArray(right)) {
    return Array.isArray(left) && Array.isArray(right) && left.length === right.length
      && left.every((item, index) => rustEqual(item, right[index]));
  }
  const a = Object.keys(left); const b = Object.keys(right);
  return a.length === b.length && a.every((key) => Object.hasOwn(right, key)
    && rustEqual((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key]));
}

/** serde_json::Value indexing returns null for a missing or incompatible key. */
export function jsonField(value: JsonValue, key: string): JsonValue {
  return isJsonObject(value) ? value[key] ?? null : null;
}


/** Well-formed Unicode scalar order equals Rust UTF-8 string byte order. */
export function compareUnicode(left:string,right:string):number{
 const a=[...left],b=[...right];for(let index=0;index<Math.min(a.length,b.length);index+=1){const x=a[index]?.codePointAt(0)??0,y=b[index]?.codePointAt(0)??0;if(x!==y)return x-y;}return a.length-b.length;
}
