import {lstat, readFile, readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export interface RuntimeSdkFacade {
  readonly name: string;
  readonly source: string;
  readonly exports: readonly string[];
}

export interface RuntimeSdkSurface {
  readonly formatVersion: 1;
  readonly facades: readonly RuntimeSdkFacade[];
}

export interface RuntimeSdkImport {
  readonly module: string;
  readonly facade: string;
  readonly symbols: readonly string[];
}

const SKIP_DIRECTORIES = new Set(['backend', 'native', 'licenses', 'data']);
const SDK_MODULE_PREFIX = '/sdk/v1/';
const SDK_MODULE_SUFFIX = '.js';

export function parseRuntimeSdkSurface(raw: unknown): RuntimeSdkSurface {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('runtime_sdk_surface_invalid: root must be an object');
  }
  const value = raw as {formatVersion?: unknown; facades?: unknown};
  if (value.formatVersion !== 1 || !Array.isArray(value.facades)) {
    throw new Error('runtime_sdk_surface_invalid: expected formatVersion 1 and facades array');
  }
  const seenNames = new Set<string>();
  const facades: RuntimeSdkFacade[] = [];
  for (const entry of value.facades) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error('runtime_sdk_surface_invalid: facade entry must be an object');
    }
    const item = entry as {name?: unknown; source?: unknown; exports?: unknown};
    if (typeof item.name !== 'string' || !item.name || typeof item.source !== 'string' || !item.source || !Array.isArray(item.exports)) {
      throw new Error('runtime_sdk_surface_invalid: facade requires name, source, and exports');
    }
    if (seenNames.has(item.name)) {
      throw new Error(`runtime_sdk_surface_duplicate_facade: ${item.name}`);
    }
    seenNames.add(item.name);
    const seenExports = new Set<string>();
    const exports: string[] = [];
    for (const symbol of item.exports) {
      if (typeof symbol !== 'string' || !symbol) {
        throw new Error(`runtime_sdk_surface_invalid_export: ${item.name}`);
      }
      if (seenExports.has(symbol)) {
        throw new Error(`runtime_sdk_surface_duplicate_export: ${item.name} -> ${symbol}`);
      }
      seenExports.add(symbol);
      exports.push(symbol);
    }
    facades.push({name: item.name, source: item.source, exports});
  }
  return {formatVersion: 1, facades};
}

export function defaultRuntimeSdkSurfacePath(): string {
  return fileURLToPath(new URL('./runtime-sdk-surface.json', import.meta.url));
}

export async function loadRuntimeSdkSurface(filePath = defaultRuntimeSdkSurfacePath()): Promise<RuntimeSdkSurface> {
  const raw = JSON.parse(await readFile(filePath, 'utf8')) as unknown;
  return parseRuntimeSdkSurface(raw);
}

function maskCommentsAndNonSpecifierStrings(source: string): string {
  let output = '';
  let index = 0;
  while (index < source.length) {
    const ch = source[index]!;
    const next = source[index + 1];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      const keepSpecifier = quote !== '`' && /(?:^|[^\w$])(?:from|import)\s*$/u.test(output);
      output += quote;
      index += 1;
      while (index < source.length) {
        const current = source[index]!;
        index += 1;
        if (current === '\\' && index < source.length) {
          if (keepSpecifier) output += current + source[index]!;
          index += 1;
          continue;
        }
        if (current === quote) {
          output += quote;
          break;
        }
        if (keepSpecifier) output += current;
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      index += 2;
      while (index < source.length && source[index] !== '\n') index += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      index += 2;
      while (index + 1 < source.length && !(source[index] === '*' && source[index + 1] === '/')) index += 1;
      index += 2;
      output += ' ';
      continue;
    }
    output += ch;
    index += 1;
  }
  return output;
}

