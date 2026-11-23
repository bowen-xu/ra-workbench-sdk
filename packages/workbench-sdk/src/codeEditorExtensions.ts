import {autocompletion, type Completion} from "@codemirror/autocomplete";
import {StreamLanguage} from "@codemirror/language";
import {SearchQuery, findNext, getSearchQuery, setSearchQuery} from "@codemirror/search";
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
  const input = document.createElement("input"); input.type = "search"; input.setAttribute("aria-label", "查找内容"); input.value = getSearchQuery(view.state).search;
  const close = document.createElement("button"); close.type = "button"; close.textContent = "关闭"; close.addEventListener("click", () => {view.dispatch({effects: setSearchQuery.of(new SearchQuery({search: input.value, literal: true}))}); view.focus();});
  input.addEventListener("input", () => {view.dispatch({effects: setSearchQuery.of(new SearchQuery({search: input.value, literal: true}))}); if (input.value) findNext(view);});
  const dom = document.createElement("div"); dom.className = "text-search-panel"; dom.setAttribute("role", "search"); dom.append(input, close);
  return {dom, top: true, mount: () => input.focus(), destroy: () => undefined, update: () => {input.value = getSearchQuery(view.state).search;}};
}
export function latexLanguage(): Extension {return StreamLanguage.define(stex);}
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
