/** Original tests whose assertions exercise binary transport or pure matching. */
import {expect,test} from 'vitest';
import * as sdk from '@research-assistant/workbench-backend-sdk';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import type {JsonValue} from '@research-assistant/workbench-backend-sdk/json-wire';
const {encodePayload,decodePayload}=sdk.paper_context_wire;
const valueCodec=defineSerde<JsonValue>({kind:'json'});
test('typed_metadata_payload_preserves_original_values_and_pair_order',()=>{
 const input:sdk.context_metadata.ContextMetadataInputV1={paperId:' paper Ω ',base:{title:' 证据\n🧪\0 ',abstract:null,volume:'',numbers:[-9223372036854775808n,9223372036854775807n,18446744073709551615n,-0,0.09090909090909091]},creators:[['  机构','author'],['姓 名 ','editor']],identifiers:[['doi','same'],['doi','same']]};
 const restored=decodePayload(encodePayload(input,sdk.context_metadata.ContextMetadataInputV1Serde),sdk.context_metadata.ContextMetadataInputV1Serde);expect(restored).toEqual(input);
 expect(sdk.encodeCanonicalJsonValue(restored.base)).toEqual(sdk.encodeCanonicalJsonValue(input.base));expect(Object.is((restored.base as Record<string,JsonValue>).numbers instanceof Array?((restored.base as Record<string,JsonValue>).numbers as readonly JsonValue[])[3]:undefined,-0)).toBe(true);
});
test('original_graph_and_encoded_result_keep_exact_types',()=>{
 const {foundations,algorithms}=sdk.knowledge_promotion;
 const graph:sdk.knowledge_promotion.foundations.FoundationInputV1={paperIds:['left','right'],papers:{left:{title:'Title Ω',concepts:{concept:{revision:3n,label:'Label Ω'}}}}};
 expect(decodePayload(encodePayload(graph,foundations.FoundationInputV1Serde),foundations.FoundationInputV1Serde)).toEqual(graph);
 const result=defineSerde({kind:'enum',variants:[{name:'Ok',shape:{kind:'array',item:algorithms.PaperFoundationSimilaritySerde.shape}},{name:'Err',shape:foundations.FoundationRejectionV1Serde.shape}]});
 const input:sdk.knowledge_promotion.KnowledgeValidationInputV1={kind:'foundationComparison',input:graph};
 expect(sdk.knowledge_promotion.knowledgeValidationMatchesDecision(input,{kind:'foundationComparison',result:{Ok:encodePayload({Err:{kind:'notFound'}},result)}})).toBe(true);
 expect(sdk.knowledge_promotion.knowledgeValidationMatchesDecision(input,{kind:'foundationComparison',result:{Ok:encodePayload(['invalid row'],valueCodec)}})).toBe(false);
 expect(sdk.knowledge_promotion.knowledgeValidationMatchesDecision(input,{kind:'checked',rejection:null})).toBe(false);
});
test('original_rejection_messages_are_safe_and_exact',()=>{
 const cases:readonly(readonly[sdk.reference_records.ReferenceRecordRejectionV1,string])[]=[['invalidFields','参考条目字段无效'],['invalidStates','参考条目状态组合无效'],['invalidMetadataFields','参考条目解析字段或来源无效'],['anchorOwnership','参考条目来源必须属于当前文献'],['matchedItemMissing','匹配的文献对象不存在'],['newExpectedRevision','新参考条目不能携带预期版本'],['immutableOwner','参考条目不能改写所属文献或原始来源'],['fieldsEncoding','参考字段无法序列化'],['snapshotEncoding','参考条目版本无法序列化'],['storedFieldsEncoding','参考字段存储格式无效']];
 for(const [reason,message] of cases)expect(sdk.reference_records.referenceRecordRejectionV1Message(reason)).toBe(message);
});
test('owned_snapshot_codec_and_result_identity_are_preserved',()=>{
 const snapshot:sdk.research_export.ResearchExportSnapshotV1={applicationVersion:'0.7.6',exportedAt:'time',datasets:[{name:'claims',records:[{id:'claim',statement:'Ω'}]}]};
 expect(decodePayload(encodePayload(snapshot,sdk.research_export.ResearchExportSnapshotV1Serde),sdk.research_export.ResearchExportSnapshotV1Serde)).toEqual(snapshot);
 const input:sdk.analysis_workflow.wire.WorkflowInputV1={kind:'researchExport',snapshot};const prepared:sdk.research_export.PreparedResearchExportV1={exportedAt:'time',manifestJson:'{}',markdown:'Ω',objectCount:1n,sourceCount:0n};
 expect(sdk.analysis_workflow.wire.workflowMatchesDecision(input,{kind:'researchExport',result:{Ok:prepared}})).toBe(true);
 expect(sdk.analysis_workflow.wire.workflowMatchesDecision(input,{kind:'researchExport',result:{Ok:{...prepared,exportedAt:'other'}}})).toBe(false);
 expect(sdk.analysis_workflow.wire.workflowMatchesDecision(input,{kind:'researchExport',result:{Err:{kind:'invalidSnapshot'}}})).toBe(true);
});
test('original_sink_failure_keeps_its_error_kind',()=>{
 const sink={write():never{throw {kind:'PermissionDenied'};},flush(){}};
 expect(()=>sdk.streaming_payload.writeJson(sink,{synthetic:true},valueCodec)).toThrow(sdk.streaming_payload.PayloadError);
 try{sdk.streaming_payload.writeJson(sink,{synthetic:true},valueCodec);}catch(error){expect(error).toMatchObject({failure:{kind:'Io',ioKind:'PermissionDenied'}});}
});
