/** Original tests whose assertions exercise binary transport or pure matching. */
import {expect,test} from 'vitest';
import * as sdk from '@research-assistant/workbench-backend-sdk';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
const {encodePayload,decodePayload}=sdk.paper_context_wire;
const valueCodec=defineSerde<JsonValue>({kind:'json'});
test('typed_metadata_payload_preserves_original_values_and_pair_order',()=>{
 const input:sdk.context_metadata.ContextMetadataInputV1={paperId:' paper Ω ',base:{title:' 证据\n🧪\0 ',abstract:null,volume:'',numbers:[-9223372036854775808n,9223372036854775807n,18446744073709551615n,-0,0.09090909090909091]},creators:[['  机构','author'],['姓 名 ','editor']],identifiers:[['doi','same'],['doi','same']]};
 const restored=decodePayload(encodePayload(input,sdk.context_metadata.ContextMetadataInputV1Serde),sdk.context_metadata.ContextMetadataInputV1Serde);expect(restored).toEqual(input);
 expect(sdk.encodeCanonicalJsonValue(restored.base)).toEqual(sdk.encodeCanonicalJsonValue(input.base));expect(Object.is((restored.base as Record<string,JsonValue>).numbers instanceof Array?((restored.base as Record<string,JsonValue>).numbers as readonly JsonValue[])[3]:undefined,-0)).toBe(true);
});
test('original_sink_failure_keeps_its_error_kind',()=>{
 const sink={write():never{throw {kind:'PermissionDenied'};},flush(){}};
 expect(()=>sdk.streaming_payload.writeJson(sink,{synthetic:true},valueCodec)).toThrow(sdk.streaming_payload.PayloadError);
 try{sdk.streaming_payload.writeJson(sink,{synthetic:true},valueCodec);}catch(error){expect(error).toMatchObject({failure:{kind:'Io',ioKind:'PermissionDenied'}});}
});
