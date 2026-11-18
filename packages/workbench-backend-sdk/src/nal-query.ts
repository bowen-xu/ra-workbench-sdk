import type {JsonOption} from './binary-serde.js';
import {decodeJsonValue,encodeJsonValue} from './json-wire.js';

/** Migrated from packages/workbench-native-sdk/src/nal_query.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export const CAPABILITY_ID = "literature.nal-query-collections";

export const CAPABILITY_VERSION = 1;

export type Pattern =
  {readonly "kind": "concept"; readonly "id": string}
  | {readonly "kind": "paper"; readonly "id": string}
  | {readonly "kind": "variable"; readonly "name": string}
  | {readonly "kind": "product"; readonly "terms": readonly (Pattern)[]}
  | {readonly "kind": "conjunction"; readonly "terms": readonly (Pattern)[]}
  | {readonly "kind": "disjunction"; readonly "terms": readonly (Pattern)[]}
  | {readonly "kind": "statement"; readonly "copula": Copula; readonly "subject": Pattern; readonly "predicate": Pattern};

export const PatternSerde: Serde<Pattern> = defineSerde<Pattern>({kind:'enum',tag:"kind",variants:[
{name:"concept",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"paper",shape:{kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}}
}}},
{name:"variable",shape:{kind:'struct',denyUnknown:true,fields:{
  "name": {shape: {kind: 'string'}}
}}},
{name:"product",shape:{kind:'struct',denyUnknown:true,fields:{
  "terms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PatternSerde.shape}}}
}}},
{name:"conjunction",shape:{kind:'struct',denyUnknown:true,fields:{
  "terms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PatternSerde.shape}}}
}}},
{name:"disjunction",shape:{kind:'struct',denyUnknown:true,fields:{
  "terms": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => PatternSerde.shape}}}
}}},
{name:"statement",shape:{kind:'struct',denyUnknown:true,fields:{
  "copula": {shape: {kind: 'ref', resolve: () => CopulaSerde.shape}, default: 'inheritance'},
  "subject": {shape: {kind: 'ref', resolve: () => PatternSerde.shape}},
  "predicate": {shape: {kind: 'ref', resolve: () => PatternSerde.shape}}
}}}
]});

export type Copula =
  "inheritance"
  | "implication";

/** Original derived Default with #[default] Inheritance: nal_query.rs:37–44. */
export function copulaDefault(): Copula {return "inheritance";}

export const CopulaSerde: Serde<Copula> = defineSerde<Copula>({kind:'enum',variants:[
{name:"inheritance",shape:{kind:'unit'},unit:true},
{name:"implication",shape:{kind:'unit'},unit:true}
]});

export interface StatementCondition {
  readonly "copula": Copula;
  readonly "subject": Pattern;
  readonly "predicate": Pattern;
}

export const StatementConditionSerde: Serde<StatementCondition> = defineSerde<StatementCondition>({kind:'struct',denyUnknown:true,fields:{
  "copula": {shape: {kind: 'ref', resolve: () => CopulaSerde.shape}, default: 'inheritance'},
  "subject": {shape: {kind: 'ref', resolve: () => PatternSerde.shape}},
  "predicate": {shape: {kind: 'ref', resolve: () => PatternSerde.shape}}
}});

export type Condition =
  StatementCondition
  | GroupCondition;

export const ConditionSerde: Serde<Condition> = defineSerde<Condition>({kind:'enum',untagged:true,variants:[
{name:"Statement",shape:{kind: 'ref', resolve: () => StatementConditionSerde.shape}},
{name:"Group",shape:{kind: 'ref', resolve: () => GroupConditionSerde.shape}}
]});

export type GroupKind =
  "group";

export const GroupKindSerde: Serde<GroupKind> = defineSerde<GroupKind>({kind:'enum',variants:[
{name:"group",shape:{kind:'unit'},unit:true}
]});

export type GroupConnector =
  "conjunction"
  | "disjunction";

export const GroupConnectorSerde: Serde<GroupConnector> = defineSerde<GroupConnector>({kind:'enum',variants:[
{name:"conjunction",shape:{kind:'unit'},unit:true},
{name:"disjunction",shape:{kind:'unit'},unit:true}
]});

export interface GroupCondition {
  readonly "kind": GroupKind;
  readonly "connector": GroupConnector;
  readonly "children": readonly (Condition)[];
}

export const GroupConditionSerde: Serde<GroupCondition> = defineSerde<GroupCondition>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'ref', resolve: () => GroupKindSerde.shape}},
  "connector": {shape: {kind: 'ref', resolve: () => GroupConnectorSerde.shape}},
  "children": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConditionSerde.shape}}}
}});

export interface Definition {
  readonly "id": string;
  readonly "name": string;
  readonly "parentId": (string | null);
  readonly "conditions": readonly (Condition)[];
  readonly "outputVariables": (readonly (string)[] | null);
  readonly "outputMode": (OutputMode | null);
}

export const DefinitionSerde: Serde<Definition> = defineSerde<Definition>({kind:'struct',denyUnknown:true,fields:{
  "id": {shape: {kind: 'string'}},
  "name": {shape: {kind: 'string'}},
  "parentId": {shape: {kind: 'option', item: {kind: 'string'}}, skipNone: true, default: null},
  "conditions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ConditionSerde.shape}}},
  "outputVariables": {shape: {kind: 'option', item: {kind: 'array', item: {kind: 'string'}}}, skipNone: true, default: null},
  "outputMode": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => OutputModeSerde.shape}}, skipNone: true, default: null}
}});

export type OutputMode =
  "all";

export const OutputModeSerde: Serde<OutputMode> = defineSerde<OutputMode>({kind:'enum',variants:[
{name:"all",shape:{kind:'unit'},unit:true}
]});

