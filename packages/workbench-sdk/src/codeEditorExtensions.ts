import {autocompletion, type Completion} from "@codemirror/autocomplete";
import {StreamLanguage} from "@codemirror/language";
import {closeSearchPanel, findNext, findPrevious, getSearchQuery, replaceAll, replaceNext, SearchQuery, setSearchQuery} from "@codemirror/search";
import {StateField, StateEffect, type EditorState, type Extension} from "@codemirror/state";
import {EditorView, type Panel} from "@codemirror/view";
import {stex} from "@codemirror/legacy-modes/mode/stex";

/** Extensions attach to the original host-owned CodeMirror instance. */
export interface SearchRange {readonly from: number; readonly to: number}
export const setSearchScope = StateEffect.define<readonly SearchRange[] | null>();
export const editorSearchScope = StateField.define<readonly SearchRange[] | null>({create: () => null, update(value, transaction) {
  for (const effect of transaction.effects) if (effect.is(setSearchScope)) return effect.value;
  return value?.map(range => ({from: transaction.changes.mapPos(range.from, -1), to: transaction.changes.mapPos(range.to, 1)})) ?? null;
}});
export const inSearchScope = (_match: string, state: EditorState, from: number, to: number): boolean => {
  const ranges = state.field(editorSearchScope, false); return !ranges || ranges.some(range => from >= range.from && to <= range.to);
};
export function createEditorSearchPanel(view: EditorView): Panel {
  const doc = view.dom.ownerDocument;
  const dom = doc.createElement("div"); dom.className = "text-search-panel"; dom.setAttribute("role", "search"); dom.setAttribute("aria-label", "当前文件查找替换");
  const search = input(doc, "查找内容", "查找（↑↓ 查看历史）"), replacement = input(doc, "替换为", "替换为");
  const query = getSearchQuery(view.state); search.value = query.search; replacement.value = query.replace;
  const status = doc.createElement("span"); status.className = "editor-search-status"; status.setAttribute("role", "status");
  const caseSensitive = toggle(doc, "区分大小写", "Aa", query.caseSensitive);
  const wholeWord = toggle(doc, "全词匹配", "ab", query.wholeWord); const regexp = toggle(doc, "正则表达式", ".*", query.regexp);
  const previous = button(doc, "上一项", () => {commit(); findPrevious(view);}), next = button(doc, "下一项", () => {commit(); findNext(view);});
  const close = button(doc, "关闭查找", () => {closeSearchPanel(view); view.focus();});
  const replace = button(doc, "替换", () => {commit(); replaceNext(view);});
  const replaceEvery = button(doc, "全部替换", () => {commit(); replaceAll(view);});
  const expand = button(doc, "展开替换", () => {replaceRow.hidden = !replaceRow.hidden; expand.setAttribute("aria-expanded", String(!replaceRow.hidden));}); expand.setAttribute("aria-expanded", "false");
  const field = doc.createElement("div"); field.className = "text-search-field"; field.append(search, caseSensitive, wholeWord, regexp);
  const searchRow = doc.createElement("div"); searchRow.className = "editor-find-row"; searchRow.append(field, status, previous, next, close);
  const replaceField = doc.createElement("div"); replaceField.className = "text-search-field"; replaceField.append(replacement);
  const replaceActions = doc.createElement("div"); replaceActions.className = "editor-replace-actions"; replaceActions.append(replace, replaceEvery);
  const replaceRow = doc.createElement("div"); replaceRow.className = "editor-replace-row"; replaceRow.hidden = true; replaceRow.append(replaceField, replaceActions);
  dom.append(expand, searchRow, replaceRow);
  function commit(): void {
    const current = getSearchQuery(view.state);
    view.dispatch({effects: setSearchQuery.of(new SearchQuery({search: search.value, replace: replacement.value, literal: regexp.getAttribute("aria-pressed") !== "true",
      caseSensitive: caseSensitive.getAttribute("aria-pressed") === "true", wholeWord: wholeWord.getAttribute("aria-pressed") === "true",
      regexp: regexp.getAttribute("aria-pressed") === "true", ...(current.test === undefined ? {} : {test: current.test})}))});
    refresh();
  }
  function matches(): number {const current = getSearchQuery(view.state); if (!current.valid || !current.search) return 0; const cursor = current.getCursor(view.state); let count = 0; for (let match = cursor.next(); !match.done && count <= 10000; match = cursor.next()) count++; return count;}
  function refresh(): void {const current = getSearchQuery(view.state), count = matches(); status.textContent = current.search && !current.valid ? "正则表达式无效" : count ? `? / ${count}` : "无结果"; search.setAttribute("aria-invalid", String(!!current.search && !current.valid)); previous.disabled = next.disabled = replace.disabled = replaceEvery.disabled = !count || view.state.readOnly;}
  search.addEventListener("input", () => {commit(); if (search.value && getSearchQuery(view.state).valid) findNext(view);}); replacement.addEventListener("input", commit);
  caseSensitive.addEventListener("click", commit); wholeWord.addEventListener("click", commit); regexp.addEventListener("click", commit);
  refresh();
  return {dom, top: true, mount: () => queueMicrotask(() => {if (dom.isConnected) search.focus();}), destroy: () => undefined, update: update => {if (update.docChanged || update.selectionSet || update.transactions.some(transaction => transaction.effects.length)) refresh();}};
}
function input(doc: Document, label: string, placeholder: string): HTMLInputElement {const element = doc.createElement("input"); element.type = "search"; element.setAttribute("aria-label", label); element.placeholder = placeholder; return element;}
function button(doc: Document, label: string, run: () => void): HTMLButtonElement {const element = doc.createElement("button"); element.type = "button"; element.setAttribute("aria-label", label); element.addEventListener("click", run); element.textContent = label; return element;}
function toggle(doc: Document, label: string, text: string, active: boolean): HTMLButtonElement {const element = button(doc, label, () => {element.setAttribute("aria-pressed", String(element.getAttribute("aria-pressed") !== "true"));}); element.textContent = text; element.setAttribute("aria-pressed", String(active)); return element;}
// `@codemirror/legacy-modes` can resolve a second compatible language package
// in an embedding workspace. The runtime contract is the StreamParser shape;
// bridge the duplicate private `StringStream` type here rather than leaking
// the host's dependency tree into the public SDK declarations.
export function latexLanguage(): Extension {
  return StreamLanguage.define(stex as unknown as Parameters<typeof StreamLanguage.define>[0]);
}
function completionIcon(completion: Completion, _state: EditorState, view: EditorView): HTMLElement {
  const doc = view.dom.ownerDocument, icon = doc.createElement("span");
  icon.className = "cm-completionIcon editor-completion-icon"; icon.setAttribute("aria-hidden", "true");
  const svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [name, value] of Object.entries({viewBox: "0 0 24 24", width: "1em", height: "1em", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", focusable: "false"})) svg.setAttribute(name, value);
  const types = completion.type?.split(/\s+/u) ?? [];
  const paths = types.some(type => type === "function" || type === "method")
    ? ["M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1", "M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"]
    : types.some(type => type === "keyword" || type === "variable" || type === "constant")
      ? ["M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"]
      : ["M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z", "M14 2v5a1 1 0 0 0 1 1h5", "M10 9H8", "M16 13H8", "M16 17H8"];
  for (const d of paths) {const path = doc.createElementNS("http://www.w3.org/2000/svg", "path"); path.setAttribute("d", d); svg.append(path);}
  icon.append(svg); return icon;
}
export function virtualCompletion(config: NonNullable<Parameters<typeof autocompletion>[0]>): Extension {
  const options = {...config, virtualize: true, icons: false,
    addToOptions: [...(config.addToOptions ?? []), ...(config.icons === false ? [] : [{position: 20, render: completionIcon}])],
  } as unknown as NonNullable<Parameters<typeof autocompletion>[0]>;
  return autocompletion(options);
}
