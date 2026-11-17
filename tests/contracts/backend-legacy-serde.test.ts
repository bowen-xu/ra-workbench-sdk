/** Real Serde observations captured from all passing original Rust tests at 864a8e5. */
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {expect,test} from 'vitest';
import * as sdk from '@research-assistant/workbench-backend-sdk';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {shapeFor} from './backend-legacy-types.js';
import {decodeJsonValue,encodeCanonicalJsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';

interface Observation {
 readonly test:string;readonly type:string;readonly origin:string;
 readonly input?:string;readonly inputBytes?:readonly number[]|null;readonly accepted?:boolean;
 readonly inputCbor?:string|null;readonly expected?:string|null;
}
const fixture=JSON.parse(gunzipSync(readFileSync(new URL('./backend-fixtures/legacy-serde-cases.json.gz',import.meta.url))).toString('utf8')) as {baseline:string;cases:readonly Observation[]};
const encoder=new TextEncoder(),decoder=new TextDecoder();

const groups=Map.groupBy(fixture.cases,entry=>entry.test);
for(const [name,observations] of groups){
 test('original serde observations: '+name,()=>{
  expect(observations.length).toBeGreaterThan(0);
  for(const [index,entry] of observations.entries()){
   const codec=defineSerde<unknown>(shapeFor(entry.type));
   if(entry.accepted!==undefined){
    const bytes=entry.inputBytes==null?encoder.encode(entry.input):Uint8Array.from(entry.inputBytes);
    if(entry.accepted)expect(()=>codec.decode(bytes),entry.type+' #'+index).not.toThrow();
    else expect(()=>codec.decode(bytes),entry.type+' #'+index).toThrow();
   }else{
    if(entry.expected===null&&entry.type==='research_workbench_native_sdk::data::DataValue'&&entry.test==='data::tests::non_finite_reals_cannot_be_encoded_or_used_as_arguments_or_cells'){for(const value of [NaN,Infinity,-Infinity])expect(()=>codec.encode({kind:'real',value})).toThrow();continue;}
    if(entry.inputCbor==null||entry.expected==null)throw new Error('incomplete original encoding observation');
    const value=sdk.paper_context_wire.decodePayload(entry.inputCbor,codec);
    const actual=codec.encode(value);
    if(entry.origin==='encode_value')expect(decodeJsonValue(actual),entry.type+' #'+index).toEqual(decodeJsonValue(encoder.encode(entry.expected)));
    else expect(decoder.decode(actual),entry.type+' #'+index).toBe(entry.expected);
    // Canonical projection independently retains full-width integer values.
    expect(decodeJsonValue(encodeCanonicalJsonValue(decodeJsonValue(actual)))).toEqual(decodeJsonValue(actual));
   }
  }
 });
}
