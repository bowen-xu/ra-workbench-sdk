/** Minimal viewport surface driven by shared wheel & pointer canvas gestures. */
export interface GestureMap {
  readonly scaleVal: number;
  readonly scaleMin: number;
  readonly scaleMax: number;
  scale(value: number, origin: {readonly x: number; readonly y: number}): void;
  move(dx: number, dy: number): unknown;
}

type WheelIntent = "zoom" | "pan";

// Browsers report no device type for wheel events. Chromium on macOS emits
// multiples of this value for a notched wheel, the same signal MapLibre uses.
const MAC_WHEEL_STEP = 4.000244140625;
const GESTURE_GAP_MS = 200;
const MIDDLE_BUTTON = 1;
const RIGHT_BUTTON = 2;
const MIDDLE_BUTTON_MASK = 4;

function isWheelStep(delta: number): boolean {
  // Page zoom divides deltas, so also test the value in unzoomed pixels for
  // standard and Retina screens.
  const ratio = globalThis.devicePixelRatio || 1;
  return [1, ratio, ratio / 2].some(scale => {
    const steps = Math.abs(delta * scale) / MAC_WHEEL_STEP;
    return steps > 0.5 && Math.abs(steps - Math.round(steps)) < 1e-5;
  });
}

function isMouseWheel(event: WheelEvent): boolean {
  if (event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL) return true;
  if (isWheelStep(event.deltaY)) return true;
  const legacy: unknown = "wheelDeltaY" in event ? event.wheelDeltaY : undefined;
  return typeof legacy === "number" && legacy !== 0 && legacy % 120 === 0;
}

/** Mouse wheels and trackpad pinches zoom; two-finger scrolling pans. The
 * first event of a gesture decides, so momentum cannot change its meaning. */
export function createWheelIntent(): (event: WheelEvent) => WheelIntent {
  let intent: WheelIntent = "pan";
  let lastTime = Number.NEGATIVE_INFINITY;
  return event => {
    // Chromium reports a trackpad pinch as a wheel event with ctrlKey.
    if (event.ctrlKey || event.metaKey) return "zoom";
    const continues = event.timeStamp - lastTime < GESTURE_GAP_MS;
    lastTime = event.timeStamp;
    if (event.deltaX !== 0) intent = "pan";
    else if (!continues) intent = isMouseWheel(event) ? "zoom" : "pan";
    return intent;
  };
}

function zoomFactor(event: WheelEvent): number {
  if (event.ctrlKey || event.metaKey) return Math.exp(-Math.max(-25, Math.min(25, event.deltaY)) * 0.01);
  // Wheel deltas range from 4 to over 100 per notch across platforms.
  const step = Math.max(10, Math.min(40, Math.abs(event.deltaY)));
  return Math.exp(-Math.sign(event.deltaY) * step * 0.005);
}

export function createWheelHandler(map: () => GestureMap): (event: WheelEvent) => void {
  const readIntent = createWheelIntent();
  return event => {
    event.preventDefault();
    event.stopPropagation();
    const target = map();
    if (readIntent(event) === "pan") {
      target.move(-event.deltaX, -event.deltaY);
      return;
    }
    if (event.deltaY === 0) return;
    const next = Math.max(target.scaleMin, Math.min(target.scaleMax, target.scaleVal * zoomFactor(event)));
    if (next !== target.scaleVal) target.scale(next, {x: event.clientX, y: event.clientY});
  };
}

/** Middle-button panning and right-click context menu routing. Stops propagation
 * so embedded graph engines never hijack middle-drag or right-click. */
export function installPointerGestures(
  host: HTMLElement,
  map: () => GestureMap,
  onContextMenu: (event: MouseEvent) => void,
): () => void {
  let last: {readonly pointerId: number; readonly x: number; readonly y: number} | undefined;

  const stop = () => {
    last = undefined;
    host.classList.remove("is-panning");
    window.removeEventListener("pointermove", onMove, true);
    window.removeEventListener("pointerup", onEnd, true);
    window.removeEventListener("pointercancel", onEnd, true);
    window.removeEventListener("blur", stop);
  };
  const onMove = (event: PointerEvent) => {
    if (!last || event.pointerId !== last.pointerId) return;
    event.stopPropagation();
    if ((event.buttons & MIDDLE_BUTTON_MASK) === 0) {
      stop();
      return;
    }
    const {x, y} = last;
    last = {pointerId: event.pointerId, x: event.clientX, y: event.clientY};
    map().move(event.clientX - x, event.clientY - y);
  };
  const onEnd = (event: PointerEvent) => {
    if (!last || event.pointerId !== last.pointerId) return;
    event.stopPropagation();
    stop();
  };
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    if (event.button === RIGHT_BUTTON) event.stopPropagation();
    if (event.button !== MIDDLE_BUTTON) return;
    event.stopPropagation();
    last = {pointerId: event.pointerId, x: event.clientX, y: event.clientY};
    host.classList.add("is-panning");
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onEnd, true);
    window.addEventListener("pointercancel", onEnd, true);
    window.addEventListener("blur", stop);
  };
  const onRightUp = (event: PointerEvent) => {
    if (event.button === RIGHT_BUTTON && event.pointerType !== "touch") event.stopPropagation();
  };
  const onMenu = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onContextMenu(event);
  };
  // Prevents the browser's own middle-click autoscroll.
  const onMouseDown = (event: MouseEvent) => {
    if (event.button === MIDDLE_BUTTON) event.preventDefault();
  };
  host.addEventListener("pointerdown", onDown, true);
  host.addEventListener("pointerup", onRightUp, true);
  host.addEventListener("mousedown", onMouseDown, true);
  host.addEventListener("contextmenu", onMenu, true);
  return () => {
    stop();
    host.removeEventListener("pointerdown", onDown, true);
    host.removeEventListener("pointerup", onRightUp, true);
    host.removeEventListener("mousedown", onMouseDown, true);
    host.removeEventListener("contextmenu", onMenu, true);
  };
}
