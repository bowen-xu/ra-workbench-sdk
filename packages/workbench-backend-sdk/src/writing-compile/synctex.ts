/** Migrated from packages/workbench-native-sdk/src/writing_compile/synctex.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";

export interface PdfLocationBits {
  readonly "page": number;
  readonly "xBits": bigint;
  readonly "yBits": bigint;
  readonly "widthBits": bigint;
  readonly "heightBits": bigint;
}

export const PdfLocationBitsSerde: Serde<PdfLocationBits> = defineSerde<PdfLocationBits>({kind:'struct',denyUnknown:true,fields:{
  "page": {shape: {kind: 'u32'}},
  "xBits": {shape: {kind: 'u64'}},
  "yBits": {shape: {kind: 'u64'}},
  "widthBits": {shape: {kind: 'u64'}},
  "heightBits": {shape: {kind: 'u64'}}
}});

export interface InverseCandidate {
  readonly "input": string;
  readonly "line": number;
  readonly "column": (number | null);
}

export const InverseCandidateSerde: Serde<InverseCandidate> = defineSerde<InverseCandidate>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'string'}},
  "line": {shape: {kind: 'u32'}},
  "column": {shape: {kind: 'option', item: {kind: 'u32'}}}
}});

export interface InverseCandidates {
  readonly "items": readonly (InverseCandidate)[];
  readonly "generatedInput": boolean;
}

export const InverseCandidatesSerde: Serde<InverseCandidates> = defineSerde<InverseCandidates>({kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => InverseCandidateSerde.shape}}},
  "generatedInput": {shape: {kind: 'bool'}}
}});


/** Bit-preserving f64 conversion from the original From implementations. */
export function pdfLocationToBits(value:import('../writing-compile.js').SynctexPdfLocation):PdfLocationBits{
 const bits=(number:number)=>{const view=new DataView(new ArrayBuffer(8));view.setFloat64(0,number,false);return view.getBigUint64(0,false);};
 return{page:value.page,xBits:bits(value.x),yBits:bits(value.y),widthBits:bits(value.width),heightBits:bits(value.height)};
}
export function pdfLocationFromBits(value:PdfLocationBits):import('../writing-compile.js').SynctexPdfLocation{
 const float=(bits:bigint)=>{const view=new DataView(new ArrayBuffer(8));view.setBigUint64(0,bits,false);return view.getFloat64(0,false);};
 return{page:value.page,x:float(value.xBits),y:float(value.yBits),width:float(value.widthBits),height:float(value.heightBits)};
}
