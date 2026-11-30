import {
  Dialog as AriakitDialog,
  Menu as AriakitMenu,
  MenuButton,
  MenuItem,
  MenuProvider,
  Portal,
  Popover as AriakitPopover,
  Tooltip as AriakitTooltip,
  TooltipAnchor,
  TooltipProvider,
  useMenuContext,
  useMenuStore,
  useTooltipStore,
} from "@ariakit/react";
import {createElement, useLayoutEffect, useState, type ComponentProps, type JSX, type MouseEvent, type ReactElement, type ReactNode, type Ref, type RefObject} from "react";

export type OverlayKind = "surface" | "popup" | "hint";
export interface OverlayPortalProps {readonly children: ReactNode; readonly kind?: OverlayKind;}
export interface ActionMenuProps {
  readonly label: string;
  readonly menuLabel?: string;
  readonly trigger: ReactNode;
  readonly children: ReactNode;
  readonly className: string;
  readonly triggerClassName?: string;
  readonly contentClassName?: string;
  readonly disabled?: boolean;
  readonly hint?: boolean;
  readonly showTitle?: boolean;
  readonly triggerRef?: Ref<HTMLButtonElement>;
  readonly triggerRender?: ReactElement;
  readonly portalElement?: ComponentProps<typeof AriakitMenu>["portalElement"];
  readonly open?: boolean;
  readonly setOpen?: (open: boolean) => void;
  readonly autoFocusOnHide?: NonNullable<ComponentProps<typeof AriakitMenu>["autoFocusOnHide"]>;
  readonly hideOnEscape?: NonNullable<ComponentProps<typeof AriakitMenu>["hideOnEscape"]>;
  readonly placement?: NonNullable<ComponentProps<typeof MenuProvider>>["placement"];
  readonly portal?: boolean;
  readonly keepMounted?: boolean;
}
export interface ControlHintProps {
  readonly children: ReactElement;
  readonly content: ReactNode;
  readonly shortcut?: ReactNode;
  readonly wrap?: boolean;
  readonly preferSidePlacement?: boolean;
  /** Default "top". Without room it moves to the opposite side first. */
  readonly placement?: "top" | "bottom" | "left" | "right";
  readonly tooltipClassName?: string;
}

export const useActionMenuStore = useMenuStore;

/** Public overlay adapter used by every migrated plugin. Ariakit owns focus and dismissal. */
export function ActionMenu(props: ActionMenuProps): JSX.Element {
  const parentMenu = useMenuContext();
  const trigger = createElement(MenuButton, {
    ...(props.triggerRender === undefined ? {} : {render: props.triggerRender}),
    className: props.triggerClassName ?? "action-menu-trigger", ref: props.triggerRef,
    disabled: props.disabled ?? false, "aria-label": props.label,
    ...(props.open === undefined ? {} : {"aria-expanded": props.open}),
  }, props.trigger);
  const button = props.hint || props.showTitle !== false
    ? createElement(ControlHint, {content: props.label, children: trigger})
    : trigger;
  const menu = createElement(AriakitMenu, {
    className: `action-menu ${props.contentClassName ?? ""}`, "aria-label": props.menuLabel ?? props.label,
    unmountOnHide: !(props.keepMounted ?? false), gutter: 6, portal: props.portal ?? false,
    ...(props.portalElement === undefined ? {} : {portalElement: props.portalElement}),
    ...(props.autoFocusOnHide === undefined ? {} : {autoFocusOnHide: props.autoFocusOnHide}),
    ...(props.hideOnEscape === undefined ? {} : {hideOnEscape: props.hideOnEscape}),
  }, props.children);
  return createElement(MenuProvider as any, {
    placement: props.placement ?? (parentMenu ? "right-start" : "bottom-start"),
    ...(props.open === undefined ? {} : {open: props.open}),
    ...(props.setOpen === undefined ? {} : {setOpen: props.setOpen}),
  }, createElement("div", {className: props.className}, button, menu));
}

export function ActionMenuItem({hideOnClick = true, ...props}: ComponentProps<"button"> & {readonly hideOnClick?: boolean}): JSX.Element {
  const store = useMenuContext();
  return store
    ? createElement(MenuItem as any, {store, hideOnClick, disabled: props.disabled ?? false, render: createElement("button", {type: "button", ...props})})
    : createElement("button", {type: "button", ...props});
}

/** Renders a hint without changing the control's layout. */
export function ControlHint({children, content, shortcut, wrap = false, preferSidePlacement = false, placement = preferSidePlacement ? "left" : "top", tooltipClassName}: ControlHintProps): JSX.Element {
  const tooltip = useTooltipStore({placement, timeout: 300, hideTimeout: 0});
  const hasContent = content !== undefined && content !== null && content !== "" && content !== false;
  const hideOnMouseLeave = (event: MouseEvent<HTMLElement>) => {
    if (!event.currentTarget.hasAttribute("data-focus-visible")) tooltip.hide();
  };
  const anchor = createElement(TooltipAnchor, {
    showOnHover: hasContent,
    onFocusVisible: (event: {preventDefault: () => void}) => {if (!hasContent) event.preventDefault();},
    onMouseLeave: hideOnMouseLeave,
    ...(wrap ? {render: createElement("span", {className: "control-hint-anchor"})} : {render: children}),
  }, wrap ? children : undefined);
  const tooltipNode = hasContent ? createElement(AriakitTooltip, {
    unmountOnHide: true, portal: true, gutter: 6, className: `control-hint${tooltipClassName ? ` ${tooltipClassName}` : ""}`,
  }, createElement("span", {className: "control-hint-content"}, content), shortcut ? createElement("kbd", null, shortcut) : null) : null;
  return createElement(TooltipProvider as any, {store: tooltip}, anchor, tooltipNode);
}

export function OverlayPortal({children}: OverlayPortalProps): JSX.Element {
  return createElement(Portal, { ...(typeof document === "undefined" ? {} : {portalElement: document.body}), style: {display: "contents"}}, children);
}

export function useOverlayTarget(_kind: OverlayKind, anchor: RefObject<HTMLElement | null>): HTMLElement {
  const [target] = useState(() => typeof document === "undefined" ? null : document.createElement("div"));
  useLayoutEffect(() => {
    const parent = anchor.current ?? (typeof document === "undefined" ? null : document.body);
    if (!parent || !target) return;
    target.style.display = "contents";
    parent.appendChild(target);
    return () => {target.remove();};
  }, [anchor, target]);
  if (target === null) throw new Error("overlay_target_requires_document");
  return target;
}

export function Dialog(props: ComponentProps<typeof AriakitDialog>): JSX.Element {
  return createElement(AriakitDialog, {...props, ...(props.portal === false ? {} : {portal: true}), "data-overlay-surface": ""});
}
export function Popover(props: ComponentProps<typeof AriakitPopover>): JSX.Element {return createElement(AriakitPopover, props);}
