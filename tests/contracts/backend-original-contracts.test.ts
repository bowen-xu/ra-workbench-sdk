/** Original streaming payload sink error contract. */
import {expect,test} from 'vitest';
import * as sdk from '@research-assistant/workbench-backend-sdk';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
const valueCodec=defineSerde<JsonValue>({kind:'json'});
test('original_sink_failure_keeps_its_error_kind',()=>{
 const sink={write():never{throw {kind:'PermissionDenied'};},flush(){}};
 expect(()=>sdk.streaming_payload.writeJson(sink,{synthetic:true},valueCodec)).toThrow(sdk.streaming_payload.PayloadError);
 try{sdk.streaming_payload.writeJson(sink,{synthetic:true},valueCodec);}catch(error){expect(error).toMatchObject({failure:{kind:'Io',ioKind:'PermissionDenied'}});}
});
