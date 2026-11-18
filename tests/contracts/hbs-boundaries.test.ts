import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { SyntaxKind } from "typescript/unstable/ast";
import { createScanner } from "typescript/unstable/ast/scanner";

function runtimeAccesses(source: string): string[] {
  const scanner = createScanner(true, undefined, source);
  const tokens: {kind: SyntaxKind; text: string}[] = [];
  const templateBraces: number[] = [];
  for (let kind = scanner.scan(); kind !== SyntaxKind.EndOfFile; kind = scanner.scan()) {
    if (kind === SyntaxKind.TemplateHead) templateBraces.push(0);
    else if (templateBraces.length > 0) {
      const depth = templateBraces[templateBraces.length - 1]!;
      if (kind === SyntaxKind.OpenBraceToken) templateBraces[templateBraces.length - 1] = depth + 1;
      else if (kind === SyntaxKind.CloseBraceToken) {
        if (depth > 0) templateBraces[templateBraces.length - 1] = depth - 1;
        else {
          kind = scanner.reScanTemplateToken(false);
          if (kind === SyntaxKind.TemplateTail) templateBraces.pop();
        }
      }
    }
    tokens.push({kind, text: scanner.getTokenValue()});
  }
  const accesses: string[] = [];
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index]!;
    const next = tokens[index + 1];
    if (token.kind !== SyntaxKind.Identifier
      || (next?.kind !== SyntaxKind.DotToken && next?.kind !== SyntaxKind.QuestionDotToken)) continue;
    if (["window", "document", "localStorage"].includes(token.text)
      || token.text === "crypto" && tokens[index + 2]?.text === "randomUUID") accesses.push(token.text);
  }
  return accesses;
}

it("keeps reusable HBS independent of the experiment and runtime/editor frameworks", () => {
  for (const name of readdirSync("packages/core/src/hbs", { recursive: true }).filter(name => typeof name === "string" && name.endsWith(".ts") && !name.endsWith(".test.ts"))) {
    const source = readFileSync(`packages/core/src/hbs/${name}`, "utf8");
    expect(source).not.toMatch(/from ["'][^"']*(?:experiments|@codemirror|react|tauri|node:)/u);
    expect(runtimeAccesses(source), name).toEqual([]);
  }
  for (const name of readdirSync("packages/data/src/hbs").filter(name => !name.includes(".test."))) {
    expect(readFileSync(`packages/data/src/hbs/${name}`, "utf8")).not.toMatch(/from ["'][^"']*experiments/u);
  }
});

it("distinguishes ESM paths and inert strings from actual runtime access", () => {
  expect(runtimeAccesses(`import type {Document} from "./document.js";
    const text = "window.location"; // document.body
    const template = \`localStorage.getItem\`; /* crypto.randomUUID() */`)).toEqual([]);
  expect(runtimeAccesses(`window.location; document /* retained comment */ .body;
    localStorage?.getItem("key"); crypto . randomUUID();`)).toEqual(["window", "document", "localStorage", "crypto"]);
  expect(runtimeAccesses('const text = `outer ${`inner ${document.body}`} ${window.location}`;')).toEqual(["document", "window"]);
});

it("prevents business hosts from importing the frozen experiment", () => {
  const visit = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (entry.isDirectory()) { if (entry.name !== "experiments") visit(path); }
      else if (/\.tsx?$/u.test(entry.name) && !entry.name.includes(".test.")) {
        expect(readFileSync(path, "utf8"), path).not.toMatch(/(?:from\s*|import\s*\()\s*["'][^"']*(?:experiments\/sync-model|references\/projects\/bowen-xu-hbs-sync-model)/u);
      }
    }
  };
  visit("packages/core/src"); visit("packages/data/src");
});
