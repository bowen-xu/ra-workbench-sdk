import {confirmableContentTrustIds, nextPendingContentTrustNode, summarizeContentTrust, type ContentTrustNode, type ContentTrustStatus} from "@research-assistant/core/content-trust";
import type {CitationStyle} from "@research-assistant/core/citation";
import {createElement, type ComponentPropsWithRef, type ElementType, type JSX, type ReactNode, type Ref} from "react";
import {ControlHint} from "./overlay.js";

export const CONTENT_TRUST_LABELS: Readonly<Record<ContentTrustStatus, string>> = {
  untrusted: "不可信：AI 生成，尚未人工确认", reviewable: "较可信：自动提取或人工编辑，尚未确认",
  trusted: "可信：已经人工确认", neutral: "无可审查内容",
};
export interface ContentTrustIndicatorProps {
  readonly status: ContentTrustStatus; readonly subjectLabel?: string; readonly statusLabel?: string;
  readonly onActivate?: (() => void) | undefined; readonly size?: "small" | "medium";
  readonly showLabel?: boolean; readonly showHint?: boolean; readonly className?: string;
}
export interface ContentTrustGroupControlsProps {
  readonly tree: ContentTrustNode; readonly currentId?: string | undefined;
  readonly onConfirmPending?: ((ids: readonly string[]) => void) | undefined;
  readonly onNavigate?: ((node: ContentTrustNode) => void) | undefined;
  readonly compact?: boolean; readonly hideResolvedIndicator?: boolean;
}

export function ContentTrustIndicator({status, subjectLabel, statusLabel: suppliedLabel, onActivate, size = "medium", showLabel = false, showHint = true, className = ""}: ContentTrustIndicatorProps): JSX.Element {
  const statusLabel = suppliedLabel ?? CONTENT_TRUST_LABELS[status];
  const accessibleLabel = subjectLabel === undefined ? statusLabel : `${subjectLabel}：${statusLabel}`;
  const classes = `content-trust-indicator ${status} ${size} ${showLabel ? "with-label" : ""} ${className}`.trim();
  const contents = createElement("span", {"aria-hidden": true, className: "content-trust-dot"});
  const control = onActivate === undefined
    ? createElement("span", {"aria-label": accessibleLabel, className: classes, role: "img"}, contents, showLabel ? createElement("span", {className: "content-trust-label"}, statusLabel) : null)
    : createElement("button", {"aria-label": accessibleLabel, className: classes, onClick: onActivate, type: "button"}, contents, showLabel ? createElement("span", {className: "content-trust-label"}, statusLabel) : null);
  return createElement(ControlHint, {content: showHint ? accessibleLabel : undefined, children: control});
}

export function ContentTrustGroupControls({tree, currentId, onConfirmPending, onNavigate, compact = false, hideResolvedIndicator = false}: ContentTrustGroupControlsProps): JSX.Element {
  const summary = summarizeContentTrust(tree), ids = confirmableContentTrustIds(tree), next = nextPendingContentTrustNode(tree, currentId);
  return createElement("div", {"aria-label": `${tree.label}可信状态操作`, className: `content-trust-group-controls ${compact ? "compact" : ""}`},
    (!hideResolvedIndicator || summary.status === "untrusted" || summary.status === "reviewable") ? createElement(ContentTrustIndicator, {showLabel: !compact, status: summary.status, subjectLabel: tree.label}) : null,
    !compact && summary.pendingCount > 0 ? createElement("span", {className: "content-trust-counts"}, summary.untrustedCount > 0 ? createElement("span", null, `红 ${summary.untrustedCount}`) : null, summary.reviewableCount > 0 ? createElement("span", null, `黄 ${summary.reviewableCount}`) : null) : null,
    next !== undefined && onNavigate !== undefined ? createElement("button", {className: "content-trust-text-action", onClick: () => onNavigate(next), type: "button"}, "下一个待确认") : null,
    ids.length > 0 && onConfirmPending !== undefined ? createElement("button", {className: "content-trust-text-action primary", onClick: () => onConfirmPending(ids), type: "button"}, `确认本组（${ids.length}）`) : null,
  );
}

export function CitationStyleSelect({value, onChange}: {readonly value: CitationStyle; readonly onChange: (value: CitationStyle) => void}): JSX.Element {
  return createElement("label", {className: "citation-style-select"}, "引用样式", createElement("select", {value, onChange: event => onChange((event.currentTarget as HTMLSelectElement).value as CitationStyle)},
    createElement("option", {value: "apa"}, "APA"), createElement("option", {value: "nature"}, "Nature"), createElement("option", {value: "ieee"}, "IEEE")));
}

export function MouseLeftShortcut({modifier}: {readonly modifier: "⌘" | "⌥"}): JSX.Element {return createElement("kbd", null, `${modifier} + 点击`);}

export function InlineReference<T extends ElementType = "span">({as, label, icon, truncate = true, tone = "accent", underline = "none", labelRef, labelContent, className, ...props}: {readonly label: string; readonly icon?: ReactNode; readonly truncate?: boolean; readonly tone?: "accent" | "inherit"; readonly underline?: "none" | "dashed"; readonly labelRef?: Ref<HTMLSpanElement>; readonly labelContent?: ReactNode; readonly as?: T} & Omit<ComponentPropsWithRef<T>, "label" | "icon" | "truncate" | "tone" | "underline" | "labelRef" | "labelContent" | "as" | "children">): JSX.Element {
  const Tag = (as ?? "span") as ElementType;
  return createElement(Tag, {...props, className: `inline-reference${className ? ` ${className}` : ""}`, "data-truncate": truncate, "data-tone": tone, "data-underline": underline, title: (props as {title?: string}).title ?? label, "aria-label": (props as {"aria-label"?: string})["aria-label"] ?? label}, icon ? createElement("span", {className: "inline-reference-icon", contentEditable: false}, icon) : null, createElement("span", {ref: labelRef, className: "inline-reference-label agent-composer-reference-label"}, labelRef ? labelContent : labelContent ?? label));
}
