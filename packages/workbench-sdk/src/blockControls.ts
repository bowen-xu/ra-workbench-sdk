import {createContext, createElement, forwardRef, useContext, useRef, type ComponentProps, type ComponentPropsWithoutRef, type ForwardRefExoticComponent, type JSX, type ReactNode, type RefObject, type RefAttributes} from "react";
import {ActionMenu, ActionMenuItem, type ActionMenuProps} from "./overlay.js";

export interface BlockDragDom {
  readonly outerSelector: string; readonly contentSelector: string;
  readonly owns: (root: HTMLElement, hit: Element) => boolean;
  readonly contentId: (root: HTMLElement, content: HTMLElement, includeFixed?: boolean) => string | undefined;
  readonly idOf: (outer: HTMLElement) => string | undefined; readonly fixed: (content: HTMLElement) => boolean;
  readonly attached: (content: HTMLElement) => boolean; readonly middlePlacement?: (content: HTMLElement) => "before" | "after" | "inside";
  readonly scope: (root: HTMLElement) => {readonly instance: string; readonly selector: string} | undefined;
  readonly rowSelector: (id: string) => string;
}
export interface BlockDropTarget {readonly blockId: string; readonly placement: "before" | "after" | "inside"; readonly line: {readonly left: number; readonly top: number; readonly width: number}; readonly targetRect?: {readonly left: number; readonly top: number; readonly width: number; readonly height: number};}
export interface BlockDragCallbacks {readonly blockCount?: number; readonly sourceIds?: readonly string[]; readonly canDrop: (target: BlockDropTarget) => boolean; readonly move: (target: BlockDropTarget) => void; readonly onActivate: () => void; readonly onFinish: (result: {readonly click: boolean}) => void;}

const RootContext = createContext<RefObject<HTMLElement | null> | null>(null);

export function BlockControlsProvider({root, children}: {readonly root: RefObject<HTMLElement | null>; readonly dom: BlockDragDom; readonly children: ReactNode}): JSX.Element {
  return createElement(RootContext.Provider, {value: root}, children);
}
export function FloatingBlockControls({blockId, label, children}: {readonly blockId: string; readonly label: string; readonly children: ReactNode}): JSX.Element {
  return createElement("div", {"aria-label": label, "data-block-controls-surface": "true", "data-block-id": blockId, className: "block-controls"}, children);
}
export function NoteActionMenu(props: ActionMenuProps): JSX.Element {return createElement(ActionMenu, props);}
export function NoteActionMenuItem(props: ComponentProps<typeof ActionMenuItem>): JSX.Element {return createElement(ActionMenuItem, props);}

export const BlockAddButton: ForwardRefExoticComponent<ComponentPropsWithoutRef<"button"> & RefAttributes<HTMLButtonElement>> = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<"button">>((props, ref) => createElement("button", {type: "button", ...props, ref, "aria-label": props["aria-label"] ?? "添加块"}));
export const BlockDragButton: ForwardRefExoticComponent<ComponentPropsWithoutRef<"button"> & RefAttributes<HTMLButtonElement>> = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<"button">>((props, ref) => createElement("button", {type: "button", ...props, ref, "aria-label": props["aria-label"] ?? "拖动块"}));
export function useBlockControlsRoot(): RefObject<HTMLElement | null> {return useContext(RootContext) ?? useRef<HTMLElement | null>(null);}
export function startBlockPointerDrag(_source: HTMLElement, _editor: HTMLElement, _initial: PointerEvent, callbacks: BlockDragCallbacks, _dom?: BlockDragDom): () => void {callbacks.onActivate(); return () => callbacks.onFinish({click: false});}
export function getEditorScrollContainer(editor: HTMLElement): HTMLElement | null {return editor.closest<HTMLElement>("[data-scroll-container]") ?? editor.parentElement;}
export function useBlockDragAutoScroll(): {readonly start: (container: HTMLElement) => void; readonly stop: () => void} {return {start: () => undefined, stop: () => undefined};}
