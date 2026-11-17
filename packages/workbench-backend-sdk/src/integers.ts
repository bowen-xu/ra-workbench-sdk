/** Lossless host representation for the original Rust i64/u64 wire fields. */
export const I64_MIN = -(1n << 63n);
export const I64_MAX = (1n << 63n) - 1n;
export const U64_MAX = (1n << 64n) - 1n;

/** Decimal strings are an explicit bridge adapter; original JSON uses numbers. */
export type IntegerInput = bigint | number | string;

/** Keep one canonical DTO while accepting safe legacy numbers at encode edges. */
export type IntegerCompatible<T> = T extends bigint ? IntegerInput
  : T extends readonly (infer Item)[] ? readonly IntegerCompatible<Item>[]
    : T extends object ? {[Key in keyof T]: IntegerCompatible<T[Key]>} : T;

export class IntegerRangeError extends RangeError {
  readonly code = 'InvalidInteger';

  constructor() {
    super('integer must be lossless and within its declared wire range');
    this.name = 'IntegerRangeError';
  }
}

export function toI64(value: IntegerInput): bigint {
  return boundedInteger(value, I64_MIN, I64_MAX);
}

export function toU64(value: IntegerInput): bigint {
  return boundedInteger(value, 0n, U64_MAX);
}

function boundedInteger(value: IntegerInput, minimum: bigint, maximum: bigint): bigint {
  let integer: bigint;
  if (typeof value === 'bigint') integer = value;
  else if (typeof value === 'number') {
    if (!Number.isSafeInteger(value) || Object.is(value, -0)) throw new IntegerRangeError();
    integer = BigInt(value);
  } else {
    if (!/^(?:0|-[1-9][0-9]*|[1-9][0-9]*)(?![\s\S])/u.test(value) || value.length > 20) {
      throw new IntegerRangeError();
    }
    integer = BigInt(value);
  }
  if (integer < minimum || integer > maximum) throw new IntegerRangeError();
  return integer;
}