function parseClauseSymbols(clause: string): string[] {
  const trimmed = clause.trim();
  if (!trimmed || trimmed === '*') return [];
  const symbols: string[] = [];
  const namedMatch = /\{([\s\S]*?)\}/u.exec(trimmed);
  const beforeNamed = namedMatch ? trimmed.slice(0, namedMatch.index).trim() : trimmed;
  if (beforeNamed) {
    const cleaned = beforeNamed.replace(/,\s*$/u, '').trim();
    if (cleaned && !cleaned.startsWith('*')) {
      const defaultIdent = /^([A-Za-z_$][\w$]*)(?:\s*,\s*\*\s+as\s+[A-Za-z_$][\w$]*)?$/u.exec(cleaned);
      if (defaultIdent) symbols.push('default');
    }
  }
  if (namedMatch) {
    for (const rawSpec of namedMatch[1]!.split(',')) {
      const spec = rawSpec.trim();
      if (!spec) continue;
      const [imported] = spec.split(/\s+as\s+/u);
      const name = imported?.trim();
      if (name) symbols.push(name);
    }
  }
  return symbols;
}

export function extractRuntimeSdkImports(source: string): RuntimeSdkImport[] {
  if (!source.includes(SDK_MODULE_PREFIX)) return [];
  const clean = maskCommentsAndNonSpecifierStrings(source);
  const results: RuntimeSdkImport[] = [];
  const pattern = /\b(?:import|export)(?:\s+([^;]*?)\s+|\s*(\{[^;{}]*\})\s*)from\s*(["'])(\/sdk\/v1\/[^"']+)\3|\bimport\s*(["'])(\/sdk\/v1\/[^"']+)\5/gu;
  for (const match of clean.matchAll(pattern)) {
    const specifier = match[4] ?? match[6];
    if (!specifier || !specifier.startsWith(SDK_MODULE_PREFIX) || !specifier.endsWith(SDK_MODULE_SUFFIX)) continue;
    const facade = specifier.slice(SDK_MODULE_PREFIX.length, -SDK_MODULE_SUFFIX.length);
    const clause = match[1] ?? match[2];
    const symbols = clause ? parseClauseSymbols(clause) : [];
    results.push({module: specifier, facade, symbols});
  }
  return results;
}

async function collectFrontendJsFiles(root: string, relative = ''): Promise<string[]> {
  const entries = (await readdir(path.join(root, relative), {withFileTypes: true}))
    .sort((left, right) => left.name.localeCompare(right.name, 'en'));
  const files: string[] = [];
  for (const entry of entries) {
    if (relative === '' && entry.isDirectory() && SKIP_DIRECTORIES.has(entry.name)) continue;
    const name = path.posix.join(relative, entry.name);
    const target = path.join(root, name);
    const info = await lstat(target);
    if (info.isDirectory()) {
      files.push(...await collectFrontendJsFiles(root, name));
    } else if (info.isFile() && /\.(?:m?js)$/u.test(entry.name)) {
      files.push(name);
    }
  }
  return files;
}

/** Verify that every `/sdk/v1/*.js` module and named/default symbol imported by
 * a built plugin package is declared in the shared runtime SDK surface. */
export async function assertPluginRuntimeSdkSurface(
  packageDirectory: string,
  surface?: RuntimeSdkSurface,
): Promise<void> {
  const resolvedSurface = surface ?? await loadRuntimeSdkSurface();
  const byFacade = new Map<string, ReadonlySet<string>>(
    resolvedSurface.facades.map(facade => [facade.name, new Set(facade.exports)]),
  );
  const jsFiles = await collectFrontendJsFiles(packageDirectory);
  const violations: string[] = [];
  for (const relativeFile of jsFiles) {
    const content = await readFile(path.join(packageDirectory, relativeFile), 'utf8');
    for (const entry of extractRuntimeSdkImports(content)) {
      const allowed = byFacade.get(entry.facade);
      if (!allowed) {
        violations.push(`${relativeFile}: ${entry.module} (facade not declared in runtime-sdk-surface.json)`);
        continue;
      }
      for (const symbol of entry.symbols) {
        if (!allowed.has(symbol)) {
          violations.push(`${relativeFile}: ${entry.module} -> ${symbol}`);
        }
      }
    }
  }
  if (violations.length > 0) {
    const unique = [...new Set(violations)].sort((left, right) => left.localeCompare(right, 'en'));
    throw new Error(`plugin_runtime_sdk_exports_missing:\n${unique.map(item => `  - ${item}`).join('\n')}`);
  }
}
