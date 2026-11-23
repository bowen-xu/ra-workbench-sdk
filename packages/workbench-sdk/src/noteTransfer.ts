import {noteBlockId, type NoteBlockV1, type NoteDocumentV1, type NotePageId} from "@research-assistant/core/notes";

export interface NoteMarkdownImportPreview {
  readonly document: NoteDocumentV1;
  readonly blockCount: number;
  readonly warnings: readonly string[];
}
export interface NoteTransferAsset {
  readonly id: string;
  readonly displayName: string;
  readonly mimeType: string;
}

/** Core conversion/asset mechanics; library traversal remains plugin-owned. */
export const MAX_MARKDOWN_IMPORT_BYTES = 8 * 1024 * 1024;
export async function chooseNoteExportDirectory(): Promise<string | undefined> {return undefined;}
function inline(text: string): NoteBlockV1["content"] {const items: {type: "text"; text: string; styles: readonly ("bold" | "italic" | "underline" | "strike" | "code")[]}[] = []; const pattern = /\*\*([^*]+)\*\*/gu; let cursor = 0; for (const match of text.matchAll(pattern)) {const index = match.index ?? 0; if (index > cursor) items.push({type: "text", text: text.slice(cursor, index), styles: []}); items.push({type: "text", text: match[1]!, styles: ["bold"]}); cursor = index + match[0].length;} if (cursor < text.length) items.push({type: "text", text: text.slice(cursor).replace(/(~~|`)/gu, ""), styles: []}); return {kind: "inline", items: items.length ? items : [{type: "text", text: text.replace(/(~~|`)/gu, ""), styles: []}]};}
export function previewMarkdownImport(pageId: NotePageId, markdown: string): NoteMarkdownImportPreview {
  if (new TextEncoder().encode(markdown).byteLength > MAX_MARKDOWN_IMPORT_BYTES) throw new Error("Markdown 文件不能超过 8 MB");
  const blocks: NoteBlockV1[] = []; let sequence = 0;
  for (const line of markdown.split(/\r?\n/u)) {const value = line.trim(); if (!value) continue; const heading = /^(#{1,6})\s+(.+)$/u.exec(value); const bullet = /^[-*]\s+(.+)$/u.exec(value); const numbered = /^\d+[.)]\s+(.+)$/u.exec(value); const text = heading?.[2] ?? bullet?.[1] ?? numbered?.[1] ?? value; blocks.push({id: noteBlockId(`markdown-import-${++sequence}`), type: heading ? "heading" : bullet ? "bulletListItem" : numbered ? "numberedListItem" : "paragraph", props: heading ? {level: heading[1]!.length} : {}, content: inline(text), children: []});}
  return {document: {schemaVersion: 1, pageId, blocks}, blockCount: blocks.length, warnings: /!\[[^\]]*\]\([^)]*\)/u.test(markdown) ? ["外部图片或附件未复制，已保留为文本说明"] : []};
}
export function safeExportName(value: string): string {const normalized = value.normalize("NFKC").replace(/[\\/:*?"<>|\u0000-\u001f]/gu, "-").replace(/\s+/gu, " ").trim(); return (normalized || "untitled").slice(0, 100);}
export function noteAssetExportPaths(assets: Iterable<NoteTransferAsset>): ReadonlyMap<string, string> {return new Map([...assets].map(asset => [asset.id, `assets/${safeExportName(asset.displayName)}`]));}
export function collectNoteAssets(document: NoteDocumentV1): readonly NoteTransferAsset[] {const result = new Map<string, NoteTransferAsset>(); const visit = (blocks: readonly NoteBlockV1[]): void => {for (const block of blocks) {if (block.content.kind === "asset") result.set(block.content.assetId, {id: block.content.assetId, displayName: block.content.displayName, mimeType: block.content.mimeType}); visit(block.children);}}; visit(document.blocks); return [...result.values()];}
export function noteDocumentToMarkdown(document: NoteDocumentV1, _assetPaths: ReadonlyMap<string, string> = noteAssetExportPaths(collectNoteAssets(document))): string {const visit = (blocks: readonly NoteBlockV1[]): string => blocks.map(block => {const text = block.content.kind === "inline" ? block.content.items.map(item => item.type === "text" ? item.text : "").join("") : block.content.kind === "none" ? "---" : ""; const prefix = block.type === "heading" ? `${"#".repeat(Number(block.props.level ?? 2))} ` : block.type === "bulletListItem" ? "- " : block.type === "numberedListItem" ? "1. " : ""; return `${prefix}${text}${block.children.length ? `\n\n${visit(block.children)}` : ""}`;}).join("\n\n"); return `${visit(document.blocks).trim()}\n`;}
