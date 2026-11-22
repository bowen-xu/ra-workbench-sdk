/** Port of scripts/install-artifacts.mjs at SDK 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

interface Artifact {
  readonly file: string;
  readonly name: string;
  readonly version: string;
  readonly sha256: string;
  readonly kind?: 'web' | 'tooling';
}
interface ArtifactManifest {
  readonly formatVersion: 1;
  readonly version: string;
  readonly artifacts: readonly Artifact[];
}
interface InstallationFile {
  readonly file: string;
  readonly mode: number;
  readonly sha256: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function hasCode(error: unknown, ...codes: readonly string[]): boolean {
  return isRecord(error) && typeof error.code === 'string' && codes.includes(error.code);
}
function isNotRegular(error: unknown): boolean {
  return error instanceof Error && error.message.startsWith('SDK_INSTALLATION_NOT_REGULAR:');
}
function digest(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}
function assertManifest(value: unknown, pin: unknown): asserts value is ArtifactManifest {
  if (!isRecord(value) || !isRecord(pin) || value.formatVersion !== 1
    || typeof value.version !== 'string' || value.version !== pin.version) {
    throw new Error('SDK_ARTIFACT_VERSION_MISMATCH');
  }
  if (!Array.isArray(value.artifacts)) throw new Error('SDK_ARTIFACT_METADATA_INVALID');
  const owners = new Set<string>();
  for (const artifact of value.artifacts) {
    if (!isRecord(artifact) || typeof artifact.version !== 'string'
      || !/^\d+\.\d+\.\d+$/u.test(artifact.version)
      || typeof artifact.file !== 'string'
      || !/^[a-z0-9-]+-\d+\.\d+\.\d+\.(?:tgz|tar\.gz)$/u.test(artifact.file)
      || typeof artifact.sha256 !== 'string' || typeof artifact.name !== 'string') {
      throw new Error('SDK_ARTIFACT_METADATA_INVALID');
    }
    if (artifact.kind !== undefined && artifact.kind !== 'web' && artifact.kind !== 'tooling') throw new Error('SDK_ARTIFACT_KIND_INVALID');
    const owner = /^@[a-z0-9-]+\/([a-z0-9-]+)$/u.exec(artifact.name)?.[1];
    if (owner === undefined || owners.has(owner)) throw new Error('SDK_ARTIFACT_METADATA_INVALID');
    owners.add(owner);
  }
}

/** Complete original installation fingerprint; generated caches are not SDK payload. */
export async function installationFiles(directory: string, relative = ''): Promise<InstallationFile[]> {
  if (!(await fs.lstat(directory)).isDirectory()) throw new Error('SDK_INSTALLATION_NOT_REGULAR: ' + directory);
  const files: InstallationFile[] = [];
  const entries = await fs.readdir(path.join(directory, relative), {withFileTypes: true});
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name, 'en'))) {
    if (entry.isDirectory() && ['target', 'node_modules', '.cache'].includes(entry.name)) continue;
    const file = path.posix.join(relative, entry.name);
    if (file === 'installation.json') continue;
    if (entry.isDirectory()) files.push(...await installationFiles(directory, file));
    else if (entry.isFile()) {
      const target = path.join(directory, file), stat = await fs.stat(target);
      files.push({file, mode: stat.mode & 0o777, sha256: digest(await fs.readFile(target))});
    } else throw new Error('SDK_INSTALLATION_NOT_REGULAR: ' + file);
  }
  return files;
}

