import {createHash} from 'node:crypto';
import {deflateRawSync} from 'node:zlib';
import {lstat, mkdir, readFile, readdir, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {assertPluginRuntimeSdkSurface, defaultRuntimeSdkSurfacePath} from './runtime-sdk-surface.mts';

const LOCAL_SIGNATURE = 0x04034b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const END_SIGNATURE = 0x06054b50;
const MARKET_METADATA_FORMAT_VERSION = 1;
const MAX_ENTRIES = 4096;
const MAX_BYTES = 256 * 1024 * 1024;

function computePackageKey(entries: readonly (readonly [string, Uint8Array])[]): string {
  const key = createHash('sha256').update('research-assistant-runtime-package-v1\0');
  for (const [name, bytes] of [...entries].sort(([a], [b]) => Buffer.compare(Buffer.from(a), Buffer.from(b)))) {
    const encoded = Buffer.from(name);
    const length = Buffer.alloc(8);
    length.writeBigUInt64BE(BigInt(encoded.length));
    key.update(length).update(encoded).update(createHash('sha256').update(bytes).digest());
  }
  return key.digest('hex');
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < table.length; index++) {
    let value = index;
    for (let bit = 0; bit < 8; bit++) value = (value & 1) === 0 ? value >>> 1 : (value >>> 1) ^ 0xedb88320;
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let value = 0xffffffff;
  for (const byte of bytes) value = (value >>> 8) ^ crcTable[(value ^ byte) & 0xff]!;
  return (value ^ 0xffffffff) >>> 0;
}

function dosDateTime(): {date: number; time: number} {
  return {date: 33, time: 0}; // 1980-01-01 00:00:00, deterministic across machines.
}

async function files(root: string, relative = ''): Promise<string[]> {
  const entries = (await readdir(path.join(root, relative), {withFileTypes: true})).sort((left, right) => left.name.localeCompare(right.name, 'en'));
  const result: string[] = [];
  for (const entry of entries) {
    const name = path.posix.join(relative, entry.name);
    const target = path.join(root, name);
    const info = await lstat(target);
    if (info.isSymbolicLink()) throw new Error(`plugin_archive_symlink: ${name}`);
    if (info.isDirectory()) result.push(...await files(root, name));
    else if (info.isFile()) result.push(name);
    else throw new Error(`plugin_archive_not_regular: ${name}`);
  }
  return result;
}

/** Create the deterministic, single-file `.rax` plugin package and its sibling
 * `.rax.json` market metadata sidecar. The archive payload is ZIP-compatible. */
export async function createPluginArchive(source: string, destination: string): Promise<{readonly bytes: number; readonly sha256: string; readonly packageKey: string}> {
  const surfacePresent = await lstat(defaultRuntimeSdkSurfacePath()).then(info => info.isFile(), () => false);
  if (surfacePresent) await assertPluginRuntimeSdkSurface(source);
  const names = await files(source);
  if (!names.includes('manifest.json')) throw new Error('plugin_archive_manifest_missing');
  if (names.length > MAX_ENTRIES) throw new Error('plugin_archive_entry_limit');
  const {date, time} = dosDateTime();
  const local: Buffer[] = [], central: Buffer[] = [], rawEntries: [string, Uint8Array][] = [];
  let offset = 0, total = 0;
  let manifestSource: Uint8Array | undefined;
  for (const name of names) {
    const raw = await readFile(path.join(source, name));
    rawEntries.push([name, raw]);
    if (name === 'manifest.json') manifestSource = raw;
    total += raw.length;
    if (total > MAX_BYTES) throw new Error('plugin_archive_size_limit');
    const compressed = deflateRawSync(raw, {level: 9});
    const nameBytes = Buffer.from(name, 'utf8');
    const checksum = crc32(raw);
    const localHeader = Buffer.alloc(30 + nameBytes.length);
    localHeader.writeUInt32LE(LOCAL_SIGNATURE, 0); localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x800, 6); localHeader.writeUInt16LE(8, 8); localHeader.writeUInt16LE(time, 10);
    localHeader.writeUInt16LE(date, 12); localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18); localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBytes.length, 26); localHeader.writeUInt16LE(0, 28); nameBytes.copy(localHeader, 30);
    local.push(localHeader, compressed);
    const centralHeader = Buffer.alloc(46 + nameBytes.length);
    centralHeader.writeUInt32LE(CENTRAL_SIGNATURE, 0); centralHeader.writeUInt16LE(20, 4); centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x800, 8); centralHeader.writeUInt16LE(8, 10); centralHeader.writeUInt16LE(time, 12);
    centralHeader.writeUInt16LE(date, 14); centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20); centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBytes.length, 28); centralHeader.writeUInt16LE(0, 30); centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34); centralHeader.writeUInt16LE(0, 36); centralHeader.writeUInt32LE(0o100644 * 65536, 38);
    centralHeader.writeUInt32LE(offset, 42); nameBytes.copy(centralHeader, 46);
    central.push(centralHeader); offset += localHeader.length + compressed.length;
  }
  const centralBytes = Buffer.concat(central), localBytes = Buffer.concat(local);
  const end = Buffer.alloc(22); end.writeUInt32LE(END_SIGNATURE, 0); end.writeUInt16LE(0, 4); end.writeUInt16LE(0, 6);
  end.writeUInt16LE(names.length, 8); end.writeUInt16LE(names.length, 10); end.writeUInt32LE(centralBytes.length, 12);
  end.writeUInt32LE(localBytes.length, 16); end.writeUInt16LE(0, 20);
  const archive = Buffer.concat([localBytes, centralBytes, end]);
  const sha256 = createHash('sha256').update(archive).digest('hex');
  const packageKey = computePackageKey(rawEntries);
  await mkdir(path.dirname(destination), {recursive: true});
  const temporary = `${destination}.${process.pid}.tmp`;
  await writeFile(temporary, archive, {mode: 0o644}); await rename(temporary, destination);
  if (manifestSource !== undefined) {
    try {
      const manifest = JSON.parse(Buffer.from(manifestSource).toString('utf8')) as {id?: unknown; version?: unknown};
      if (typeof manifest.id === 'string' && typeof manifest.version === 'string') {
        const sidecar = `${destination}.json`, sidecarTemporary = `${sidecar}.${process.pid}.tmp`;
        const metadata = {formatVersion: MARKET_METADATA_FORMAT_VERSION, version: manifest.version,
          file: `${manifest.id}/${manifest.version}.rax`, bytes: archive.length, sha256, packageKey, manifest};
        await writeFile(sidecarTemporary, `${JSON.stringify(metadata, null, 2)}\n`, {mode: 0o644});
        await rename(sidecarTemporary, sidecar);
      }
    } catch {/* Invalid manifest is rejected by ensurePluginArchive or consumer validation. */}
  }
  return {bytes: archive.length, sha256, packageKey};
}

export async function ensurePluginArchive(source: string, destination: string) {
  const expected = await readFile(path.join(source, 'manifest.json')).then(value => JSON.parse(value.toString('utf8')) as {id?: string; version?: string});
  if (typeof expected.id !== 'string' || typeof expected.version !== 'string') throw new Error('plugin_archive_manifest_invalid');
  const existing = await lstat(destination).catch(() => undefined);
  if (existing?.isFile()) await rm(destination);
  return createPluginArchive(source, destination);
}
