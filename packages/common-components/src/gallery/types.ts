import type {ComponentType, ReactElement, ReactNode} from "react";

export type GalleryLayout = "grid" | "list";

export interface GalleryChoice<T extends string> {
  readonly id: T;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface GalleryViewState<F extends string, S extends string> {
  readonly filter: F;
  readonly sort: S;
  readonly layout: GalleryLayout;
}

/** Shown as an icon button; the label is its accessible name and hint. */
export interface GalleryToolbarAction {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactNode;
  readonly destructive?: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}

export interface GalleryItemFrameProps {
  readonly layout: GalleryLayout;
  readonly children: ReactNode;
}

/** The host's hint for an icon button, such as the Workbench `ControlHint`
 * placed below it. Keep it stable between renders. */
export type GalleryHint = ComponentType<{readonly content: string; readonly children: ReactElement}>;