/** Install the original public package layout without touching a consumer's sources. */
export async function installArtifacts(source: string, destination: string): Promise<'installed' | 'reused'> {
  const manifest: unknown = JSON.parse(await fs.readFile(path.join(source, 'sdk-artifacts.json'), 'utf8'));
  const pin: unknown = JSON.parse(await fs.readFile(path.join(destination, 'sdk-dependency.json'), 'utf8'));
  // Retain the original object and property order for exact reuse.
  assertManifest(manifest, pin);
  const installed = path.join(destination, '.dependencies/sdk');
  try {
    const state: unknown = JSON.parse(await fs.readFile(path.join(installed, 'installation.json'), 'utf8'));
    if (isRecord(state) && JSON.stringify(state.manifest) === JSON.stringify(manifest)
      && JSON.stringify(state.files) === JSON.stringify(await installationFiles(installed))) return 'reused';
  } catch (error) {
    if (!hasCode(error, 'ENOENT', 'ENOTDIR') && !(error instanceof SyntaxError) && !isNotRegular(error)) throw error;
  }

  const stage = installed + '.staging-' + process.pid;
  await fs.mkdir(stage, {recursive: true});
  try {
    for (const artifact of manifest.artifacts) {
      const bytes = await fs.readFile(path.join(source, artifact.file));
      if (digest(bytes) !== artifact.sha256) throw new Error('SDK_ARTIFACT_CHANGED: ' + artifact.file);
      const kindDirectory = artifact.kind === 'tooling' ? 'tooling' : 'web';
      const destination = path.join(stage, kindDirectory);
      await fs.mkdir(destination, {recursive: true});
      const archive = path.join(destination, artifact.file);
      await fs.writeFile(archive, bytes);
      const listing = spawnSync('tar', ['-tzf', archive], {encoding: 'utf8'});
      if (listing.status !== 0 || listing.stdout.split('\n').filter(Boolean)
        .some(file => path.isAbsolute(file) || file.split('/').includes('..'))) {
        throw new Error('SDK_ARTIFACT_PATH_INVALID');
      }
      const owner = artifact.kind === 'tooling' ? destination : path.join(destination, artifact.name.slice(artifact.name.indexOf('/') + 1));
      await fs.mkdir(owner, {recursive: true});
      const extracted = spawnSync('tar', ['-xzf', archive, '--strip-components=1', '-C', owner], {stdio: 'inherit'});
      if (extracted.status !== 0) throw new Error('SDK_WEB_ARTIFACT_EXTRACT_FAILED');
    }
    await fs.writeFile(path.join(stage, 'sdk-artifacts.json'), JSON.stringify(manifest, null, 2) + '\n');
    const files = await installationFiles(stage);
    const previousFiles = await installationFiles(installed).catch((error: unknown): InstallationFile[] => {
      if (hasCode(error, 'ENOENT') || isNotRegular(error)) return [];
      throw error;
    });
    const priorByPath = new Map(previousFiles.map(file => [file.file, file]));
    for (const file of files) {
      const prior = priorByPath.get(file.file);
      const previous = path.join(installed, file.file), target = path.join(stage, file.file);
      if (prior?.sha256 === file.sha256 && prior.mode === file.mode) {
        const stat = await fs.stat(previous);
        await fs.utimes(target, stat.atime, stat.mtime);
      } else {
        const now = new Date();
        await fs.utimes(target, now, now);
      }
    }
    await fs.writeFile(path.join(stage, 'installation.json'), JSON.stringify({manifest, files}, null, 2) + '\n');
    const previous = installed + '.previous-' + process.pid;
    await fs.rename(installed, previous).catch((error: unknown) => {if (!hasCode(error, 'ENOENT')) throw error;});
    try {await fs.rename(stage, installed);}
    catch (error) {await fs.rename(previous, installed).catch(() => {}); throw error;}
    await fs.rm(previous, {recursive: true, force: true});
    return 'installed';
  } finally {
    await fs.rm(stage, {recursive: true, force: true});
  }
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [source, destination] = process.argv.slice(2);
  if (!source || !destination) throw new Error('Usage: node install-artifacts.mts <SDK artifact directory> <consumer project>');
  const result = await installArtifacts(source, destination);
  const pin: unknown = JSON.parse(await fs.readFile(path.join(destination, 'sdk-dependency.json'), 'utf8'));
  if (!isRecord(pin) || typeof pin.version !== 'string') throw new Error('SDK_ARTIFACT_VERSION_MISMATCH');
  console.log((result === 'reused' ? 'Reusing verified public SDK ' : 'Installed public SDK ') + pin.version + ' for ' + destination);
}
