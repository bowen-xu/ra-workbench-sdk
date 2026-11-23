import {createElement, forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ComponentType, type ForwardRefExoticComponent, type HTMLAttributes, type JSX, type PointerEvent, type Ref, type RefAttributes, type RefObject} from "react";

export type ReorderAxis = "horizontal" | "vertical";
export type ReorderPlacement = "before" | "after" | "inside";
export interface ReorderDrop { readonly source: string; readonly target: string; readonly placement: ReorderPlacement }
export interface ReorderChange {
  readonly source: string;
  readonly target: string;
  readonly after: boolean;
  readonly order: readonly string[];
}
export interface ReorderTreeItem { readonly parentId?: string; readonly depth: number; readonly canNest: boolean }
export interface PointerReorderOptions {
  readonly presentation?: "displacement" | "indicator";
  readonly treeItem?: (id: string) => ReorderTreeItem;
  readonly canDrop?: (drop: ReorderDrop) => boolean;
  readonly onDrop?: (drop: ReorderDrop) => void | Promise<void>;
  readonly ids: readonly string[];
  readonly axis?: ReorderAxis;
  readonly disabled?: boolean;
  readonly scrollContainer?: RefObject<HTMLElement | null>;
  readonly onReorder?: (change: ReorderChange) => void | boolean | Promise<void | boolean>;
}
export interface ReorderPreview {
  readonly id: string;
  readonly target: string;
  readonly placement?: ReorderPlacement | undefined;
  readonly offsets: ReadonlyMap<string, number>;
}
export interface PointerReorder {
  readonly rows: RefObject<Map<string, HTMLElement>>;
  readonly drag: ReorderPreview | undefined;
  readonly order: readonly string[];
  readonly pending: boolean;
  offsetFor(id: string): number;
  start(id: string, event: PointerEvent<HTMLElement>): void;
  consumeClick(): boolean;
}
export interface ReorderGroupProps extends HTMLAttributes<HTMLElement> {
  readonly as?: "div" | "ol";
  readonly motion?: "default" | "none";
  readonly axis?: ReorderAxis;
  readonly order: readonly string[];
  readonly dragging?: boolean;
  readonly containerRef?: RefObject<HTMLElement | null>;
}
export interface ReorderItemProps extends HTMLAttributes<HTMLElement> {
  readonly as?: "div" | "li";
  readonly ref?: Ref<HTMLElement>;
  readonly itemId: string;
  readonly axis?: ReorderAxis;
  readonly dragging?: boolean;
  readonly offset?: number;
  readonly fixed?: boolean;
}

/** Core retains the real gesture owner and motion implementation. */
export function usePointerReorder(options: PointerReorderOptions): PointerReorder {
  const rows = useRef(new Map<string, HTMLElement>()), [drag, setDrag] = useState<ReorderPreview | undefined>(), dragRef = useRef<ReorderPreview | undefined>(undefined), [order, setOrder] = useState(options.ids);
  useEffect(() => {setOrder(previous => previous.length === options.ids.length && previous.every((id, index) => id === options.ids[index]) ? previous : options.ids);}, [options.ids]);
  const pending = false;
  const start = (id: string, event: PointerEvent<HTMLElement>) => {
    if (options.disabled) return; const source = rows.current.get(id); if (!source) return;
    const update = (current: PointerEvent | globalThis.PointerEvent) => {const target = [...rows.current.entries()].find(([other, row]) => other !== id && current.clientY < row.getBoundingClientRect().top + row.getBoundingClientRect().height / 2); const targetId = target?.[0] ?? options.ids[options.ids.length - 1]; if (targetId) {const next = {id, target: targetId, placement: "before" as const, offsets: new Map<string, number>()}; source.style.setProperty("--reorder-y", `${target?.[1].getBoundingClientRect().top ?? 0}px`); dragRef.current = next; setDrag(next);}};
    const finish = () => {window.removeEventListener("pointermove", update); window.removeEventListener("pointerup", finish); const current = dragRef.current; dragRef.current = undefined; setDrag(undefined); if (current && current.target !== id) {const from = order.indexOf(id), to = order.indexOf(current.target); const next = [...order]; if (from >= 0 && to >= 0) {next.splice(from, 1); next.splice(to, 0, id); const result = options.onReorder?.({source: id, target: current.target, after: false, order: next}); if (result !== false) setOrder(next);}}};
    update(event.nativeEvent); window.addEventListener("pointermove", update); window.addEventListener("pointerup", finish, {once: true});
  };
  const offsetFor = (_id: string): number => 0;
  return {rows, drag, order, pending, offsetFor, start, consumeClick: () => false};
}
/** Class internals are deliberately absent from the component contract. */
export const ReorderGroup: ComponentType<ReorderGroupProps> = ({as = "div", order, dragging, children, ...props}) => createElement(as, { ...props, className: `reorder-group${props.className ? ` ${props.className}` : ""}`, "data-reorder-order": order.join(","), "data-reordering": dragging ? "true" : undefined}, children);
export function ReorderItem({as = "div", itemId, dragging, offset = 0, fixed: _fixed, children, ...props}: ReorderItemProps): JSX.Element {return createElement(as, {...props, "data-reorder-id": itemId, className: `reorder-item${dragging ? " is-dragging" : ""}${props.className ? ` ${props.className}` : ""}`, style: {...props.style, transform: offset ? `translateY(${offset}px)` : undefined}}, children);}
export type ReorderableListRowProps = Omit<ReorderItemProps, "as"> & {readonly dropTarget?: boolean};
export type ReorderDragHandleProps = ComponentPropsWithoutRef<"button"> & {readonly compact?: boolean};
export function ReorderableListRow({itemId, dropTarget, ...props}: ReorderableListRowProps): JSX.Element {return createElement(ReorderItem as any, {...props, itemId, "data-reorder-drop-target": dropTarget ? "true" : undefined});}
export const ReorderDragHandle: ForwardRefExoticComponent<ReorderDragHandleProps & RefAttributes<HTMLButtonElement>> = forwardRef<HTMLButtonElement, ReorderDragHandleProps>((props, ref) => createElement("button", {type: "button", ...props, ref, className: `reorder-drag-handle${props.compact ? " compact" : ""}${props.className ? ` ${props.className}` : ""}`}));
