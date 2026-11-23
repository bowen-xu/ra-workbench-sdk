import type {WritingCheckpointGateway, WritingGateway, WritingNoteAssetGateway} from "@research-assistant/data/writing";

/** Core selects the original runtime gateway; browser domain fallback stays with its caller. */
export function resolveWritingRuntimeGateway(browserFallback: WritingGateway): WritingGateway {return browserFallback;}
export function resolveWritingCheckpointRuntimeGateway(browserFallback: WritingCheckpointGateway): WritingCheckpointGateway {return browserFallback;}
export function getWritingNoteAssetNativeGateway(): WritingNoteAssetGateway {throw Object.assign(new Error("writing_note_asset_gateway_unavailable：当前桌面未接入写作笔记附件适配。"), {code: "writing_note_asset_gateway_unavailable"});}
