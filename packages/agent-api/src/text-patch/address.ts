/** Original resource-address parser from SDK 864a8e5 text_patch/address.rs. */
export const ROOTS = ['library', 'notes', 'writings', 'agents', 'assets'] as const;
export type SourceRoot = typeof ROOTS[number];

export class SourceAddressError extends Error {
  constructor(message: string) {super(message); this.name = 'SourceAddressError';}
}

export function sourceRootAsString(root: SourceRoot): string {return root;}
export function object(root: SourceRoot, segments: readonly string[]): string {return format([root, ...segments]);}
const registeredReferenceRoots = new Map<string, SourceRoot>();
export function registerReferenceRoot(kind: string, root: SourceRoot): void {
  registeredReferenceRoots.set(kind, root);
}
export function reference(kind: string, id: string): string {
  const registered = registeredReferenceRoots.get(kind);
  if (registered !== undefined) return object(registered, [id]);
  if (kind === 'claim') return object('assets', ['claims', id]);
  if (kind === 'note_page' || kind === 'reading_note') return object('notes', [id]);
  return object('assets', [kind, id]);
}

export function parse(source: string): string[] {
  function fail(message: string): never {throw new SourceAddressError(message);}
  if (!source.startsWith('source://')) fail('use a source:// address');
  const path = source.slice(9);
  if (new TextEncoder().encode(source).length > 8192 || path === '' || /[?#]/u.test(path)
    || path.startsWith('/') || path.includes('//')) fail('invalid source address or unsupported locator');
  const first = path.split('/')[0];
  if (!ROOTS.some((root) => root === first)) fail('找不到文件对象');
  const parts = path.replace(/\/+$/u, '').split('/');
  const result: string[] = [];
  for (const part of parts) {
    const encoded = new TextEncoder().encode(part);
    const bytes: number[] = [];
    for (let index = 0; index < encoded.length; index += 1) {
      const byte = encoded[index];
      if (byte === undefined) fail('invalid encoded UTF-8');
      if (byte !== 37) {bytes.push(byte); continue;}
      const a = encoded[index + 1]; const b = encoded[index + 2];
      const hex = a === undefined || b === undefined ? '' : String.fromCharCode(a, b);
      if (hex.length !== 2 || !/^[0-9a-fA-F]{2}$/u.test(hex)) fail('invalid percent encoding');
      bytes.push(Number.parseInt(hex, 16)); index += 2;
    }
    let id: string;
    try {id = new TextDecoder('utf-8', {fatal: true}).decode(new Uint8Array(bytes));}
    catch {fail('invalid encoded UTF-8');}
    if (id === '' || [...id].length > 1024 || /[\u0000-\u001f\u007f-\u009f\\]/u.test(id)) fail('invalid source identity');
    if (id === '.') continue;
    if (id === '..') {
      if (result.length <= 1) fail('source address escapes its namespace');
      result.pop();
    } else result.push(id);
  }
  if (result.length === 0 || parts.length > 32) fail('invalid source address depth');
  return result;
}

export function format(parts: readonly string[]): string {
  const escaped = parts.map((part) => [...new TextEncoder().encode(part)].map((byte) =>
    (byte >= 65 && byte <= 90) || (byte >= 97 && byte <= 122) || (byte >= 48 && byte <= 57)
      || [45, 95, 46, 126].includes(byte) ? String.fromCharCode(byte) : `%${byte.toString(16).toUpperCase().padStart(2, '0')}`)
    .join(''));
  return `source://${escaped.join('/')}`;
}
