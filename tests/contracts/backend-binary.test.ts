/** Direct ports of original paper_context_wire/codec/tests.rs. */
import {expect,test} from 'vitest';
import {paper_context_wire as wire} from '@research-assistant/workbench-backend-sdk';
import {defineSerde, type Serde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
const valueCodec=defineSerde<JsonValue>({kind:'json'});
const floatCodec=defineSerde<readonly number[]>({kind:'array',item:{kind:'f64'}});
const base64=(bytes:readonly number[])=>Buffer.from(bytes).toString('base64');
const bits=(value:number)=>{const bytes=new DataView(new ArrayBuffer(8));bytes.setFloat64(0,value);return bytes.getBigUint64(0);};
function failure(encoded:string,codec:Serde<unknown>=valueCodec):wire.PaperContextCodecError{
 try{wire.decodePayload(encoded,codec);throw new Error('expected codec rejection');}catch(error){expect(error).toBeInstanceOf(wire.PaperContextCodecError);return error as wire.PaperContextCodecError;}
}
test('typed_float_bits_and_dynamic_json_values_survive_both_binary_directions',()=>{
 const floats=[0.09090909090909091,2.0149999999999998e-10,-0,2.2250738585072014e-308,Number.MIN_VALUE,Number.MAX_VALUE,-Number.MAX_VALUE];
 expect(wire.decodePayload(wire.encodePayload(floats,floatCodec),floatCodec).map(bits)).toEqual(floats.map(bits));
 const value:JsonValue={integers:[-9223372036854775808n,9223372036854775807n,18446744073709551615n,0n],floats,text:'Unicode 汉字 α🧪\n\0',table:{z:[true,false,null],a:{nested:[1n,'原文']}}};
 const restored=wire.decodePayload(wire.encodePayload(value,valueCodec),valueCodec);expect(restored).toEqual(value);
 const values=(restored as Record<string,JsonValue>).floats as readonly number[];expect(values.map(bits)).toEqual(floats.map(bits));
});
test('absent_payload_bad_base64_truncation_syntax_type_and_exact_eof_have_safe_closed_errors',()=>{
 expect(failure('')).toMatchObject({kind:'Truncated',offset:0});expect(failure('PRIVATE_BODY_%').kind).toBe('Base64');
 for(const [bytes,kind] of [[[0x1b,0],'Truncated'],[[0xff],'Semantic'],[[0x1c],'Syntax'],[[0x61,0xff],'Syntax'],[[0xf6,0xf6],'Trailing'],[[0xf6,0xff],'Trailing']] as const){const error=failure(base64(bytes));expect(error.kind).toBe(kind);if(kind!=='Semantic')expect(error.offset).not.toBeNull();}
 const empty=defineSerde({kind:'struct',denyUnknown:true,fields:{}});
 const error=failure(wire.encodePayload({PRIVATE_FIELD_497:'PRIVATE_BODY_497'},valueCodec),empty);expect(error.kind).toBe('Semantic');expect(String(error)).not.toContain('PRIVATE_');
 expect(failure(wire.encodePayload('PRIVATE_BODY_497',valueCodec),defineSerde({kind:'u64'})).kind).toBe('Semantic');
});
test('recursion_budget_is_fixed_and_checks_nested_values_before_unbounded_decode',()=>{
 expect(()=>wire.decodePayload(base64([...Array.from({length:200},()=>0x81),0xf6]),valueCodec)).not.toThrow();
 const error=failure(base64([...Array.from({length:257},()=>0x81),0xf6]));expect(error.kind).toBe('Depth');expect(error.offset).not.toBeNull();
});
test('visitor_and_serializer_private_messages_never_escape_the_codec',()=>{
 const codec=defineSerde({kind:'custom',read(){throw new Error('PRIVATE_BODY_497');},write(){throw new Error('PRIVATE_BODY_497');}});
 try{wire.encodePayload(null,codec);throw new Error('expected encode failure');}catch(error){expect(error).toBeInstanceOf(wire.PaperContextCodecError);expect(error).toMatchObject({kind:'Encode'});expect(String(error)).not.toContain('PRIVATE_');}
 const error=failure(wire.encodePayload(0n,valueCodec),codec);expect(error.kind).toBe('Semantic');expect(String(error)).not.toContain('PRIVATE_');
});
