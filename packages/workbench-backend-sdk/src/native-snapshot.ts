/** Migrated from packages/workbench-native-sdk/src/native_snapshot.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export interface SnapshotRef {
  readonly "relativeHandle": string;
  readonly "byteSize": bigint;
  readonly "sha256": string;
  readonly "packageKey": string;
  readonly "instanceId": string;
  readonly "requestId": string;
}

export const SnapshotRefSerde: Serde<SnapshotRef> = defineSerde<SnapshotRef>({kind:'struct',denyUnknown:true,fields:{
  "relativeHandle": {shape: {kind: 'string'}},
  "byteSize": {shape: {kind: 'u64'}},
  "sha256": {shape: {kind: 'string'}},
  "packageKey": {shape: {kind: 'string'}},
  "instanceId": {shape: {kind: 'string'}},
  "requestId": {shape: {kind: 'string'}}
}});


export function snapshotMatches(value: SnapshotRef, handle: string, packageKey: string, instance: string, request: string): boolean {
  return value.relativeHandle === handle && value.byteSize !== 0n && value.sha256.length === 64
    && /^[0-9a-f]+$/u.test(value.sha256) && value.packageKey === packageKey
    && value.instanceId === instance && value.requestId === request;
}
