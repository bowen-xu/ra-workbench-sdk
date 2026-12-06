import type {LiteratureDraft, LiteratureItem, LiteratureMetadataPatch} from "@research-assistant/core/literature";

/** Optional provider lookup neither initializes an owner nor grants authority. */
export declare function getOptionalCapability<T extends object>(id: string, version: number): T | undefined;

export interface ProjectSourceSummary {
  readonly id: string;
  readonly title: string;
}
export interface ProjectSourceFile {
  readonly relativePath: string;
  readonly kind: string;
}
export interface ProjectTextFile {
  readonly projectId: string;
  readonly relativePath: string;
}
export interface ProjectTextContent {
  readonly content: string;
  readonly sha256: string;
}
/** Capability contract `project.sources` v1. Several plugins may each own projects under
 * `source://writings`; the Workbench merges their listings and never lets plugins consume it. */
export interface ProjectSourceAccess {
  readonly listProjects: () => Promise<readonly ProjectSourceSummary[]>;
  readonly listFiles: (projectId: string) => Promise<readonly ProjectSourceFile[]>;
  /** Optional text files of these projects. When present, the Workbench opens them in its
   * shared text editor. A write whose `expectedSha256` differs from the stored file is rejected. */
  readonly readTextFile?: (file: ProjectTextFile) => Promise<ProjectTextContent>;
  readonly writeTextFile?: (file: ProjectTextFile & {
    readonly content: string;
    readonly expectedSha256?: string;
  }) => Promise<{readonly sha256: string}>;
}

/** Capability contract `source.citations` v1, implemented by its provider
 * and consumed by other plugins. It is not the provider's own gateway. */
export interface LiteratureInteroperability {
  list(query?: string): Promise<readonly LiteratureItem[]>;
  get(id: string): Promise<LiteratureItem>;
  save(draft: LiteratureDraft): Promise<LiteratureItem>;
  updateMetadataField(itemId: string, patch: LiteratureMetadataPatch): Promise<LiteratureItem>;
}
export declare function getOptionalLiteratureGateway(): LiteratureInteroperability | undefined;

/** Capability contract `note.embeds` v1. A plugin that offers content for note
 * embed blocks implements it and declares it in its manifest's `provides`.
 * Several plugins may offer content at once; each names its own kinds. A note
 * stores only a kind, a target id and a label. The provider keeps the content,
 * its storage and its editing surface.
 *
 * Three parts of the note editor follow from one provider:
 * - each kind is one entry of the `/` menu;
 * - `describe` supplies what an embed block shows, in one format for every
 *   provider: the texts, and the form the provider chooses for the content;
 * - `onSaved`, `onClosed` and `onDeleted` report notes that hold its content. */
export interface NoteEmbedReference {
  readonly kind: string;
  readonly targetId: string;
}
export interface NoteEmbedMenuEntry {
  readonly subtext?: string;
  readonly aliases?: readonly string[];
  /** A heading in the `/` menu. Providers of one plugin should share one. */
  readonly group?: string;
  /** Where the entry stands in the `/` menu: a finite number, higher first, the
   * rule a view's priority follows. The note's own commands stand at 400 (its
   * basic blocks), 300 (formulas), 200 (pictures and attachments) and 100 (links
   * to notes and new pages). An entry of one of these numbers comes after that
   * group; one without a priority, or with a number that is not finite, comes
   * after every command. Entries of one priority keep the order their providers
   * listed them. A host that does not know this field places the entry among
   * its commands as it did before. */
  readonly priority?: number;
}
export interface NoteEmbedKind {
  /** Stored in notes, so it must stay stable: 1 to 64 characters of
   * `[a-z0-9_.-]`, starting with a letter, unique among the providers of one run. */
  readonly kind: string;
  /** The name of one piece of content. It is the menu entry's title and the
   * type label of its blocks. */
  readonly title: string;
  /** How the `/` menu lists content of this kind. */
  readonly menu?: NoteEmbedMenuEntry;
}
/** What an embed block shows for one target. The provider chooses the form and
 * supplies its content; the editor draws it, so no plugin code runs inside the
 * editor. A form the editor does not know is shown as a card. */
export type NoteEmbedDisplay =
  /** The content itself as one picture, as wide as the block and never wider
   * than its pixels. `width` and `height` are the picture's own pixel size;
   * they keep its proportions while it loads. `resizable` lets the reader show
   * it narrower, the way an image is narrowed; the note keeps the width. */
  | {
    readonly form: "preview";
    readonly image: Blob;
    readonly width: number;
    readonly height: number;
    readonly resizable?: true;
  }
  /** A compact reference: the name, the summary and the detail, with a small
   * picture when there is one. */
  | {
    readonly form: "card";
    readonly thumbnail?: Blob;
  };
