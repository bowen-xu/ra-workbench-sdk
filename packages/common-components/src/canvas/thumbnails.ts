export const THUMBNAIL_WIDTH = 640;
export const THUMBNAIL_HEIGHT = 320;
export const THUMBNAIL_ASPECT = THUMBNAIL_WIDTH / THUMBNAIL_HEIGHT;

/** Content-coordinate crop frame centered at (x, y) with the given width (2:1 aspect). */
export interface ThumbnailCropView {
  readonly x: number;
  readonly y: number;
  readonly width: number;
}

/** Storage of the pictures, addressed by what a picture shows. The host's plugin
 * cache satisfies it. A picture can always be taken again, so a value that is
 * gone, unreadable or refused is simply taken again. */
export interface ThumbnailCache {
  /** The picture kept under `key`, or undefined when there is none. */
  get(key: string): Promise<Blob | undefined>;
  /** Keeps the picture of `key`, replacing any earlier one. */
  put(key: string, blob: Blob): Promise<void>;
}

/** This session only, for a host that provides no cache. */
export function createMemoryThumbnailCache(): ThumbnailCache {
  const pictures = new Map<string, Blob>();
  return Object.freeze({
    async get(key: string) {return pictures.get(key);},
    async put(key: string, blob: Blob) {pictures.set(key, blob);},
  } satisfies ThumbnailCache);
}

/** Deterministic FNV-1a key helper for content-based thumbnail invalidation. */
export function hashThumbnailKey(payload: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < payload.length; index += 1) {
    hash = Math.imul(hash ^ payload.charCodeAt(index), 0x01000193);
  }
  return `${payload.length.toString(36)}-${(hash >>> 0).toString(36)}`;
}
