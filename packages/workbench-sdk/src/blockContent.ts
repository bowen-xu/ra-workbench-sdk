import {BlockNoteSchema, defaultStyleSpecs} from "@blocknote/core";
import {zh} from "@blocknote/core/locales";
import {createElement, useEffect, type ElementType, type JSX, type MouseEventHandler, type ReactNode} from "react";
import type {
  BlockConfig, BlockNoteEditorOptions, BlockSchema, CustomBlockNoteSchema,
  DefaultBlockSchema, DefaultInlineContentSchema, DefaultStyleSchema,
  Extension, ExtensionFactoryInstance, InlineContentSchema, StyleSchema,
} from "@blocknote/core";
import {BlockNoteViewRaw, type DefaultReactSuggestionItem} from "@blocknote/react";
import type {EditorView} from "@tiptap/pm/view";
import type {PortableEditorBlock} from "@research-assistant/core/notes";
import type {SourceLineRange} from "@research-assistant/core/source";

type BaseBlockSchema = DefaultBlockSchema & {
  heading: {
    type: "heading";
    content: "inline";
    propSchema: DefaultBlockSchema["heading"]["propSchema"] & {
      isToggleable: {readonly default: false; readonly optional: true};
    };
  };
  formulaBlock: BlockConfig<"formulaBlock", {readonly source: {readonly default: ""}}, "none">;
  table: {
    type: "table";
    content: "table";
    propSchema: DefaultBlockSchema["table"]["propSchema"] & {
      caption: {default: string};
      textAlignment: {default: "left"; values: readonly ["left", "center", "right"]};
    };
  };
  blockCaption: BlockConfig<"blockCaption", {readonly ownerId: {readonly default: ""}}, "inline">;
  /** A reference to content that a plugin owns; see `NoteEmbedProvider`. */
  embed: BlockConfig<"embed", {readonly kind: {readonly default: string}; readonly targetId: {readonly default: string};
    readonly labelSnapshot: {readonly default: string}}, "none">;
};
type BaseInlineContentSchema = DefaultInlineContentSchema & {
  inlineFormula: {
    readonly type: "inlineFormula";
    readonly propSchema: {readonly source: {readonly default: ""}};
    readonly content: "none";
  };
};
type BaseStyleSchema = DefaultStyleSchema & {textColor: {readonly type: "textColor"; readonly propSchema: "string"}};

/** The existing Core schema, using the pinned BlockNote class and native types. */
/** Shared schema owner. Domain hosts extend this instance with resource blocks. */
export const baseBlockEditorSchema = BlockNoteSchema.create({styleSpecs: defaultStyleSpecs}) as unknown as CustomBlockNoteSchema<BaseBlockSchema, BaseInlineContentSchema, BaseStyleSchema>;

type NativePasteContext = Parameters<NonNullable<BlockNoteEditorOptions<BlockSchema, InlineContentSchema, StyleSchema>["pasteHandler"]>>[0];
type PasteContext = Pick<NativePasteContext, "defaultPasteHandler" | "event"> & {
  readonly editor: Pick<NativePasteContext["editor"], "pasteHTML"> & {
    readonly getTextCursorPosition?: () => {readonly block: {readonly type: string}};
  };
};
export const blockEditorDefaults: {
  tables: {headers: boolean};
  links: {onClick: () => boolean; HTMLAttributes: {draggable: string}};
  dictionary: typeof zh;
  dropCursor: {color: string; width: number};
  pasteHandler: (context: PasteContext) => boolean | undefined;
} = {tables: {headers: true}, links: {onClick: () => false, HTMLAttributes: {draggable: "false"}}, dictionary: zh, dropCursor: {color: "#3f6d50", width: 3}, pasteHandler: ({defaultPasteHandler}: PasteContext) => defaultPasteHandler({prioritizeMarkdownOverHTML: false})};

