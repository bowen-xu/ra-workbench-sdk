/** Migrated from packages/workbench-native-sdk/src/note_catalog_query.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "./json-wire.js";
import type {SerdeResult, Serde, Shape} from "./serde.js";
import {defineSerde} from "./serde.js";

export interface PageCatalogQuery {
  readonly "category": string;
  readonly "view": string;
  readonly "limit": (bigint | null);
  readonly "cursor": (string | null);
  readonly "search": (string | null);
  readonly "sort": (PageCatalogSort | null);
}

export const PageCatalogQuerySerde: Serde<PageCatalogQuery> = defineSerde<PageCatalogQuery>({kind:'struct',denyUnknown:true,fields:{
  "category": {shape: {kind: 'string'}},
  "view": {shape: {kind: 'string'}},
  "limit": {shape: {kind: 'option', item: {kind: 'usize'}}},
  "cursor": {shape: {kind: 'option', item: {kind: 'string'}}},
  "search": {shape: {kind: 'option', item: {kind: 'string'}}},
  "sort": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => PageCatalogSortSerde.shape}}}
}});

export interface PageCatalogSort {
  readonly "field": string;
  readonly "direction": string;
}

export const PageCatalogSortSerde: Serde<PageCatalogSort> = defineSerde<PageCatalogSort>({kind:'struct',denyUnknown:true,fields:{
  "field": {shape: {kind: 'string'}},
  "direction": {shape: {kind: 'string'}}
}});
