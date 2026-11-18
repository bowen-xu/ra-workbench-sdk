/** Original algorithm assertions captured independently of Serde observations. */
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {expect,test} from 'vitest';
import * as sdk from '@research-assistant/workbench-backend-sdk';
import {defineSerde} from '@research-assistant/workbench-backend-sdk/serde';
import {shapeFor} from './backend-legacy-types.js';
interface Call {readonly test:string;readonly method:string;readonly selfType:string;readonly argType:string;readonly selfCbor:string;readonly argsCbor:string;readonly expected:boolean|string}
const fixture=JSON.parse(gunzipSync(readFileSync(new URL('./backend-fixtures/legacy-method-cases.json.gz',import.meta.url))).toString('utf8')) as {cases:readonly Call[]};
function invoke(entry:Call):boolean|string{
 const self=sdk.paper_context_wire.decodePayload(entry.selfCbor,defineSerde<unknown>(shapeFor(entry.selfType)));
 const decodedArgs=sdk.paper_context_wire.decodePayload(entry.argsCbor,defineSerde<unknown>(shapeFor(entry.argType)));
 const args=entry.argType==='()'&&decodedArgs===null?[]:decodedArgs;if(!Array.isArray(args))throw new Error('original method arguments must be the captured tuple');
 if(entry.method==='candidate_review/items.rs::matches_source')return sdk.candidate_review.items.itemReviewMatchesDecision({kind:'select',payload:args[0] as import('@research-assistant/workbench-backend-sdk/json-wire').JsonValue,suggestionId:String(args[1])},{kind:'selected',result:{Ok:self as sdk.candidate_review.items.SuggestionV1}});
 const fn:unknown=({
  'candidate_review/generic.rs::is_bound_to':sdk.candidate_review.generic.genericPromotionIsBoundTo,
  'candidate_review/wire.rs::matches_decision':sdk.candidate_review.wire.reviewMatchesDecision,
  'candidate_review/items.rs::matches_decision':sdk.candidate_review.items.itemReviewMatchesDecision,
  'knowledge_promotion.rs::matches_decision':sdk.knowledge_promotion.knowledgeValidationMatchesDecision,
  'analysis_workflow/wire.rs::matches_decision':sdk.analysis_workflow.wire.workflowMatchesDecision,
  'semantic_index/rules.rs::matches_input':sdk.semantic_index.rules.indexDecisionMatchesInput,
  'writing_file.rs::is_text_path':sdk.writing_file.fileKindPolicyIsTextPath,
  'catalog/input.rs::operation':sdk.catalog.catalogInputOperation,
  'catalog/output.rs::operation':sdk.catalog.catalogOutputOperation,
  'writing_project/operations.rs::operation':sdk.writing_project.inputOperation,
 } as Readonly<Record<string,unknown>>)[entry.method];
 if(typeof fn!=='function')throw new Error('unmapped original algorithm: '+entry.method);
 return Reflect.apply(fn,undefined,[self,...args]) as boolean|string;
}
for(const [name,cases] of Map.groupBy(fixture.cases,entry=>entry.test))test('original algorithm assertions: '+name,()=>{
 expect(cases.length).toBeGreaterThan(0);for(const [index,entry] of cases.entries())expect(invoke(entry),entry.method+' #'+index).toBe(entry.expected);
});
