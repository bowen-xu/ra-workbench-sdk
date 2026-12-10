/** Original non-serialization validation tests from SDK data/tests.rs. */
import {expect,test} from 'vitest';
import {data} from '@research-assistant/workbench-backend-sdk';
const grant=():data.DataResourceGrant=>({id:'source.annotation.by-target',version:1,sha256:'a1'.repeat(32),access:'read',parameters:[{dataType:'text',nullable:false}],columns:[{dataType:'integer',nullable:false},{dataType:'text',nullable:true}]});
const call=(arguments_:readonly data.DataValue[]):data.DataCall=>({id:grant().id,version:1,arguments:arguments_});
function rejected(action:()=>void,code:data.DataValidationErrorCode,details?:Partial<data.DataErrorDetails>):void{
 try{action();throw new Error('expected validation rejection');}catch(error){expect(error).toBeInstanceOf(data.DataValidationError);expect(error).toMatchObject({code,...(details===undefined?{}:{details})});}
}
test('declarations_require_exact_resource_identity_hash_and_access_shape',()=>{
 const original=grant();expect(()=>data.validateDataResourceGrant(original)).not.toThrow();
 for(const id of ['', 'sql/path','sql\\path','has space','文献','id\0'])rejected(()=>data.validateDataResourceGrant({...original,id}),'InvalidResourceId');
 for(const sha256 of ['a'.repeat(63),'A'.repeat(64),'g'.repeat(64)])rejected(()=>data.validateDataResourceGrant({...original,sha256}),'InvalidResourceHash');
 rejected(()=>data.validateDataResourceGrant({...original,version:0}),'InvalidVersion');
 rejected(()=>data.validateDataResourceGrant({...original,columns:[]}),'InvalidColumns');
 rejected(()=>data.validateDataResourceGrant({...original,access:'write'}),'InvalidColumns');
 expect(()=>data.validateDataResourceGrant({...original,access:'write',columns:[]})).not.toThrow();
});
test('calls_reject_wrong_versions_counts_nulls_and_type_coercion',()=>{
 const declaration=grant(),valid=call([{kind:'text',value:'target'}]);expect(()=>data.validateDataCallFor(valid,declaration)).not.toThrow();
 rejected(()=>data.validateDataCallFor({...valid,version:2},declaration),'CallIdentityMismatch');
 rejected(()=>data.validateDataCallFor({...valid,id:valid.id+'.other'},declaration),'CallIdentityMismatch');
 rejected(()=>data.validateDataCallFor(call([]),declaration),'ArgumentCount',{expected:1,actual:0});
 rejected(()=>data.validateDataCallFor(call([{kind:'null',value:null}]),declaration),'Argument',{index:0,source:expect.objectContaining({code:'NullNotAllowed'})});
 expect(()=>data.validateDataCallFor(call([{kind:'null',value:null}]),{...declaration,parameters:[{dataType:'text',nullable:true}]})).not.toThrow();
 rejected(()=>data.validateDataCallFor(call([{kind:'integer',value:1n}]),{...declaration,parameters:[{dataType:'real',nullable:false}]}),'Argument',{index:0,source:expect.objectContaining({code:'TypeMismatch',expected:'real'})});
});
test('row_validation_checks_later_rows_and_every_column_without_truncation',()=>{
 const declaration=grant();const rows:data.DataValue[][]=[[{kind:'integer',value:9223372036854775807n},{kind:'null',value:null}],[{kind:'integer',value:2n},{kind:'text',value:'second'}]];
 const before=structuredClone(rows);expect(()=>data.validateDataRowsFor({rows},declaration)).not.toThrow();expect(rows).toEqual(before);
 rows[1]?.push({kind:'text',value:'extra'});rejected(()=>data.validateDataRowsFor({rows},declaration),'ColumnCount',{row:1,expected:2,actual:3});expect(rows[1]).toHaveLength(3);
 rows[1]?.pop();const row=rows[1];if(row===undefined)throw new Error('missing original row');row[1]={kind:'blob',value:[1]};
 rejected(()=>data.validateDataRowsFor({rows},declaration),'Cell',{row:1,column:1,source:expect.objectContaining({code:'TypeMismatch',expected:'text'})});
 expect(()=>data.validateDataRowsFor({rows:[]},declaration)).not.toThrow();
});

test('non_finite_reals_cannot_be_encoded_or_used_as_arguments_or_cells',()=>{
 for(const value of [NaN,Infinity,-Infinity]){
  const real:data.DataValue={kind:'real',value};expect(()=>data.validateDataValue(real)).toThrow(data.DataValueError);expect(()=>data.DataValueSerde.encode(real)).toThrow();
  rejected(()=>data.validateDataCallFor(call([real]),{...grant(),parameters:[{dataType:'real',nullable:false}]}),'Argument',{index:0,source:expect.objectContaining({code:'NonFiniteReal'})});
  rejected(()=>data.validateDataRowsFor({rows:[[real]]},{...grant(),columns:[{dataType:'real',nullable:false}]}),'Cell',{row:0,column:0,source:expect.objectContaining({code:'NonFiniteReal'})});
 }
 expect(()=>data.DataValueSerde.decode(new TextEncoder().encode('{"kind":"real","value":1e400}'))).toThrow();
});
test('result_access_is_not_interchangeable_and_affected_counts_are_exact',()=>{
 const read=grant(),write:data.DataResourceGrant={...read,access:'write',columns:[]};
 rejected(()=>data.validateDataResultFor({kind:'affected',value:0n},read),'ResultAccessMismatch');
 const affected:data.DataResult={kind:'affected',value:18446744073709551615n};expect(()=>data.validateDataResultFor(affected,write)).not.toThrow();expect(data.DataResultSerde.decode(data.DataResultSerde.encode(affected))).toEqual(affected);
 rejected(()=>data.validateDataResultFor({kind:'rows',value:{rows:[]}},write),'ResultAccessMismatch');
});
