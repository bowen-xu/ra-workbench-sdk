/** Original finite data declarations and validation from SDK 864a8e5 data.rs. */
import {defineSerde} from './serde.js';
import type {Shape} from './serde.js';

export type DataType = 'integer' | 'real' | 'text' | 'blob';
export type DataAccess = 'read' | 'write';
export type DataValue = {readonly kind:'null';readonly value:null}
  | {readonly kind:'integer';readonly value:bigint}
  | {readonly kind:'real';readonly value:number}
  | {readonly kind:'text';readonly value:string}
  | {readonly kind:'blob';readonly value:readonly number[]};
export interface DataField {readonly dataType:DataType;readonly nullable:boolean}
export interface DataResourceGrant {
  readonly id:string;readonly version:number;readonly sha256:string;readonly access:DataAccess;
  readonly parameters:readonly DataField[];readonly columns:readonly DataField[];
}
export interface DataCall {readonly id:string;readonly version:number;readonly arguments:readonly DataValue[]}
export interface DataRows {readonly rows:readonly (readonly DataValue[])[]}
export type DataResult = {readonly kind:'rows';readonly value:DataRows}|{readonly kind:'affected';readonly value:bigint};

export class DataValueError extends Error {
  constructor(readonly code:'NonFiniteReal'|'NullNotAllowed'|'TypeMismatch',readonly expected?:DataType) {
    super(code==='NonFiniteReal'?'real data values must be finite':code==='NullNotAllowed'?'null is not allowed for this field'
      :`data value does not have the declared ${expected===undefined?'':expected[0]?.toUpperCase()+expected.slice(1)} type`);
    this.name='DataValueError';
  }
}
export type DataValidationErrorCode='InvalidResourceId'|'InvalidVersion'|'InvalidResourceHash'|'InvalidColumns'
  |'CallIdentityMismatch'|'ArgumentCount'|'Argument'|'ColumnCount'|'Cell'|'ResultAccessMismatch';
export interface DataErrorDetails {readonly expected?:number;readonly actual?:number;readonly index?:number;
  readonly row?:number;readonly column?:number;readonly source?:DataValueError}
