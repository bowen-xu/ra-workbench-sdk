import type {ReactNode} from "react";

/** The content draws its own card; `workbench-gallery__empty-card` is the default one. */
export function GalleryEmptyState({children}: {readonly children: ReactNode}): React.JSX.Element {
  return <div className="workbench-gallery__empty" role="status">{children}</div>;
}

export function GalleryNoResults({children, className}: {readonly children: ReactNode; readonly className?: string | undefined}): React.JSX.Element {
  return <p className={["workbench-gallery__no-results", className].filter(Boolean).join(" ")} role="status">{children}</p>;
}

export function GalleryErrorState({children}: {readonly children: ReactNode}): React.JSX.Element {
  return <div className="workbench-gallery__error" role="alert">{children}</div>;
}
