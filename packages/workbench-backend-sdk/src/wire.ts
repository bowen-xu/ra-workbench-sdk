/** Private bounded native wire helper ported from SDK 864a8e5 wire.rs. */
import type {Serde} from './serde.js';
import {writeShape} from './serde.js';
import {jsonWireSize} from './serde-json.js';

export class WireError extends Error {
  constructor(readonly code:'FrameBudget'|'InvalidFrame'){super(code==='FrameBudget'?'native plugin frame exceeds its byte budget':'invalid native plugin JSON frame');this.name='WireError';}
}
export function isDigest(value:string):boolean{return value.length===64&&/^[0-9a-f]{64}$/u.test(value);}
export function validIdentity(packageKey:string,instance:string,request:string):boolean{
 const canonical=(value:string)=>value.length===36&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u.test(value);
 return isDigest(packageKey)&&canonical(instance)&&canonical(request);
}
export function decode<T>(payload:Uint8Array,max:number,codec:Serde<T>):T{
 if(payload.length===0||payload.length>=max)throw new WireError('FrameBudget');
 if(payload.includes(10)||payload.includes(13))throw new WireError('InvalidFrame');
 try{return codec.decode(payload);}catch{throw new WireError('InvalidFrame');}
}
export function encode<T>(value:T,max:number,codec:Serde<T>):Uint8Array{
 try{
  if(jsonWireSize(writeShape(codec.shape,value),max)>=max)throw new WireError('FrameBudget');
  const payload=codec.encode(value);if(payload.length>=max)throw new WireError('FrameBudget');
  const frame=new Uint8Array(payload.length+1);frame.set(payload);frame[payload.length]=10;return frame;
 }catch(error){if(error instanceof WireError)throw error;throw new WireError('InvalidFrame');}
}
