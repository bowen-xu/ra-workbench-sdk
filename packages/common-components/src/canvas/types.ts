import type {ComponentType, ReactElement} from "react";

/** The host's tooltip adapter (such as Workbench `ControlHint`). Keep stable between renders. */
export type CanvasHint = ComponentType<{readonly content: string; readonly children: ReactElement}>;
