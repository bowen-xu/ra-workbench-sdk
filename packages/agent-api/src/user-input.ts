import {encode} from 'cborg/json';
import {SubmissionError} from './submission.js';
import {validateSkillIdentity} from './skills.js';
import {parse} from './text-patch/address.js';
import {evidenceImageValid, validTarget} from './user-input/evidence.js';
/** Migrated from packages/agent-api/src/user_input.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {SkillIdentity} from "./skills.js";
import type {EvidenceImage} from "./user-input/evidence.js";

export type UserInput =
  {readonly "type": "text"; readonly "text": string; readonly "textElements": readonly (TextElement)[]}
  | {readonly "type": "skill"; readonly "name": string; readonly "identity": SkillIdentity}
  | {readonly "type": "mention"; readonly "name": string; readonly "target": MentionTarget}
  | {readonly "type": "annotation"; readonly "source": (string | null); readonly "title": string; readonly "text": string; readonly "comment": string; readonly "image": (EvidenceImage | null); readonly "displayText": (string | null)};

export interface TextElement {
  readonly "startUtf16": bigint;
  readonly "endUtf16": bigint;
  readonly "itemIndex": bigint;
}

export type MentionTarget =
  {readonly "kind": "tool"; readonly "serverId": string; readonly "environmentId": string; readonly "revision": string}
  | {readonly "kind": "file"; readonly "sourceId": string; readonly "resourceId": string; readonly "sourceUrl": (string | null); readonly "revision": string};


/** Original immutable structured-input validation, preserving UTF-16 boundaries. */
export function validateUserInput(items: readonly UserInput[], text: string): void {
  function fail(): never {throw new SubmissionError('InvalidInput');}
  if(items.length===0) return;
  if(items.length>257) fail();
  const first=items[0];
  if(first?.type!=='text'||first.text!==text||first.textElements.length>256) fail();
  let previousEnd=0n;
  const boundaries=new Set<bigint>([0n]);let offset=0n;
  for(const character of text){offset+=BigInt(character.length);boundaries.add(offset);}
  for(const element of first.textElements){
    const index=Number(element.itemIndex);const target=items[index];
    if(element.startUtf16<previousEnd||element.endUtf16<=element.startUtf16||element.endUtf16>BigInt(text.length)
      ||element.itemIndex===0n||element.itemIndex>=BigInt(items.length)
      ||(target?.type!=='skill'&&target?.type!=='mention')
      ||!boundaries.has(element.startUtf16)||!boundaries.has(element.endUtf16))fail();
    previousEnd=element.endUtf16;
  }
  for(const item of items.slice(1)){
    let valid=false;
    switch(item.type){
      case 'text':break;
      case 'annotation':valid=validTarget(item.source,item.title,item.text)
        &&(item.source!==null||(item.image===null&&item.displayText===null))
        &&utf8(item.comment)<=65536&&!item.comment.includes('\0')
        &&(item.image===null||evidenceImageValid(item.image))
        &&(item.displayText===null||(utf8(item.displayText)<=262144&&!item.displayText.includes('\0')));break;
      case 'skill':try{validateSkillIdentity(item.identity);valid=safe(item.name);}catch{valid=false;}break;
      case 'mention':
        if(!safe(item.name))break;
        if(item.target.kind==='tool')valid=[item.target.serverId,item.target.environmentId,item.target.revision].every(safe);
        else {valid=[item.target.sourceId,item.target.resourceId].every(safe);if(valid&&item.target.sourceUrl!==null){try{parse(item.target.sourceUrl);}catch{valid=false;}}}
        break;
    }
    if(!valid)fail();
  }
  try{if(encode(items.map(userInputWire),{mapSorter:()=>0}).length>2*1024*1024)fail();}catch{fail();}
}

/** Exact original serialization omissions, before the immutable input budget. */
export function userInputWire(item: UserInput): object {
  switch(item.type){
    case 'text':return {type:item.type,text:item.text,textElements:item.textElements};
    case 'skill':return {type:item.type,name:item.name,identity:item.identity};
    case 'mention':{
      const target=item.target.kind==='tool'?{kind:'tool',serverId:item.target.serverId,environmentId:item.target.environmentId,revision:item.target.revision}
        :{kind:'file',sourceId:item.target.sourceId,resourceId:item.target.resourceId,...(item.target.sourceUrl===null?{}:{sourceUrl:item.target.sourceUrl})};
      return {type:item.type,name:item.name,target};
    }
    case 'annotation':return {type:'annotation',...(item.source===null?{}:{source:item.source}),title:item.title,text:item.text,comment:item.comment,
      ...(item.image===null?{}:{image:item.image}),...(item.displayText===null?{}:{displayText:item.displayText})};
  }
}
function utf8(value:string):number{return new TextEncoder().encode(value).length;}
function safe(value:string):boolean{return /[^\p{White_Space}]/u.test(value)&&utf8(value)<=1024&&!/[\u0000-\u001f\u007f-\u009f]/u.test(value);}
