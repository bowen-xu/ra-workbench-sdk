import {expect,test} from 'vitest';
import {semantic_index as index} from '@research-assistant/workbench-backend-sdk';
function decode(namespace:string,dimension:bigint,invalidPath:boolean){
 const calls:number[]=[];try{const value=index.decodePendingJob(i=>{calls.push(i);if(i===2)return namespace;if(i===3&&invalidPath)throw 'path column conversion';return 'field-'+i;},i=>{calls.push(i);return i===4?dimension:i===14?7n:i===9?11n:(()=>{throw new Error('unexpected integer column');})();},message=>message);return{calls,value,error:null};}catch(error){return{calls,value:null,error};}
}
test('namespace_rejection_precedes_later_path_conversion',()=>{const result=decode('unknown',-1n,true);expect(result.error).toBe('语义索引 namespace 无效');expect(result.calls).toEqual([2,4,14,0,1]);});
test('path_conversion_precedes_dimension_rejection_and_later_metadata',()=>{const first=decode('accepted_concepts',-1n,true);expect(first.error).toBe('path column conversion');expect(first.calls).toEqual([2,4,14,0,1,3]);const second=decode('accepted_concepts',-1n,false);expect(second.error).toBe('向量维度无效');expect(second.calls).toEqual([2,4,14,0,1,3]);});
test('finite_index_results_bind_job_scope_cas_and_physical_receipt_facts',()=>{
 const matches=index.rules.indexDecisionMatchesInput;
 const job:index.EmbeddingJobSummary={jobId:'job',representationId:'representation',subjectKind:'concept',subjectId:'concept',status:'queued',attempt:1n,errorCode:null,createdAt:'created',finishedAt:null};
 const retry:index.rules.IndexInputV1={stage:'retry',record_status:'queued',latest:job};
 expect(matches({kind:'reuseJob',summary:job,should_start:true},retry)).toBe(true);expect(matches({kind:'reuseJob',summary:job,should_start:false},retry)).toBe(false);expect(matches({kind:'reuseJob',summary:{...job,jobId:'outside'},should_start:true},retry)).toBe(false);
 expect(matches({kind:'validated'},retry)).toBe(false);expect(matches({kind:'queueJob'},retry)).toBe(true);
 for(const changed of [0n,1n,2n]){expect(matches({kind:'validated'},{stage:'running',changed})).toBe(changed===1n);expect(matches({kind:'validated'},{stage:'ready',changed})).toBe(changed===1n);}
 expect(matches({kind:'validated'},{stage:'space',exists:false})).toBe(false);
 const input:index.rules.IndexInputV1={stage:'reconcileRecord',record:{recordId:'record',representationId:'representation',lanceRowId:'row',inputSha256:'expected',status:'running'},stored:{inputSha256:'expected',datasetVersion:18446744073709551615n,vectorNormBits:0x7fc01234}};
 for(const [dataset_version,vector_norm_bits,expected] of [[18446744073709551615n,0x7fc01234,true],[1n,0x7fc01234,false],[18446744073709551615n,0x7fc01235,false]] as const)expect(matches({kind:'reconcile',action:{kind:'complete',dataset_version,vector_norm_bits}},input)).toBe(expected);
 expect(matches({kind:'reconcile',action:{kind:'complete',dataset_version:18446744073709551615n,vector_norm_bits:0x7fc01234}},{...input,stored:{...input.stored!,inputSha256:'different'}})).toBe(false);
});

test('owned_job_preserves_original_field_order_and_all_namespace_contracts',()=>{
 for(const namespace of ['accepted_concepts','candidate_staging','definition_claims','source_passages']){
  const result=decode(namespace,0n,false);expect(result.error).toBeNull();expect(result.value).toMatchObject({namespace,dimension:0n,row:{generation:7n,subject_revision:11n,vector:[]}});
  expect(result.calls).toEqual([2,4,14,0,1,3,16,17,18,5,6,7,8,9,10,11,12,13,15]);
 }
});
