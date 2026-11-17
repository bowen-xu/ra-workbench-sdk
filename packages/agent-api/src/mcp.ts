/** Transport-neutral framing ported from SDK 864a8e5 agent-api/src/mcp.rs. */
export const MAX_FRAME_BYTES = 2 * 1024 * 1024;

const MESSAGES = {
  FrameBudget: 'MCP frame exceeds its byte budget',
  InvalidRequest: 'invalid MCP JSON-RPC request',
  UnsupportedMethod: 'MCP method is not supported',
  InvalidTool: 'MCP tool name is invalid',
  InvalidTools: 'MCP tool list is invalid',
  ToolBudget: 'MCP tool budget exceeded',
} as const;

export type McpErrorCode = keyof typeof MESSAGES | 'Remote';

export class McpError extends Error {
  readonly code: McpErrorCode;

  constructor(code: McpErrorCode, remoteMessage = '') {
    super(code === 'Remote' ? `MCP server returned an error: ${remoteMessage}` : MESSAGES[code]);
    this.name = 'McpError';
    this.code = code;
  }
}

/**
 * Retains partial frames between pushes. The default preserves the original
 * MCP chunk budget; withMaxFrameBytes uses an inclusive per-frame wire budget.
 * A failed push preserves the same partial-buffer state as the original Rust
 * decoder, including consumed earlier frames when a later frame fails.
 */
export class FrameDecoder {
  private buffer = new Uint8Array(0);
  private bufferLength = 0;
  private maxFrameBytes: number;
  private legacyChunkBudget: boolean;

  constructor() {
    this.maxFrameBytes = MAX_FRAME_BYTES;
    this.legacyChunkBudget = true;
  }

  static withMaxFrameBytes(maxFrameBytes: number): FrameDecoder {
    if (!Number.isSafeInteger(maxFrameBytes) || maxFrameBytes < 0) {
      throw new RangeError('frame budget must be a nonnegative safe integer');
    }
    // Keep both policies behind the same implementation and state owner.
    const decoder = new FrameDecoder();
    decoder.maxFrameBytes = maxFrameBytes;
    decoder.legacyChunkBudget = false;
    return decoder;
  }

  push(chunk: Uint8Array): Uint8Array[] {
    if (this.legacyChunkBudget && this.bufferLength + chunk.length >= this.maxFrameBytes) {
      throw new McpError('FrameBudget');
    }
    const frames: Uint8Array[] = [];
    let start = 0;
    for (let end = 0; end < chunk.length; end += 1) {
      if (chunk[end] !== 10) continue;
      const segment = chunk.subarray(start, end + 1);
      if (this.bufferLength + segment.length > this.maxFrameBytes) {
        throw new McpError('FrameBudget');
      }
      this.append(segment);
      let length = this.bufferLength - 1;
      if (this.buffer[length - 1] === 13) length -= 1;
      const frame = this.buffer.slice(0, length);
      this.buffer = new Uint8Array(0);
      this.bufferLength = 0;
      if (length === 0) throw new McpError('FrameBudget');
      frames.push(frame);
      start = end + 1;
    }
    if (start < chunk.length) {
      const remaining = chunk.subarray(start);
      if (this.bufferLength + remaining.length >= this.maxFrameBytes) {
        throw new McpError('FrameBudget');
      }
      this.append(remaining);
    }
    return frames;
  }

  isEmpty(): boolean {
    return this.bufferLength === 0;
  }

  /** Match Vec's amortized growth instead of copying the entire prefix per chunk. */
  private append(bytes: Uint8Array): void {
    const length = this.bufferLength + bytes.length;
    if (length > this.buffer.length) {
      const capacity = Math.min(this.maxFrameBytes, Math.max(length, this.buffer.length * 2, 64));
      const expanded = new Uint8Array(capacity);
      expanded.set(this.buffer.subarray(0, this.bufferLength));
      this.buffer = expanded;
    }
    this.buffer.set(bytes, this.bufferLength);
    this.bufferLength = length;
  }
}
