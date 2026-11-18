/** Migrated from packages/workbench-native-sdk/src/paper_confirmation/overview.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {type PaperOverviewPayload, PaperOverviewPayloadSerde} from "../candidate-contracts/payloads.js";

export interface QualifiedOverviewV1 {
  readonly "paperId": string;
  readonly "overview": PaperOverviewPayload;
  readonly "populatedFieldCount": bigint;
}

export const QualifiedOverviewV1Serde: Serde<QualifiedOverviewV1> = defineSerde<QualifiedOverviewV1>({kind:'struct',denyUnknown:true,fields:{
  "paperId": {shape: {kind: 'string'}},
  "overview": {shape: {kind: 'ref', resolve: () => PaperOverviewPayloadSerde.shape}},
  "populatedFieldCount": {shape: {kind: 'usize'}}
}});
