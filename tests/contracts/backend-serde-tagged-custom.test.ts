import {expect, test} from 'vitest';
import {defineSerde, readShape, writeShape} from '@research-assistant/workbench-backend-sdk/serde';
import type {Shape} from '@research-assistant/workbench-backend-sdk/serde';

const item: Shape = {kind:'struct',denyUnknown:true,fields:{raw:{shape:{kind:'string'}}}};
const codec = defineSerde({kind:'enum',tag:'type',variants:[{name:'call',shape:{kind:'custom',
  read: value => readShape(item,value), write: value => writeShape(item,value),
}}]});

test('internally tagged custom newtypes receive the original untagged map', () => {
  const value = {type:'call',raw:' { "q" : 1 } '};
  expect(codec.decode(codec.encode(value))).toEqual(value);
  expect(() => codec.decode(new TextEncoder().encode('{"type":"call","raw":7}'))).toThrow();
  expect(() => codec.decode(new TextEncoder().encode('{"type":"call","raw":"{}","extra":true}'))).toThrow();
  expect(() => codec.decode(new TextEncoder().encode('{"type":"call","type":"call","raw":"{}"}'))).toThrow();
});

test('internally tagged transformed structs preserve field decoding and reject non-map results', () => {
  const transformed = defineSerde({kind:'enum',tag:'type',variants:[{name:'call',shape:{kind:'transform',shape:item,
    decode: value => value, encode: value => value,
  }}]});
  expect(transformed.decode(transformed.encode({type:'call',raw:'{'}))).toEqual({type:'call',raw:'{'});
  const invalid = defineSerde({kind:'enum',tag:'type',variants:[{name:'call',shape:{kind:'custom',read:()=>[],write:()=>[]}}]});
  expect(() => invalid.decode(new TextEncoder().encode('{"type":"call"}'))).toThrow();
  expect(() => invalid.encode({type:'call'})).toThrow();
});
