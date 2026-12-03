type KeyPress = Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;

export function isSaveKey({key, metaKey, ctrlKey, shiftKey, altKey}: KeyPress): boolean {
  return key.toLowerCase() === "s" && (metaKey || ctrlKey) && !shiftKey && !altKey;
}

/** Saves, closes or quits, so text being edited has to be stored first. */
export function storesText(event: KeyPress): boolean {
  return isSaveKey(event) || (event.metaKey && !event.ctrlKey && !event.altKey && ["w", "q"].includes(event.key.toLowerCase()));
}
