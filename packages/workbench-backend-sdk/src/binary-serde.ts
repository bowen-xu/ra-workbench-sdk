import {readJsonNumber} from './serde-json.js';
/** Original binary-only Serde adapters; human JSON profiles remain unchanged. */
import type {Shape} from './serde.js';

export type JsonOption = {readonly some: import('./json-wire.js').JsonValue} | null;

/** Resolve explicit binary profiles lazily, preserving recursive model references. */
export function binaryShape(shape: Shape): Shape {
  if(shape.kind==='f64'||shape.kind==='f32'){const narrow=shape.kind==='f32';return {kind:'custom',read(value){const n=readJsonNumber(value);if(n===undefined)throw new Error('invalid floating point');return narrow?Math.fround(Number(n.value)):Number(n.value);},write(value){if(typeof value!=='number')throw new Error('invalid floating point');return narrow?Math.fround(value):value;}};}
  if (shape.kind === 'mode') return binaryShape(shape.binary);
  if (shape.kind === 'jsonOption') {
    const plain: Shape = {kind: 'option', item: {kind: 'json'}};
    if (!shape.binaryTagged) return {kind:'transform',shape:plain,
      decode:value=>value===null?null:{some:value},encode:value=>value===null?null:(value as {some:unknown}).some};
    return {kind:'transform',shape:{kind:'enum',variants:[{name:'Absent',unit:true,shape:{kind:'unit'}},{name:'Present',shape:{kind:'json'}}]},
      decode:value=>value==='Absent'?null:{some:(value as {Present:unknown}).Present},
      encode:value=>value===null?'Absent':{Present:(value as {some:unknown}).some}};
  }
  if (shape.kind === 'ref') return {kind:'ref',resolve:()=>binaryShape(shape.resolve())};
  if (shape.kind === 'array' || shape.kind === 'option' || shape.kind === 'presentOption' || shape.kind === 'map') return {...shape,item:binaryShape(shape.item)};
  if (shape.kind === 'tuple') return {...shape,items:shape.items.map(binaryShape)};
  if (shape.kind === 'validated' || shape.kind === 'transform' || shape.kind === 'stringEnum') return {...shape,shape:binaryShape(shape.shape)};
  if (shape.kind === 'struct') return {...shape,fields:Object.fromEntries(Object.entries(shape.fields)
    .map(([name,field])=>[name,{...field,shape:binaryShape(field.shape)}]))};
  if (shape.kind === 'enum') return {...shape,variants:shape.variants.map(variant=>({...variant,shape:binaryShape(variant.shape)}))};
  return shape;
}
