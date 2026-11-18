import * as sdk from '@research-assistant/workbench-backend-sdk';
import type {Serde,Shape} from '@research-assistant/workbench-backend-sdk/serde';
/** Resolve the original Rust type path through the same public module relationships. */
export function shapeFor(name:string):Shape{
 let type=name.trim();while(type.startsWith('&'))type=type.slice(1);
 if(type==='serde_json::value::Value')return{kind:'json'};
 if(type==='alloc::string::String'||type==='str')return{kind:'string'};
 if(type==='bool')return{kind:'bool'};
 if(['i64','u64','usize','i32','u32','u16','u8','f64','f32'].includes(type))return{kind:type as 'i64'|'u64'|'usize'|'i32'|'u32'|'u16'|'u8'|'f64'|'f32'};
 if(type==='()')return{kind:'unit'};
 if(type.startsWith('(')&&type.endsWith(')'))return{kind:'tuple',items:splitTypes(type.slice(1,-1)).filter(Boolean).map(shapeFor)};
 if(type.startsWith('[')&&type.endsWith(']')){
  const content=type.slice(1,-1),semi=content.lastIndexOf(';');
  return semi<0?{kind:'array',item:shapeFor(content)}:{kind:'tuple',items:Array.from({length:Number(content.slice(semi+1))},()=>shapeFor(content.slice(0,semi)))};
 }
 const generic=type.indexOf('<');
 if(generic>=0){
  const head=type.slice(0,generic),args=splitTypes(type.slice(generic+1,-1));
  if(['alloc::vec::Vec','alloc::collections::vec_deque::VecDeque'].includes(head))return{kind:'array',item:shapeFor(required(args[0]))};
  if(head==='core::option::Option')return{kind:'option',item:shapeFor(required(args[0]))};
  if(head==='core::result::Result')return{kind:'enum',variants:[{name:'Ok',shape:shapeFor(required(args[0]))},{name:'Err',shape:shapeFor(required(args[1]))}]};
  if(head==='research_workbench_native_sdk::nal_bootstrap::SourceProbe')return sdk.nal_bootstrap.SourceProbeSerde(shapeFor(required(args[0]))).shape;
  if(head==='alloc::boxed::Box')return shapeFor(required(args[0]));
  throw new Error('unmapped original generic type: '+type);
 }
 const parts=type.split('::'),crate=parts.shift();let owner:unknown=sdk;
 if(crate==='research_agent_api'){owner=sdk.agent_wire;parts.splice(0,parts.length-1);}
 else if(crate==='research_semantic_engine_api')owner=sdk.semantic_wire;
 else if(crate!=='research_workbench_native_sdk')throw new Error('unmapped original crate: '+type);
 const declaration=parts.pop();const privatePublicAliases:Readonly<Record<string,readonly string[]>>={'catalog::input':['catalog'],'catalog::output':['catalog'],'writing_project::operations':['writing_project'],'candidate_contracts::payloads':['candidate_contracts'],'candidate_contracts::template':['candidate_contracts'],'candidate_contracts::template_wire':['candidate_contracts'],'duplicate_merge::snapshot':['duplicate_merge'],'metadata::inputs':['metadata'],'metadata::plans':['metadata'],'nal_bootstrap::plans':['nal_bootstrap'],'nal_bootstrap::probes':['nal_bootstrap'],'nal_bootstrap::source':['nal_bootstrap'],'nal_mutation::plans':['nal_mutation']};const publicPath=privatePublicAliases[parts.join('::')]??parts;for(const module of publicPath){if(owner===null||typeof owner!=='object'||!(module in owner))throw new Error('missing public original module: '+type);owner=(owner as Record<string,unknown>)[module];}
 if(owner===null||typeof owner!=='object')throw new Error('missing public original owner: '+type);
 const codec=(owner as Record<string,unknown>)[declaration+'Serde'];
 if(codec===null||typeof codec!=='object'||!('shape' in codec))throw new Error('missing original runtime codec: '+type);
 return (codec as Serde<unknown>).shape;
}
function required(value:string|undefined):string{if(value===undefined)throw new Error('missing original type argument');return value;}
function splitTypes(value:string):string[]{const parts:string[]=[];let depth=0,start=0;for(let i=0;i<value.length;i+=1){const char=value[i];if(char==='<'||char==='['||char==='(')depth+=1;if(char==='>'||char===']'||char===')')depth-=1;if(char===','&&depth===0){parts.push(value.slice(start,i).trim());start=i+1;}}parts.push(value.slice(start).trim());return parts;}
