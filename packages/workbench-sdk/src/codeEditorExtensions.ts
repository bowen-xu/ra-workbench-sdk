import {autocompletion} from "@codemirror/autocomplete";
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
export function virtualCompletion(config: NonNullable<Parameters<typeof autocompletion>[0]>): Extension {return autocompletion({...config, icons: false} as NonNullable<Parameters<typeof autocompletion>[0]>);}
