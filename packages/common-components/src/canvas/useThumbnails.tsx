import {Fragment, useEffect, useRef, useState, type ReactNode} from "react";
import type {ThumbnailCache} from "./thumbnails.js";

interface Entry {
  readonly key: string;
  readonly url: string;
}

export interface ThumbnailListOptions<T> {
  /** Visible (plus small buffer) items whose thumbnails should be shown or taken. */
  readonly items: readonly T[];
  /** Identifies what the picture of an item shows; a new key means a new picture. */
  readonly keyOf: (item: T) => string;
  readonly cache: ThumbnailCache;
  /** Pictures are taken only while the list is shown. */
  readonly active: boolean;
  /** When true, cached pictures are still shown, but offscreen capture is skipped
   * (for example, to protect the renderer from huge single documents). */
  readonly skipCapture?: ((item: T) => boolean) | undefined;
  /** Returns what takes the picture of one item. It has to be mounted and has to
   * call `done` once; `undefined` says the item has no picture. */
  readonly render: (item: T, done: (picture: Blob | undefined) => void) => ReactNode;
}

/** Pictures for a visible list of items, each under the key of what it shows. A
 * cached picture is shown as soon as it arrives; a missing one is taken one at a
 * time and then kept in the cache. A picture already shown stays while its
 * replacement is taken. A key that could not be taken is not tried again until
 * it changes. */
export function useThumbnails<T extends {readonly id: string}>({items, keyOf, cache, active, skipCapture, render}: ThumbnailListOptions<T>): {
  readonly urls: ReadonlyMap<string, string>;
  readonly renderer: ReactNode;
} {
  const [entries, setEntries] = useState<ReadonlyMap<string, Entry>>(() => new Map());
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const requested = useRef(new Set<string>());
  const urls = useRef(new Set<string>());

  const show = (id: string, key: string, picture: Blob) => {
    const url = URL.createObjectURL(picture);
    urls.current.add(url);
    setEntries(current => {
      const previous = current.get(id);
      if (previous) {
        URL.revokeObjectURL(previous.url);
        urls.current.delete(previous.url);
      }
      return new Map(current).set(id, {key, url});
    });
  };
  const showRef = useRef(show);
  showRef.current = show;
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      // A picture that arrives after the list is gone is neither shown nor kept.
      alive.current = false;
      for (const url of urls.current) URL.revokeObjectURL(url);
      urls.current.clear();
    };
  }, []);

  useEffect(() => {
    // A read is not tied to the list that asked for it. A development build
    // mounts the list twice, and a list may change before its first read
    // answers: the next mount skips the key as already requested, so a
    // cancelled read would leave the key neither loaded nor requested.
    for (const item of items) {
      const key = keyOf(item);
      if (requested.current.has(key)) continue;
      requested.current.add(key);
      // A cache that cannot answer counts as empty: the picture is taken instead.
      cache.get(key)
        .then(picture => {
          if (picture && alive.current) showRef.current(item.id, key, picture);
        })
        .catch(() => undefined)
        .finally(() => setLoaded(current => new Set(current).add(key)));
    }
  }, [items, keyOf, cache]);

  const next = active
    ? items.find(item => {
      if (skipCapture?.(item)) return false;
      const key = keyOf(item);
      return loaded.has(key) && entries.get(item.id)?.key !== key && !failed.has(key);
    })
    : undefined;
  const nextKey = next ? keyOf(next) : undefined;
  const renderer = next && nextKey !== undefined
    ? <Fragment key={`${next.id}-${nextKey}`}>{render(next, picture => {
      if (!picture) {
        setFailed(current => new Set(current).add(nextKey));
        return;
      }
      showRef.current(next.id, nextKey, picture);
      // Keeping the picture is best effort: it is shown either way.
      void cache.put(nextKey, picture).catch(() => undefined);
    })}</Fragment>
    : null;
  return {urls: new Map([...entries].map(([id, entry]) => [id, entry.url])), renderer};
}
