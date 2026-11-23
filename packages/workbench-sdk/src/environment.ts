import type {StructuredStartupImportResult} from "@research-assistant/core/structured-resources";

/** A frozen Core-owned view. Only a view returned by getRuntimeEnvironment is
 * accepted by the startup barrier; cloning these fields does not copy ownership. */
export interface RuntimeEnvironment {
  readonly mode: "desktop" | "browser" | "preview";
  readonly hasStructuredResourceGateway: boolean;
}

export interface NativePreviewCapabilities {
  readonly generation: string;
  readonly supportsManualCompaction: boolean;
  readonly supportsOwnerIntent: boolean;
}

/** Read the startup-selected Core environment without selecting adapters or
 * exposing its gateway registry, native transport or storage owner. */
export function isAppPreview(): boolean {return typeof window !== "undefined" && (window as Window & {__RA_APP_PREVIEW__?: boolean}).__RA_APP_PREVIEW__ === true;}
export function isDesktopRuntime(): boolean {return !isAppPreview() && typeof window !== "undefined" && typeof (window as Window & {raDesktop?: unknown}).raDesktop !== "undefined";}
export function hasPlatformCapabilities(): boolean {return isDesktopRuntime();}
export function getRuntimeEnvironment(): RuntimeEnvironment {return {mode: isAppPreview() ? "preview" : isDesktopRuntime() ? "desktop" : "browser", hasStructuredResourceGateway: false};}
/** Return the original Storage captured by this view, even if Core separately
 * selects another global Storage or another runtime. */
export function getRuntimeStorage(_environment: RuntimeEnvironment): Storage {return globalThis.localStorage;}
/** Read the current finite support of this captured owner, including after its
 * native preview resets. Absence and unsupported capabilities remain distinct. */
export function getNativePreviewCapabilities(_environment: RuntimeEnvironment): Readonly<NativePreviewCapabilities> | undefined {return undefined;}
/** Capture synchronously before asynchronous preparation. Reuse the returned
 * original writer when rebasing or retrying a request. */
export function captureNewPreviewOwnerIntent(_environment: RuntimeEnvironment,
  _conversationId: string): ((requestId: string) => Promise<void>) | undefined {return undefined;}
export function freezeNewPreviewOwnerIntent(_environment: RuntimeEnvironment,
  _conversationId: string, _requestId: string): Promise<void> {return Promise.resolve();}
/** Use the owner captured by this view, even after another runtime is selected.
 * Forged or cloned views fail before starting any work. */
export function ensureRuntimeStructuredResources(_environment: RuntimeEnvironment): Promise<StructuredStartupImportResult> {return Promise.reject(new Error("structured_resource_gateway_unavailable"));}