export interface Content {
  readonly "definitions": readonly (Definition)[];
  readonly "cache": JsonOption;
  readonly "legacyImported": boolean;
}

export const ContentSerde: Serde<Content> = defineSerde<Content>({kind:'struct',denyUnknown:true,fields:{
  "definitions": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => DefinitionSerde.shape}}},
  "cache": {shape: {kind:'jsonOption',binaryTagged:false}},
  "legacyImported": {shape: {kind: 'bool'}}
}});

export interface Stored {
  readonly "revision": bigint;
  readonly "content": Content;
}

const StoredWireSerde=defineSerde<{revision:bigint;definitions:readonly Definition[];cache:JsonOption;legacyImported:boolean}>({kind:'struct',denyUnknown:true,fields:{revision:{shape:{kind:'i64'}},definitions:{shape:{kind:'array',item:{kind:'ref',resolve:()=>DefinitionSerde.shape}}},cache:{shape:{kind:'jsonOption',binaryTagged:false}},legacyImported:{shape:{kind:'bool'}}}});
export const StoredSerde: Serde<Stored> = defineSerde<Stored>({kind:'transform',shape:StoredWireSerde.shape,
 decode(value){const stored=value as {revision:bigint;definitions:readonly Definition[];cache:JsonOption;legacyImported:boolean};return {revision:stored.revision,content:{definitions:stored.definitions,cache:stored.cache,legacyImported:stored.legacyImported}};},
 encode(value){const stored=value as Stored;return{revision:stored.revision,...stored.content};}});


export interface StoredRow {
  readonly "revision": bigint;
  readonly "definitionsJson": string;
  readonly "cacheJson": (string | null);
  readonly "legacyImported": boolean;
}

export const StoredRowSerde: Serde<StoredRow> = defineSerde<StoredRow>({kind:'struct',denyUnknown:true,fields:{
  "revision": {shape: {kind: 'i64'}},
  "definitionsJson": {shape: {kind: 'string'}},
  "cacheJson": {shape: {kind: 'option', item: {kind: 'string'}}},
  "legacyImported": {shape: {kind: 'bool'}}
}});

export interface SavePlan {
  readonly "definitionsJson": string;
  readonly "cacheJson": (string | null);
  readonly "legacyImported": boolean;
}

export const SavePlanSerde: Serde<SavePlan> = defineSerde<SavePlan>({kind:'struct',denyUnknown:true,fields:{
  "definitionsJson": {shape: {kind: 'string'}},
  "cacheJson": {shape: {kind: 'option', item: {kind: 'string'}}},
  "legacyImported": {shape: {kind: 'bool'}}
}});

export type Rejection =
  {readonly "kind": "tooLarge"}
  | {readonly "kind": "invalidDefinition"}
  | {readonly "kind": "invalidHierarchy"}
  | {readonly "kind": "missingParent"}
  | {readonly "kind": "invalidOutputVariables"}
  | {readonly "kind": "invalidStructure"};

export const RejectionSerde: Serde<Rejection> = defineSerde<Rejection>({kind:'enum',tag:"kind",variants:[
{name:"tooLarge",shape:{kind:'struct',denyUnknown:true,fields:{}}},
{name:"invalidDefinition",shape:{kind:'struct',denyUnknown:true,fields:{}}},
{name:"invalidHierarchy",shape:{kind:'struct',denyUnknown:true,fields:{}}},
{name:"missingParent",shape:{kind:'struct',denyUnknown:true,fields:{}}},
{name:"invalidOutputVariables",shape:{kind:'struct',denyUnknown:true,fields:{}}},
{name:"invalidStructure",shape:{kind:'struct',denyUnknown:true,fields:{}}}
]});

export type PrepareOutcome =
  {readonly "status": "planned"; readonly "plan": SavePlan}
  | {readonly "status": "rejected"; readonly "reason": Rejection};

export const PrepareOutcomeSerde: Serde<PrepareOutcome> = defineSerde<PrepareOutcome>({kind:'enum',tag:"status",variants:[
{name:"planned",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => SavePlanSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});

export type ProjectionOutcome =
  {readonly "status": "success"; readonly "row": StoredRow}
  | {readonly "status": "rejected"; readonly "reason": Rejection};

export const ProjectionOutcomeSerde: Serde<ProjectionOutcome> = defineSerde<ProjectionOutcome>({kind:'enum',tag:"status",variants:[
{name:"success",shape:{kind:'struct',denyUnknown:true,fields:{
  "row": {shape: {kind: 'ref', resolve: () => StoredRowSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});


/** Original StoredRow::decode keeps definitions before the optional opaque cache. */
export function storedRowDecode(row:StoredRow):Stored{return {revision:row.revision,content:savePlanDecodeContent(row)};}
const DefinitionsSerde=defineSerde<readonly Definition[]>({kind:'array',item:{kind:'ref',resolve:()=>DefinitionSerde.shape}});
export function savePlanEncode(content:Content):SavePlan{
 return{definitionsJson:new TextDecoder().decode(DefinitionsSerde.encode(content.definitions)),cacheJson:content.cache===null?null:new TextDecoder().decode(encodeJsonValue(content.cache.some,{sortKeys:true})),legacyImported:content.legacyImported};
}
export function savePlanDecodeContent(plan:SavePlan):Content{
 const definitions=DefinitionsSerde.decode(new TextEncoder().encode(plan.definitionsJson));
 const cache=plan.cacheJson===null?null:{some:decodeJsonValue(new TextEncoder().encode(plan.cacheJson))};
 return{definitions,cache,legacyImported:plan.legacyImported};
}
