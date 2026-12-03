/**
 * Keeps the point currently at the center of a canvas container visually
 * centered whenever the container grows or shrinks (e.g., resizing the window
 * or toggling side panels). Ignores hidden (0x0) states such as inactive tabs.
 */
export function observeViewportCenter(
  host: HTMLElement,
  onShift: (dx: number, dy: number) => void,
  onFirstMeasure?: (width: number, height: number) => void,
): () => void {
  let prevWidth = host.clientWidth;
  let prevHeight = host.clientHeight;
  let measured = prevWidth > 0 && prevHeight > 0;
  if (measured) onFirstMeasure?.(prevWidth, prevHeight);

  const check = (width: number, height: number): void => {
    if (width <= 0 || height <= 0) return;
    if (!measured) {
      measured = true;
      prevWidth = width;
      prevHeight = height;
      onFirstMeasure?.(width, height);
      return;
    }
    const dw = width - prevWidth;
    const dh = height - prevHeight;
    if (dw !== 0 || dh !== 0) {
      prevWidth = width;
      prevHeight = height;
      onShift(dw / 2, dh / 2);
    }
  };

  let observer: ResizeObserver | undefined;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(entries => {
      const entry = entries[0];
      check(
        entry ? Math.round(entry.contentRect.width) : host.clientWidth,
        entry ? Math.round(entry.contentRect.height) : host.clientHeight,
      );
    });
    observer.observe(host);
  }
  const onResize = (): void => check(host.clientWidth, host.clientHeight);
  window.addEventListener("resize", onResize);
  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", onResize);
  };
}
