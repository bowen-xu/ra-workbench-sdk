/** Original semantic-engine-api wire; all schemas forward the single public DTO owner. */
import type {EngineEnvelope,EngineRequest,EngineResponse,OpenRequest} from '@research-assistant/semantic-engine-api';
import {EngineEnvelopeSerde,EngineRequestSerde,EngineResponseSerde,OpenRequestSerde} from './semantic-shapes.js';
import type {Serde} from './serde.js';
export class SemanticCodecError extends Error{
 readonly code='InvalidFrame';constructor(){super('invalid semantic engine JSON payload');this.name='SemanticCodecError';}
}
function decode<T>(bytes:Uint8Array,codec:Serde<T>):T{try{return codec.decode(bytes);}catch{throw new SemanticCodecError();}}
function encode<T>(value:T,codec:Serde<T>):Uint8Array{try{return codec.encode(value);}catch{throw new SemanticCodecError();}}
export function decodeOpenRequest(bytes:Uint8Array):OpenRequest{return decode(bytes,OpenRequestSerde);}
export function encodeOpenRequest(value:OpenRequest):Uint8Array{return encode(value,OpenRequestSerde);}
export function decodeEngineRequest(bytes:Uint8Array):EngineRequest{return decode(bytes,EngineRequestSerde);}
export function encodeEngineRequest(value:EngineRequest):Uint8Array{return encode(value,EngineRequestSerde);}
export function decodeEngineResponse(bytes:Uint8Array):EngineResponse{return decode(bytes,EngineResponseSerde);}
export function encodeEngineResponse(value:EngineResponse):Uint8Array{return encode(value,EngineResponseSerde);}
export function decodeEngineEnvelope(bytes:Uint8Array):EngineEnvelope{return decode(bytes,EngineEnvelopeSerde);}
export function encodeEngineEnvelope(value:EngineEnvelope):Uint8Array{return encode(value,EngineEnvelopeSerde);}
