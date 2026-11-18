/** Migrated from packages/workbench-native-sdk/src/nal_bootstrap.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";
import {type BootstrapSourceV1, BootstrapSourceV1Serde} from "./nal-bootstrap/source.js";
import {type BootstrapProbePreparationV1, BootstrapProbePreparationV1Serde} from "./nal-bootstrap/probes.js";
import {type BootstrapProbeFactsV1, BootstrapProbeFactsV1Serde} from "./nal-bootstrap/probes.js";
import {type BootstrapIdentitiesV1, BootstrapIdentitiesV1Serde} from "./nal-bootstrap/probes.js";

export const CAPABILITY_ID = "literature.nal-bootstrap";

export const CAPABILITY_VERSION = 1;

export type SourceProbe<T> =
  {readonly "state": "skipped"; }
  | {readonly "state": "available"; readonly "value": T}
  | {readonly "state": "deferred"; };

export function SourceProbeSerde<T>(TShape: Shape): Serde<SourceProbe<T>> {
  return defineSerde<SourceProbe<T>>({kind:'enum',tag:"state",variants:[
{name:"skipped",shape:{kind:'struct',denyUnknown:true,fields:{

}}},
{name:"available",shape:{kind:'struct',denyUnknown:true,fields:{
  "value": {shape: TShape}
}}},
{name:"deferred",shape:{kind:'struct',denyUnknown:true,fields:{

}}}
]});
}

export type BootstrapPhaseV1 =
  "legacyHeader"
  | "collections"
  | "termValidation"
  | "termLookup"
  | "termInsert"
  | "termReadback"
  | "termRevision"
  | "conceptNameCollision"
  | "conceptValidation"
  | "conceptNameAvailability"
  | "conceptInsert"
  | "preferredLink"
  | "conceptReadback"
  | "conceptRevision"
  | "semanticRender"
  | "representationLookup"
  | "representationInsert"
  | "embeddingSettings"
  | "spaceInsert"
  | "activeGeneration"
  | "nextGeneration"
  | "generationInsert"
  | "queueLookup"
  | "recordInsert"
  | "jobInsert"
  | "relationTypes"
  | "relatedFieldExistence"
  | "relations"
  | "memberships"
  | "assignments"
  | "importFlag"
  | "repairVersion"
  | "repairRecords"
  | "repairRole"
  | "repairTermDecode"
  | "repairFlag"
  | "cleanupExistence"
  | "cleanupLoad"
  | "cleanupDelete"
  | "stateRevision"
  | "stateConcepts"
  | "stateStatements"
  | "stateAnnotations"
  | "stateRules"
  | "finalLoad";

export const BootstrapPhaseV1Serde: Serde<BootstrapPhaseV1> = defineSerde<BootstrapPhaseV1>({kind:'enum',variants:[
{name:"legacyHeader",shape:{kind:'unit'},unit:true},
{name:"collections",shape:{kind:'unit'},unit:true},
{name:"termValidation",shape:{kind:'unit'},unit:true},
{name:"termLookup",shape:{kind:'unit'},unit:true},
{name:"termInsert",shape:{kind:'unit'},unit:true},
{name:"termReadback",shape:{kind:'unit'},unit:true},
{name:"termRevision",shape:{kind:'unit'},unit:true},
{name:"conceptNameCollision",shape:{kind:'unit'},unit:true},
{name:"conceptValidation",shape:{kind:'unit'},unit:true},
{name:"conceptNameAvailability",shape:{kind:'unit'},unit:true},
{name:"conceptInsert",shape:{kind:'unit'},unit:true},
{name:"preferredLink",shape:{kind:'unit'},unit:true},
{name:"conceptReadback",shape:{kind:'unit'},unit:true},
{name:"conceptRevision",shape:{kind:'unit'},unit:true},
{name:"semanticRender",shape:{kind:'unit'},unit:true},
{name:"representationLookup",shape:{kind:'unit'},unit:true},
{name:"representationInsert",shape:{kind:'unit'},unit:true},
{name:"embeddingSettings",shape:{kind:'unit'},unit:true},
{name:"spaceInsert",shape:{kind:'unit'},unit:true},
{name:"activeGeneration",shape:{kind:'unit'},unit:true},
{name:"nextGeneration",shape:{kind:'unit'},unit:true},
{name:"generationInsert",shape:{kind:'unit'},unit:true},
{name:"queueLookup",shape:{kind:'unit'},unit:true},
{name:"recordInsert",shape:{kind:'unit'},unit:true},
{name:"jobInsert",shape:{kind:'unit'},unit:true},
{name:"relationTypes",shape:{kind:'unit'},unit:true},
{name:"relatedFieldExistence",shape:{kind:'unit'},unit:true},
{name:"relations",shape:{kind:'unit'},unit:true},
{name:"memberships",shape:{kind:'unit'},unit:true},
{name:"assignments",shape:{kind:'unit'},unit:true},
{name:"importFlag",shape:{kind:'unit'},unit:true},
{name:"repairVersion",shape:{kind:'unit'},unit:true},
{name:"repairRecords",shape:{kind:'unit'},unit:true},
{name:"repairRole",shape:{kind:'unit'},unit:true},
{name:"repairTermDecode",shape:{kind:'unit'},unit:true},
{name:"repairFlag",shape:{kind:'unit'},unit:true},
{name:"cleanupExistence",shape:{kind:'unit'},unit:true},
{name:"cleanupLoad",shape:{kind:'unit'},unit:true},
{name:"cleanupDelete",shape:{kind:'unit'},unit:true},
{name:"stateRevision",shape:{kind:'unit'},unit:true},
{name:"stateConcepts",shape:{kind:'unit'},unit:true},
{name:"stateStatements",shape:{kind:'unit'},unit:true},
{name:"stateAnnotations",shape:{kind:'unit'},unit:true},
{name:"stateRules",shape:{kind:'unit'},unit:true},
{name:"finalLoad",shape:{kind:'unit'},unit:true}
]});

export interface BootstrapInputV1 {
  readonly "source": BootstrapSourceV1;
  readonly "probes": BootstrapProbePreparationV1;
  readonly "facts": BootstrapProbeFactsV1;
  readonly "identities": BootstrapIdentitiesV1;
}

export const BootstrapInputV1Serde: Serde<BootstrapInputV1> = defineSerde<BootstrapInputV1>({kind:'struct',denyUnknown:true,fields:{
  "source": {shape: {kind: 'ref', resolve: () => BootstrapSourceV1Serde.shape}},
  "probes": {shape: {kind: 'ref', resolve: () => BootstrapProbePreparationV1Serde.shape}},
  "facts": {shape: {kind: 'ref', resolve: () => BootstrapProbeFactsV1Serde.shape}},
  "identities": {shape: {kind: 'ref', resolve: () => BootstrapIdentitiesV1Serde.shape}}
}});

export * from "./nal-bootstrap/plans.js";
export * from "./nal-bootstrap/probes.js";
export * from "./nal-bootstrap/source.js";