export class DataValidationError extends Error {
  readonly details:DataErrorDetails;
  constructor(readonly code:DataValidationErrorCode,details:DataErrorDetails={}) {
    const messages={
      InvalidResourceId:'resource id must contain only ASCII letters, digits, dots, dashes or underscores',
      InvalidVersion:'resource version must be positive',InvalidResourceHash:'resource hash must contain 64 lowercase hexadecimal digits',
      InvalidColumns:'read resources require columns and write resources cannot declare columns',
      CallIdentityMismatch:'data call id or version does not match its declaration',
      ArgumentCount:`data call requires ${details.expected} arguments, received ${details.actual}`,
      Argument:`invalid data argument at index ${details.index}: ${details.source?.message}`,
      ColumnCount:`data row ${details.row} requires ${details.expected} columns, received ${details.actual}`,
      Cell:`invalid data value at row ${details.row}, column ${details.column}: ${details.source?.message}`,
      ResultAccessMismatch:'data result does not match the declared resource access',
    };
    super(messages[code],{cause:details.source});this.name='DataValidationError';this.details=details;
  }
}
export function validateDataValue(value:DataValue):void {
  if(value.kind==='real'&&!Number.isFinite(value.value))throw new DataValueError('NonFiniteReal');
}
export function validateDataValueFor(value:DataValue,field:DataField):void {
  validateDataValue(value);
  if(value.kind==='null'){if(!field.nullable)throw new DataValueError('NullNotAllowed');return;}
  if(value.kind!==field.dataType)throw new DataValueError('TypeMismatch',field.dataType);
}
export function validateDataResourceGrant(grant:DataResourceGrant):void {
  if(grant.id===''||!/^[a-zA-Z0-9._-]+(?![\s\S])/u.test(grant.id))throw new DataValidationError('InvalidResourceId');
  if(grant.version===0)throw new DataValidationError('InvalidVersion');
  if(grant.sha256.length!==64||!/^[0-9a-f]{64}$/u.test(grant.sha256))throw new DataValidationError('InvalidResourceHash');
  if((grant.access==='read')===(grant.columns.length===0))throw new DataValidationError('InvalidColumns');
}
export function validateDataCallFor(call:DataCall,grant:DataResourceGrant):void {
  validateDataResourceGrant(grant);
  if(call.id!==grant.id||call.version!==grant.version)throw new DataValidationError('CallIdentityMismatch');
  if(call.arguments.length!==grant.parameters.length)throw new DataValidationError('ArgumentCount',{expected:grant.parameters.length,actual:call.arguments.length});
  for(let index=0;index<call.arguments.length;index+=1){const value=call.arguments[index],field=grant.parameters[index];
    if(value===undefined||field===undefined)throw new DataValidationError('ArgumentCount',{expected:grant.parameters.length,actual:call.arguments.length});
    try{validateDataValueFor(value,field);}catch(source){if(source instanceof DataValueError)throw new DataValidationError('Argument',{index,source});throw source;}}
}
export function validateDataRowsFor(result:DataRows,grant:DataResourceGrant):void {
  validateDataResourceGrant(grant);if(grant.access!=='read')throw new DataValidationError('ResultAccessMismatch');
  for(let row=0;row<result.rows.length;row+=1){const values=result.rows[row];if(values===undefined)continue;
    if(values.length!==grant.columns.length)throw new DataValidationError('ColumnCount',{row,expected:grant.columns.length,actual:values.length});
    for(let column=0;column<values.length;column+=1){const value=values[column],field=grant.columns[column];
      if(value===undefined||field===undefined)throw new DataValidationError('ColumnCount',{row,expected:grant.columns.length,actual:values.length});
      try{validateDataValueFor(value,field);}catch(source){if(source instanceof DataValueError)throw new DataValidationError('Cell',{row,column,source});throw source;}}}
}
export function validateDataResultFor(result:DataResult,grant:DataResourceGrant):void {
  validateDataResourceGrant(grant);if(result.kind==='rows'){validateDataRowsFor(result.value,grant);return;}
  if(grant.access!=='write')throw new DataValidationError('ResultAccessMismatch');
}
const string:Shape={kind:'string'},u32:Shape={kind:'u32'};
export const DataTypeSerde=defineSerde<DataType>({kind:'enum',variants:['integer','real','text','blob'].map(name=>({name,shape:{kind:'unit'},unit:true}))});
export const DataAccessSerde=defineSerde<DataAccess>({kind:'enum',variants:['read','write'].map(name=>({name,shape:{kind:'unit'},unit:true}))});
export const DataFieldSerde=defineSerde<DataField>({kind:'struct',denyUnknown:true,fields:{dataType:{shape:{kind:'ref',resolve:()=>DataTypeSerde.shape}},nullable:{shape:{kind:'bool'}}}});
const rawValue:Shape={kind:'enum',tag:'kind',content:'value',requireContent:true,denyUnknown:true,variants:[
  {name:'null',shape:{kind:'unit'}},{name:'integer',shape:{kind:'i64'}},{name:'real',shape:{kind:'f64'}},
  {name:'text',shape:string},{name:'blob',shape:{kind:'array',item:{kind:'u8'}}},
]};
export const DataValueSerde=defineSerde<DataValue>({kind:'validated',shape:rawValue,validate:value=>validateDataValue(value as DataValue)});
const fieldArray:Shape={kind:'array',item:{kind:'ref',resolve:()=>DataFieldSerde.shape}};
const valueArray:Shape={kind:'array',item:{kind:'ref',resolve:()=>DataValueSerde.shape}};
export const DataResourceGrantSerde=defineSerde<DataResourceGrant>({kind:'struct',denyUnknown:true,fields:{id:{shape:string},version:{shape:u32},sha256:{shape:string},access:{shape:{kind:'ref',resolve:()=>DataAccessSerde.shape}},parameters:{shape:fieldArray},columns:{shape:fieldArray}}});
export const DataCallSerde=defineSerde<DataCall>({kind:'struct',denyUnknown:true,fields:{id:{shape:string},version:{shape:u32},arguments:{shape:valueArray}}});
export const DataRowsSerde=defineSerde<DataRows>({kind:'struct',denyUnknown:true,fields:{rows:{shape:{kind:'array',item:valueArray}}}});
export const DataResultSerde=defineSerde<DataResult>({kind:'enum',tag:'kind',content:'value',denyUnknown:true,variants:[{name:'rows',shape:{kind:'ref',resolve:()=>DataRowsSerde.shape}},{name:'affected',shape:{kind:'u64'}}]});
