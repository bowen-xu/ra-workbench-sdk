/** Migrated from packages/workbench-native-sdk/src/generation/provider.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";

export interface ProviderInput {
  readonly "auditText": string;
  readonly "systemText": (string | null);
  readonly "messages": readonly (ProviderMessage)[];
}

export const ProviderInputSerde: Serde<ProviderInput> = defineSerde<ProviderInput>({kind:'struct',denyUnknown:true,fields:{
  "auditText": {shape: {kind: 'string'}},
  "systemText": {shape: {kind: 'option', item: {kind: 'string'}}},
  "messages": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ProviderMessageSerde.shape}}}
}});

export interface ProviderMessage {
  readonly "role": ProviderMessageRole;
  readonly "text": string;
  readonly "images": readonly (ProviderImage)[];
}

export const ProviderMessageSerde: Serde<ProviderMessage> = defineSerde<ProviderMessage>({kind:'struct',denyUnknown:true,fields:{
  "role": {shape: {kind: 'ref', resolve: () => ProviderMessageRoleSerde.shape}},
  "text": {shape: {kind: 'string'}},
  "images": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ProviderImageSerde.shape}}}
}});

export type ProviderMessageRole =
  "user"
  | "assistant";

export const ProviderMessageRoleSerde: Serde<ProviderMessageRole> = defineSerde<ProviderMessageRole>({kind:'enum',variants:[
{name:"user",shape:{kind:'unit'},unit:true},
{name:"assistant",shape:{kind:'unit'},unit:true}
]});

export interface ProviderImage {
  readonly "contextItemId": string;
  readonly "contextText": string;
  readonly "dataUrl": string;
}

export const ProviderImageSerde: Serde<ProviderImage> = defineSerde<ProviderImage>({kind:'struct',denyUnknown:true,fields:{
  "contextItemId": {shape: {kind: 'string'}},
  "contextText": {shape: {kind: 'string'}},
  "dataUrl": {shape: {kind: 'string'}}
}});

export interface StoredImageAsset {
  readonly "contextItemId": string;
  readonly "contentSha256": string;
  readonly "dataUrl": string;
}

export const StoredImageAssetSerde: Serde<StoredImageAsset> = defineSerde<StoredImageAsset>({kind:'struct',denyUnknown:true,fields:{
  "contextItemId": {shape: {kind: 'string'}},
  "contentSha256": {shape: {kind: 'string'}},
  "dataUrl": {shape: {kind: 'string'}}
}});


export function providerInputHasImages(value: ProviderInput): boolean {
  return value.messages.some(message => message.images.length !== 0);
}
