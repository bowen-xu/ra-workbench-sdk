export type AutosaveStatus = "saved" | "dirty" | "saving" | "failed";

export interface AutosaveOptions {
  readonly idleMs?: number;
  /** A promise is answered when the host confirmed the draft. */
  readonly flush: () => void | Promise<void>;
  readonly onStatus: (status: AutosaveStatus) => void;
  readonly onError: (reason: unknown) => void;
}

/** Shared idle-save coordinator for editors that keep a synchronous draft in memory. */
export class AutosaveController {
  private readonly idleMs: number;
  private readonly flushDraft: () => void | Promise<void>;
  private readonly onStatus: (status: AutosaveStatus) => void;
  private readonly onError: (reason: unknown) => void;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private pending = false;
  private running: Promise<boolean> | undefined;

  constructor(options: AutosaveOptions) {
    this.idleMs = options.idleMs ?? 3_000;
    this.flushDraft = options.flush;
    this.onStatus = options.onStatus;
    this.onError = options.onError;
  }

  markDirty(): void {
    this.pending = true;
    this.onStatus("dirty");
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.flush();
    }, this.idleMs);
  }

  /** False when the draft could not be handed over. `settle` waits for a host. */
  flush(): boolean {
    if (!this.pending) return true;
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    // Edits made while a save is on its way are stored after it.
    if (this.running) return true;
    this.onStatus("saving");
    this.pending = false;
    let result: void | Promise<void>;
    try {
      result = this.flushDraft();
    } catch (reason) {
      this.fail(reason);
      return false;
    }
    if (result === undefined) {
      this.onStatus("saved");
      return true;
    }
    this.running = result.then(() => {
      this.running = undefined;
      if (!this.pending) this.onStatus("saved");
      else if (this.timer === undefined) this.flush();
      return true;
    }, reason => {
      this.running = undefined;
      this.fail(reason);
      return false;
    });
    return true;
  }

  /** True once everything edited so far is stored. */
  async settle(): Promise<boolean> {
    do {
      if (!this.flush()) return false;
      if (this.running && !await this.running) return false;
    } while (this.pending || this.running);
    return true;
  }

  private fail(reason: unknown): void {
    this.pending = true;
    this.onStatus("failed");
    this.onError(reason);
  }

  dispose(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.flush();
  }
}