/** What an embed block shows. Every provider uses this one format. */
export interface NoteEmbedDescription {
  readonly targetId: string;
  /** `missing` once the provider no longer has this target. */
  readonly state: "available" | "missing";
  /** The content's current name. Absent keeps the label stored in the note. */
  readonly title?: string;
  /** A plain-text extract of the content. */
  readonly summary?: string;
  /** A short status line, such as the time of the last change. */
  readonly detail?: string;
  /** How the block shows this target. Absent is a card of the texts above. */
  readonly display?: NoteEmbedDisplay;
}
export interface NoteEmbedQuery {
  /** Empty lists the content; otherwise it is the user's search text. */
  readonly text: string;
  readonly cursor?: string | null;
  /** A hint; a provider may return fewer items. */
  readonly limit?: number;
}
export interface NoteEmbedItem {
  readonly targetId: string;
  readonly title: string;
  readonly thumbnail?: Blob;
  /** A second line, such as the time of the last change. */
  readonly detail?: string;
}
export interface NoteEmbedPage {
  readonly items: readonly NoteEmbedItem[];
  /** Null after the last page. */
  readonly nextCursor: string | null;
}
/** One embed block of the notified provider inside a note. */
export interface NoteEmbedPlacement {
  readonly blockId: string;
  readonly targetId: string;
  readonly labelSnapshot: string;
}
/** A note that holds content of the notified provider. Only its own blocks are listed. */
export interface NoteEmbedDocument {
  readonly pageId: string;
  readonly embeds: readonly NoteEmbedPlacement[];
}
export interface NoteEmbedProvider {
  /** The kinds this provider serves. */
  kinds(): Promise<readonly NoteEmbedKind[]>;
  /** What the blocks of the given targets show now, one entry per target. */
  describe(kind: string, targetIds: readonly string[]): Promise<readonly NoteEmbedDescription[]>;
  /** One page of the content of one kind. */
  search(kind: string, query: NoteEmbedQuery): Promise<NoteEmbedPage>;
  /** Brings one target up for viewing and editing in the provider's own surface.
   * It rejects when the provider can no longer show that target. */
  open(reference: NoteEmbedReference): Promise<void>;
  /** Creates empty content of one kind and describes it like a search result. */
  create?(kind: string): Promise<NoteEmbedItem>;
  /** Reports that titles or pictures may have changed. Like every capability
   * member it answers asynchronously; the resolved function ends the report. */
  subscribe?(listener: () => void): Promise<() => void>;
  /** The saved content of an open note advanced. `embeds` is its saved reference list. */
  onSaved?(document: NoteEmbedDocument): Promise<void> | void;
  /** An open note was released: its editor closed, the workspace left, or it was deleted. */
  onClosed?(document: NoteEmbedDocument): Promise<void> | void;
  /** An open note was moved to the trash or deleted for good. It precedes `onClosed`. */
  onDeleted?(document: NoteEmbedDocument, removal: {readonly permanent: boolean}): Promise<void> | void;
}

/** Reference notifications, a Core-provided service (`core.references` v1) that
 * a plugin reaches through `context.references`. Whoever keeps content that
 * other content refers to — the kinds of `note.embeds` are the first — records
 * the references it knows of, and tells those holders when its content was
 * stored.
 *
 * That record is the notifier's own and may be out of date: a holder can drop
 * its reference without the notifier hearing of it. So every notice begins
 * with a handshake. Core asks the holder whether each link still stands,
 * delivers only to those that do, and names the ones that do not for the
 * notifier to drop. A holder that cannot answer just now keeps its link.
 * Nothing here blocks a save. */
export interface ReferenceLink {
  /** The holder's kind, such as `note`: one Core has a handler for. */
  readonly holder: string;
  /** The holder's object that carries the reference, such as a note page. */
  readonly holderId: string;
  /** Where in that object the reference stands, such as a block. */
  readonly placementId: string;
  /** The content referred to, of the kind that notifies. */
  readonly targetId: string;
}
/** That content of one kind was stored. `label` names it where a handshake
 * reports the links it dropped. */
export interface ReferenceChange {
  readonly kind: string;
  readonly targetId: string;
  readonly label?: string;
}
export interface ReferenceDelivery {
  /** The links whose holders took the notice. */
  readonly delivered: readonly ReferenceLink[];
  /** The links whose holders no longer carry the reference. The notifier drops them. */
  readonly gone: readonly ReferenceLink[];
  /** The links whose holders could not answer just now, because the holder is
   * not there or its read failed. They stand; the next notice asks again. */
  readonly unavailable: readonly ReferenceLink[];
}
export interface ReferenceNotifier {
  /** Tells the holders of `links` that `change` was stored, each after the
   * handshake. A link to another target than the change's is left out, and so
   * is one that is not well formed. */
  notify(change: ReferenceChange, links: readonly ReferenceLink[]): Promise<ReferenceDelivery>;
}
