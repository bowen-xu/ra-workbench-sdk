/** Migrated from packages/workbench-native-sdk/src/paper_context/optional_value.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";

export type BinaryValueRef =
  "Absent"
  | {readonly "Present": JsonValue};

export const BinaryValueRefSerde: Serde<BinaryValueRef> = defineSerde<BinaryValueRef>({kind:'enum',variants:[
{name:"Absent",shape:{kind:'unit'},unit:true},
{name:"Present",shape:{kind: 'json'}}
]});

export type BinaryValue =
  "Absent"
  | {readonly "Present": JsonValue};

export const BinaryValueSerde: Serde<BinaryValue> = defineSerde<BinaryValue>({kind:'enum',variants:[
{name:"Absent",shape:{kind:'unit'},unit:true},
{name:"Present",shape:{kind: 'json'}}
]});


/** Canonical Option<Value> bridge; binary Serde retains Some(Null) with Present. */
export type {JsonOption} from '../binary-serde.js';
export function optionalValueToBinary(value:import('../binary-serde.js').JsonOption):BinaryValue{
 return value===null?'Absent':{Present:value.some};
}
export function optionalValueFromBinary(value:BinaryValue):import('../binary-serde.js').JsonOption{
 return value==='Absent'?null:{some:value.Present};
}