const hasBlockCaption = (type: string): boolean => type === "managedImage" || type === "table";
const captionBlockId = (owner: string): string => `block-caption:${owner}`;
function captionText(content: unknown): string {if (typeof content === "string") return content; if (!Array.isArray(content)) throw new Error("note_caption_projection_invalid：说明文本投影无效。"); return content.map(part => {if (!part || typeof part !== "object" || !("type" in part) || part.type !== "text" || !("text" in part) || typeof part.text !== "string") throw new Error("note_caption_projection_invalid：说明只能包含纯文本。"); return part.text;}).join("");}
export function withCaptionBlocks(blocks: readonly PortableEditorBlock[]): PortableEditorBlock[] {return blocks.map(block => {const children = withCaptionBlocks(block.children ?? []); if (!hasBlockCaption(block.type) || children.some(child => child.type === "blockCaption") || !String(block.props?.caption ?? "")) return {...block, children}; return {...block, children: [{id: captionBlockId(block.id), type: "blockCaption", props: {ownerId: block.id}, content: String(block.props?.caption ?? ""), children: []}, ...children]};});}
export function withoutCaptionBlocks(blocks: readonly PortableEditorBlock[]): PortableEditorBlock[] {return blocks.map(block => {if (block.type === "blockCaption") throw new Error("note_caption_owner_missing：说明必须归属于图片或表格。"); const caption = block.children?.find(child => child.type === "blockCaption"); if (caption && (!hasBlockCaption(block.type) || caption.id !== captionBlockId(block.id) || caption.props?.ownerId !== block.id || caption.children?.length || block.children?.filter(child => child.type === "blockCaption").length !== 1)) throw new Error("note_caption_owner_invalid：说明归属无效。"); const text = caption ? captionText(caption.content) : undefined; return {...block, ...(text !== undefined && (text !== "" || Object.hasOwn(block.props ?? {}, "caption")) ? {props: {...block.props, caption: text}} : {}), children: withoutCaptionBlocks((block.children ?? []).filter(child => child.type !== "blockCaption"))};});}

export interface AssetInsertion {
  readonly blockId: string;
  readonly placement: "before" | "after" | "replaceEmpty";
}
interface AssetEditor {
  readonly domElement: HTMLElement | undefined;
  readonly prosemirrorView: EditorView;
  readonly isEditable: boolean;
  getTextCursorPosition(): {readonly block: {readonly id: string}};
  getBlock(id: string): {readonly id: string} | undefined;
  onMount(callback: () => void): () => void;
}
export function ManagedAssetIngress(props: {
  readonly editor: AssetEditor;
  readonly onFiles: (files: readonly File[], insertion: AssetInsertion) => void;
}): null {
  useEffect(() => {
    let disposed = false;
    const attach = (): (() => void) => {
      const dom = props.editor.domElement;
      if (!dom) return () => undefined;
      const files = (event: Event): readonly File[] => {
        const value = event as ClipboardEvent & {readonly dataTransfer?: DataTransfer};
        const transfer = value.clipboardData ?? value.dataTransfer;
        return transfer ? [...transfer.files] : [];
      };
      const handle = (event: Event): void => {
        const selected = files(event); if (!selected.length || !props.editor.isEditable) return;
        event.preventDefault(); event.stopPropagation();
        const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-id]") : null;
        const blockId = target?.dataset.id ?? props.editor.getTextCursorPosition().block.id;
        props.onFiles(selected, {blockId, placement: target ? "after" : "replaceEmpty"});
      };
      dom.addEventListener("paste", handle, true); dom.addEventListener("drop", handle, true);
      return () => {dom.removeEventListener("paste", handle, true); dom.removeEventListener("drop", handle, true);};
    };
    let cleanup = attach();
    const timer = setInterval(() => {if (disposed) return; cleanup(); cleanup = attach();}, 50);
    return () => {disposed = true; clearInterval(timer); cleanup();};
  }, [props.editor, props.onFiles]);
  return null;
}

