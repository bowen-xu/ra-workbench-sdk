import {describe, expect, test} from 'vitest';
import {FrameDecoder, MAX_FRAME_BYTES, McpError} from '@research-assistant/agent-api/mcp';

const bytes = (value: string) => new TextEncoder().encode(value);
const strings = (value: Uint8Array[]) => value.map((frame) => new TextDecoder().decode(frame));

describe('original Agent frame decoder', () => {
  test('retains chunks and strips LF/CRLF without interpreting JSON', () => {
    const decoder = new FrameDecoder();
    expect(decoder.push(bytes('{'))).toEqual([]);
    expect(decoder.isEmpty()).toBe(false);
    expect(strings(decoder.push(bytes('}\r\nnext\npart')))).toEqual(['{}', 'next']);
    expect(strings(decoder.push(bytes('ial\n')))).toEqual(['partial']);
    expect(decoder.isEmpty()).toBe(true);
  });

  test('inclusive wire budget applies independently to complete frames', () => {
    const decoder = FrameDecoder.withMaxFrameBytes(3);
    expect(strings(decoder.push(bytes('{}\n{}\n')))).toEqual(['{}', '{}']);
    expect(strings(decoder.push(bytes('x\r\n')))).toEqual(['x']);
    expect(() => decoder.push(bytes('xx\r\n'))).toThrow(McpError);
    expect(decoder.isEmpty()).toBe(true);
  });

  test('a partial frame needs newline room and failed append preserves state', () => {
    const decoder = FrameDecoder.withMaxFrameBytes(4);
    decoder.push(bytes('a'));
    expect(() => decoder.push(bytes('bcd'))).toThrowError('MCP frame exceeds its byte budget');
    expect(strings(decoder.push(bytes('\n')))).toEqual(['a']);
  });

  test('empty frames clear the consumed buffer and return the original error', () => {
    const decoder = FrameDecoder.withMaxFrameBytes(3);
    expect(() => decoder.push(bytes('a\n\n'))).toThrowError('MCP frame exceeds its byte budget');
    expect(decoder.isEmpty()).toBe(true);
    expect(strings(decoder.push(bytes('b\n')))).toEqual(['b']);
  });

  test('legacy default rejects a whole chunk at the original aggregate limit', () => {
    const decoder = new FrameDecoder();
    expect(() => decoder.push(new Uint8Array(MAX_FRAME_BYTES))).toThrow(McpError);
    expect(decoder.isEmpty()).toBe(true);
    expect(FrameDecoder.withMaxFrameBytes(0).push(new Uint8Array())).toEqual([]);
    expect(() => FrameDecoder.withMaxFrameBytes(0).push(bytes('\n'))).toThrow(McpError);
  });
});
