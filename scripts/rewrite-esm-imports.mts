import {readFile, readdir, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';

/** Preserve source bytes while making emitted JavaScript and declarations portable. */
export async function rewriteEsmImports(directory: string): Promise<void> {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await rewriteEsmImports(file);
      continue;
    }
    if (!entry.isFile() || !/(?:\.js|\.d\.ts)$/u.test(entry.name)) continue;
    const source = await readFile(file, 'utf8');
    const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const literals: ts.StringLiteralLike[] = [];
    function collect(node: ts.Node): void {
      if (ts.isStringLiteralLike(node) && node.text.startsWith('.')) {
        const parent = node.parent;
        if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) ||
          ts.isLiteralTypeNode(parent) && ts.isImportTypeNode(parent.parent) ||
          ts.isCallExpression(parent) && parent.expression.kind === ts.SyntaxKind.ImportKeyword) {
          literals.push(node);
        }
      }
      ts.forEachChild(node, collect);
    }
    collect(parsed);
    const replacements: {start: number; end: number; value: string}[] = [];
    for (const literal of literals) {
      const [specifier, query] = literal.text.split('?');
      if (specifier === undefined) continue;
      const target = path.resolve(path.dirname(file), specifier);
      let suffix: string | undefined;
      if (await stat(`${target}.js`).then(info => info.isFile(), () => false)) suffix = '.js';
      else if (await stat(path.join(target, 'index.js')).then(info => info.isFile(), () => false)) suffix = '/index.js';
      if (suffix) replacements.push({start: literal.getStart(parsed) + 1, end: literal.end - 1,
        value: specifier + suffix + (query === undefined ? '' : `?${query}`)});
    }
    let output = source;
    for (const replacement of replacements.sort((left, right) => right.start - left.start)) {
      output = output.slice(0, replacement.start) + replacement.value + output.slice(replacement.end);
    }
    if (output !== source) await writeFile(file, output);
  }
}
