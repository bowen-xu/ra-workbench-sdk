/** Reverse binary value order while preserving a separately ascending stable ID. */
export function noteReverseKey(key: Uint8Array): Uint8Array {
  const reversed = new Uint8Array(key.length * 2 + 1);
  for (let index = 0; index < key.length; index += 1) {
    reversed[index * 2] = 254;
    reversed[index * 2 + 1] = 255 - key[index]!;
  }
  reversed[reversed.length - 1] = 255;
  return reversed;
}