interface BlockTreeNode {
  readonly id: string;
  readonly type?: string;
  readonly children: readonly BlockTreeNode[];
}
interface BlockEditorInstance<Block extends BlockTreeNode> {
  readonly document: readonly Block[];
  readonly domElement: HTMLElement | undefined;
  readonly prosemirrorView: EditorView;
  isEditable: boolean;
  getBlock(id: string): Block | undefined;
  removeBlocks(ids: string[]): unknown;
  insertBlocks(blocks: NoInfer<Block>[], anchor: string, placement: "before" | "after"): unknown;
  updateBlock(id: string, update: {children: NoInfer<Block>[]}): unknown;
  transact(callback: () => void): unknown;
  setTextCursorPosition(id: string, placement: "start"): void;
  focus(): void;
  onChange(callback: () => void): () => void;
  onSelectionChange(callback: () => void): () => void;
  registerExtension(extension: Extension | ExtensionFactoryInstance): void;
  unregisterExtension(extension: string): void;
}
interface NoteEditingSource {
  readonly schema: {
    readonly blockSchema: {readonly formulaBlock: unknown};
    readonly inlineContentSchema: {readonly inlineFormula: unknown};
  };
}
export interface BlockSourceNavigation {
  readonly blockId: string;
  readonly token: number;
  readonly range?: SourceLineRange;
  readonly onLocated?: (location: {readonly getAnchorRect: () => DOMRect | null}) => void;
  readonly onError?: (reason: unknown) => void;
}
export function NoteEditorSurface<Block extends BlockTreeNode>(props: {
  readonly editor: BlockEditorInstance<Block> & NoteEditingSource;
  readonly onChange: () => void;
  readonly onCompositionChange?: (composing: boolean) => void;
  readonly readOnly?: boolean;
  readonly movePolicy?: {
    readonly maxDepth?: number;
    readonly canContain?: (block: BlockTreeNode) => boolean;
    readonly canNest?: (block: BlockTreeNode) => boolean;
  };
  readonly defaultFormattingToolbar?: boolean;
  readonly defaultLinkToolbar?: boolean;
  readonly children?: ReactNode;
  readonly beforeEditor?: ReactNode;
  readonly className?: string;
  readonly ariaLabel?: string;
  readonly onClickCapture?: MouseEventHandler<HTMLDivElement>;
  readonly onAuxClickCapture?: MouseEventHandler<HTMLDivElement>;
  readonly additionalSlashItems?: readonly DefaultReactSuggestionItem[];
  /** Lists the embed content that plugins offer in the `/` menu, each kind as
   * one entry, and mounts the chooser it opens. Off by default: a host turns it
   * on when its durable format keeps `embed` blocks, as `NoteDocumentV1` does. */
  readonly embeds?: boolean;
  readonly blockSourcePath?: readonly string[];
  readonly sourceNavigation?: BlockSourceNavigation | undefined;
  readonly onOpenSourceLink?: (href: string) => void;
}): JSX.Element {return createElement("div", {className: `note-editor-surface${props.className ? ` ${props.className}` : ""}`, "aria-label": props.ariaLabel, onClickCapture: props.onClickCapture, onAuxClickCapture: props.onAuxClickCapture}, props.beforeEditor, createElement(BlockNoteViewRaw as unknown as ElementType, {editor: props.editor, editable: !props.readOnly, slashMenu: false, formattingToolbar: false, sideMenu: false, onChange: props.onChange}, props.children));}

export type ImageAlignment = "left" | "center" | "right";
export interface MediaBlockEditor {
  readonly prosemirrorView: EditorView;
  readonly isEditable: boolean;
}
export interface ImageResizeSource {
  readonly blockId: string;
  readonly editor: {readonly domElement: HTMLElement | undefined; readonly isEditable: boolean};
  readonly onScaleChange: (scale: number) => void;
}
export function ImageBlockPresentation(props: {
  readonly src?: string | undefined;
  readonly alt: string;
  readonly caption: string;
  readonly alignment?: ImageAlignment;
  readonly error?: string | undefined;
  readonly onError?: (() => void) | undefined;
  readonly onAlignmentChange?: ((alignment: ImageAlignment) => void) | undefined;
  readonly className?: string;
  readonly assetId?: string;
  readonly previewWidth?: number | undefined;
  readonly previewScale?: number | undefined;
  readonly resize?: ImageResizeSource | undefined;
  readonly captionSource?: {readonly blockId: string; readonly editor: MediaBlockEditor} | undefined;
}): JSX.Element {const image = props.src ? createElement("img", {src: props.src, alt: props.alt, className: props.className, onError: props.onError}) : null; return createElement("figure", {className: props.className}, image, createElement("figcaption", null, props.caption));}
