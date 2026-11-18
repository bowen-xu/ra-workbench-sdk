import {execFileSync} from 'node:child_process';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compilerExecutable} from '../../scripts/typescript-compiler.mts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const compiler = compilerExecutable();
const directory = path.join(root, '.tmp/stages-1-2/query/package');
await mkdir(directory, {recursive: true});
execFileSync(compiler, [
  '--ignoreConfig', '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
  '--lib', 'ES2022,DOM,ESNext.Disposable', '--skipLibCheck', 'false',
  '--declaration', '--strict', '--noUncheckedIndexedAccess', '--exactOptionalPropertyTypes',
  '--noImplicitOverride', '--verbatimModuleSyntax', '--isolatedModules', '--noEmitOnError',
  '--rootDir', path.join(root, 'packages/note-query/src'), '--outDir', directory,
  path.join(root, 'packages/note-query/src/index.ts')], {cwd: root, stdio: 'inherit'});
await writeFile(path.join(directory, 'package.json'), JSON.stringify({
  name: '@research-assistant/note-query', version: '0.0.0-migration.2', private: true,
  type: 'module', exports: {'.': {types: './index.d.ts', import: './index.js'}},
  dependencies: {icu: '2.4.0'},
}, null, 2) + '\n');
const packed = execFileSync('npm', ['--cache', path.join(root, '.cache/npm'),
  'pack', '--json', '--pack-destination',
  path.dirname(directory)], {cwd: directory, encoding: 'utf8'});
console.log(packed);
const browserDirectory = path.join(root, '.tmp/stages-1-2/query/browser-tests');
await mkdir(browserDirectory, {recursive: true});
execFileSync(compiler, [
  '--ignoreConfig', '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
  '--lib', 'ES2022,DOM,ESNext.Disposable', '--skipLibCheck', 'false',
  '--strict', '--noUncheckedIndexedAccess', '--exactOptionalPropertyTypes', '--noEmitOnError',
  '--rootDir', path.join(root, 'tests/compatibility'), '--outDir', browserDirectory,
  path.join(root, 'tests/compatibility/query-indexeddb-contract.mts')], {cwd: root, stdio: 'inherit'});
