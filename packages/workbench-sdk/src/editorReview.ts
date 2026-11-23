import {invertedEffects, isolateHistory} from "@codemirror/commands";
import {diff, getChunks, getOriginalDoc, originalDocChangeEffect, updateOriginalDoc} from "@codemirror/merge";
import {ChangeSet, EditorState, StateField, Facet, Text, Transaction, type ChangeSpec, type Extension, type TransactionSpec} from "@codemirror/state";
import {Decoration, type DecorationSet, EditorView, WidgetType} from "@codemirror/view";
import {resolveReviewDocument, shouldSynchronizeReviewBaseline, type ReviewDocumentAdapter, type ReviewOrigin} from "@research-assistant/core/document-review";
import {createElement} from "react";
import type {JSX, ReactNode} from "react";
import type {EditorDiffHighlightAppearance} from "./hbs.js";

export type {EditorDiffHighlightAppearance} from "./hbs.js";

/** Presentation and transaction planning use the host's original editor history. */
export function EditorDiffControls(props: {
  readonly count: number;
  readonly active: number;
  readonly disabled?: boolean;
  readonly showBulk?: boolean;
  readonly onMove: (direction: "previous" | "next") => void;
  readonly onResolve: (action: "keep" | "undo", scope: "current" | "all") => void;
}): JSX.Element | null {
  if (!props.count) return null;
  return createElement("div", {className: "editor-diff-controls", role: "toolbar", "aria-label": "编辑变更"},
    createElement("button", {type: "button", disabled: props.disabled, "aria-label": "上一处变更", onClick: () => props.onMove("previous")}, "上一处"),
    createElement("span", {"aria-label": "当前变更位置"}, `${Math.min(props.count, Math.max(1, props.active))}/${props.count}`),
    createElement("button", {type: "button", disabled: props.disabled, "aria-label": "下一处变更", onClick: () => props.onMove("next")}, "下一处"),
    createElement("button", {type: "button", disabled: props.disabled, "aria-label": "应用当前变更", onClick: () => props.onResolve("keep", "current")}, "应用当前变更"),
    createElement("button", {type: "button", disabled: props.disabled, "aria-label": "撤销当前变更", onClick: () => props.onResolve("undo", "current")}, "撤销当前变更"),
    props.showBulk === false ? null : createElement("button", {type: "button", disabled: props.disabled, "aria-label": "Keep all", onClick: () => props.onResolve("keep", "all")}, "Keep all"),
    props.showBulk === false ? null : createElement("button", {type: "button", disabled: props.disabled, "aria-label": "Undo all", onClick: () => props.onResolve("undo", "all")}, "Undo all"));
}
export function EditorDiffHighlight(props: {
  readonly appearance?: EditorDiffHighlightAppearance | undefined;
  readonly children: ReactNode;
}): JSX.Element {return props.children as JSX.Element;}
type ResolveChunk = (view: EditorView, position: number, action: "keep" | "undo") => void;
class ChunkActions extends WidgetType {
  constructor(readonly position: number, readonly number: number, readonly resolve: ResolveChunk, readonly disabled: boolean,
    readonly numbered: boolean, readonly labels?: {readonly undo?: string; readonly keep?: string}) {super();}
  override eq(other: ChunkActions): boolean {return this.position === other.position && this.number === other.number && this.disabled === other.disabled && this.numbered === other.numbered
    && this.labels?.undo === other.labels?.undo && this.labels?.keep === other.labels?.keep;}
  override toDOM(view: EditorView): HTMLElement {
    const dom = view.dom.ownerDocument.createElement("span"); dom.className = "editor-diff-chunk-actions";
    const actions = [
      ["keep", this.labels?.keep ?? "应用", "应用当前变更", `保留第 ${this.number} 处变更`],
      ["undo", this.labels?.undo ?? "撤销", "撤销当前变更", `撤销第 ${this.number} 处变更`],
    ] as const;
    for (const [action, label, _generic, numbered] of actions) {
      const button = view.dom.ownerDocument.createElement("button"); button.type = "button"; button.textContent = label;
      button.setAttribute("aria-label", numbered); button.disabled = this.disabled;
      button.addEventListener("click", () => this.resolve(view, this.position, action)); dom.append(button);
    }
    return dom;
  }
  override ignoreEvent(): boolean {return true;}
}
export function chunkActionDecorations(
  resolve: (view: EditorView, position: number, action: "keep" | "undo") => void,
  disabled?: boolean,
  incoming: readonly {readonly from: number; readonly to: number}[] = [],
  labels?: {readonly undo?: string; readonly keep?: string},
): StateField<DecorationSet> {const build = (state: EditorState): DecorationSet => {const chunks = getChunks(state)?.chunks ?? []; return Decoration.set(chunks.flatMap((chunk, index) => incoming.some(group => group.from === chunk.fromB && group.to === Math.min(state.doc.length, chunk.toB)) ? [] : [Decoration.widget({widget: new ChunkActions(chunk.fromB, index + 1, resolve, disabled ?? false, true, labels), block: true, side: 1}).range(chunk.endB)]), true);}; return StateField.define<DecorationSet>({create: build, update: (decorations, transaction) => getChunks(transaction.startState)?.chunks !== getChunks(transaction.state)?.chunks ? build(transaction.state) : decorations, provide: field => EditorView.decorations.from(field)});}
interface TextRange {readonly from: number; readonly to: number}
const textReviewAdapter: ReviewDocumentAdapter<Text, TextRange> = {equal: (a, b) => a.eq(b), replace(target, targetRange, source, sourceRange) {let insert = source.slice(sourceRange.from, Math.max(sourceRange.from, sourceRange.to - 1)); if (sourceRange.from !== sourceRange.to && targetRange.to <= target.length) insert = insert.append(Text.of(["", ""])); return ChangeSet.of({from: targetRange.from, to: Math.min(target.length, targetRange.to), insert}, target.length).apply(target);}};
export function textChanges(before: string, after: string): ChangeSet {return ChangeSet.of(diff(before, after, {scanLimit: 1000, timeout: 50}).map(change => ({from: change.fromA, to: change.toA, insert: Text.of(after.slice(change.fromB, change.toB).split("\n"))})), before.length);}
export function resolveTextChunk(view: EditorView, position: number, action: "keep" | "undo"): boolean {if (view.state.readOnly || view.composing) return false; const transaction = textChunkResolution(view.state, position, action); if (!transaction) return false; view.dispatch(transaction); return true;}
function textChunkResolution(state: EditorState, position: number, action: "keep" | "undo"): TransactionSpec | null {if (state.readOnly) return null; const chunk = getChunks(state)?.chunks.find(candidate => candidate.fromB <= position && position <= candidate.endB); if (!chunk) return null; const original = getOriginalDoc(state), next = resolveReviewDocument({content: state.doc, reviewBaseline: original}, action, textReviewAdapter, {baseline: {from: chunk.fromA, to: chunk.toA}, current: {from: chunk.fromB, to: chunk.toB}}), changes = action === "keep" ? textChanges(original.toString(), next.reviewBaseline.toString()) : textChanges(state.doc.toString(), next.content.toString()); return {...(action === "keep" ? {effects: originalDocChangeEffect(state, changes)} : {changes}), annotations: [isolateHistory.of("full"), Transaction.userEvent.of(`review.${action}`)]};}
export function resolveTextDiff(view: EditorView, action: "keep" | "undo"): boolean {if (view.composing) return false; const transaction = textDiffResolution(view.state, action); if (!transaction) return false; view.dispatch(transaction); return true;}
export function textDiffResolution(state: EditorState, action: "keep" | "undo"): TransactionSpec | null {if (state.readOnly) return null; const original = getOriginalDoc(state).toString(), current = state.doc.toString(); if (original === current) return null; const next = resolveReviewDocument({content: state.doc, reviewBaseline: getOriginalDoc(state)}, action, textReviewAdapter); return {...(action === "keep" ? {effects: originalDocChangeEffect(state, textChanges(original, next.reviewBaseline.toString()))} : {changes: textChanges(current, next.content.toString())}), annotations: [isolateHistory.of("full"), Transaction.userEvent.of(`review.${action}`)]};}
export const hostReviewHistory = Facet.define<boolean, boolean>({combine: values => values.some(Boolean)});
export const textReviewBaseline: Extension[] = [
  invertedEffects.of(transaction => {
    if (transaction.startState.facet(hostReviewHistory)) return [];
    const effect = transaction.effects.find(candidate => candidate.is(updateOriginalDoc));
    if (!effect) return [];
    const original = getOriginalDoc(transaction.startState);
    return [updateOriginalDoc.of({doc: original, changes: effect.value.changes.invert(original)})];
  }),
  EditorState.transactionExtender.of(transaction => {
    if (transaction.isUserEvent("accept") || transaction.isUserEvent("revert")) return {annotations: isolateHistory.of("full")};
    const origin: ReviewOrigin = transaction.isUserEvent("input.agent") ? "agent" : (["review", "undo", "redo", "restore"] as const).find(event => transaction.isUserEvent(event)) ?? "manual";
    if (!shouldSynchronizeReviewBaseline(origin, transaction.docChanged, transaction.effects.some(effect => effect.is(updateOriginalDoc)))) return null;
    const original = getOriginalDoc(transaction.startState), chunks = getChunks(transaction.startState)?.chunks ?? [], originalChanges: ChangeSpec[] = [];
    const map = (position: number, side: "start" | "end"): number => {let delta = 0; for (const chunk of chunks) {if (position < chunk.fromB || position === chunk.fromB && side === "end") break; if (position < chunk.toB) return Math.min(original.length, side === "end" ? chunk.fromA : chunk.toA); delta += (chunk.toB - chunk.fromB) - (chunk.toA - chunk.fromA);} return Math.min(original.length, Math.max(0, position - delta));};
    transaction.changes.iterChanges((from, to, _newFrom, _newTo, insert) => {let cursor = from; const remove = (start: number, end: number): void => {if (start < end) originalChanges.push({from: map(start, "start"), to: map(end, "end")});}; for (const chunk of chunks) {const end = Math.min(transaction.startState.doc.length, chunk.toB); if (end <= cursor || chunk.fromB >= to) continue; remove(cursor, Math.min(to, chunk.fromB)); cursor = Math.max(cursor, end);} remove(cursor, to); const inside = chunks.some(chunk => from >= chunk.fromB && from <= chunk.endB); if (insert.length && !inside) originalChanges.push({from: map(from, "start"), insert});});
    return originalChanges.length ? {effects: originalDocChangeEffect(transaction.startState, ChangeSet.of(originalChanges, original.length))} : null;
  }),
];
