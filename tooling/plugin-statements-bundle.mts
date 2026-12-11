import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const sha256 = (bytes: Uint8Array): string => crypto.createHash("sha256").update(bytes).digest("hex");

export interface StatementBundleInput {
  readonly id: string;
  readonly path: string;
  readonly access: string;
  readonly parameters: readonly unknown[];
  readonly columns: readonly unknown[];
}

export interface BundledStatementDeclaration {
  readonly id: string;
  readonly sha256: string;
  readonly access: string;
  readonly parameters: readonly unknown[];
  readonly columns: readonly unknown[];
}

export interface StatementsBundleResult {
  readonly statementsBundle: {readonly path: string; readonly sha256: string};
  readonly statements: readonly BundledStatementDeclaration[];
}

/** Recursively removes loose `.sql` files under `directory` unless their
 * output-relative POSIX path is listed in `keepRelativePaths`, then removes
 * empty subdirectories. Non-SQL assets (e.g. JSON metadata) stay untouched. */
async function pruneLooseSqlFiles(outputRoot: string, directory: string, keepRelativePaths: ReadonlySet<string>): Promise<boolean> {
  let entries;
  try {entries = await fs.readdir(directory, {withFileTypes: true});} catch {return true;}
  let remaining = 0;
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    const relative = path.relative(outputRoot, fullPath).split(path.sep).join("/");
    if (entry.isDirectory()) {
      const childEmpty = await pruneLooseSqlFiles(outputRoot, fullPath, keepRelativePaths);
      if (childEmpty) await fs.rmdir(fullPath);
      else remaining++;
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".sql") && !keepRelativePaths.has(relative)) {
      await fs.unlink(fullPath);
      continue;
    }
    remaining++;
  }
  return remaining === 0;
}

/** Bundles declared plugin SQL statements into one deterministic
 * `data/statements.bundle.json` file while preserving individual per-statement
 * SHA-256 digests and removing loose `.sql` files not listed in `keepPaths`. */
export async function buildStatementsBundle(
  outputDir: string,
  statementInputs: readonly StatementBundleInput[],
  keepRelativePaths: readonly string[],
  sourceRoot: string = outputDir,
  bundleRelativePath: string = "data/statements.bundle.json",
): Promise<StatementsBundleResult | undefined> {
  const keep = new Set(keepRelativePaths);
  const dataDir = path.join(outputDir, "data");
  if (statementInputs.length === 0) {
    await pruneLooseSqlFiles(outputDir, dataDir, keep);
    return undefined;
  }
  const decoder = new TextDecoder("utf-8", {fatal: true, ignoreBOM: true});
  const sqlById = new Map<string, string>();
  const statements: BundledStatementDeclaration[] = [];
  for (const entry of statementInputs) {
    const raw = await fs.readFile(path.join(sourceRoot, entry.path));
    const sql = decoder.decode(raw);
    if (sql.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "") === "" || sql.includes("\0")) {
      throw new Error(`plugin_statement_sql_invalid: ${entry.id} (${entry.path})`);
    }
    if (sqlById.has(entry.id)) throw new Error(`plugin_statement_id_duplicate: ${entry.id}`);
    sqlById.set(entry.id, sql);
    statements.push({
      id: entry.id,
      sha256: sha256(Buffer.from(sql, "utf8")),
      access: entry.access,
      parameters: entry.parameters,
      columns: entry.columns,
    });
  }
  const sortedEntries = [...sqlById.entries()].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
  const bundlePayload = JSON.stringify({formatVersion: 1, statements: Object.fromEntries(sortedEntries)}) + "\n";
  const bundleBytes = Buffer.from(bundlePayload, "utf8");
  const bundleTarget = path.join(outputDir, bundleRelativePath);
  await fs.mkdir(path.dirname(bundleTarget), {recursive: true});
  await fs.writeFile(bundleTarget, bundleBytes);
  await pruneLooseSqlFiles(outputDir, dataDir, keep);
  return {
    statementsBundle: {path: bundleRelativePath, sha256: sha256(bundleBytes)},
    statements,
  };
}
