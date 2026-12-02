import {expect,it,vi} from "vitest";
import {notePageId,type NoteIndexItem,type NoteIndexQuery} from "@research-assistant/core/notes";
import {NOTE_CATALOG_COLLATION_VERSION,type NoteCatalogRuntime} from "./catalogRuntime";
import {catalogMergeOrder} from "./catalogMergeOrder";

// Byte keys stand in for the shared collation; Wasm parity has separate acceptance tests.
const runtime: NoteCatalogRuntime = {
  collationVersion: NOTE_CATALOG_COLLATION_VERSION,normalizationVersion: "test",
  sortKey: text => new TextEncoder().encode(text),reverseKey: key => key,fold: text => text.toLowerCase(),terms: text => text.split(/\s+/u),displayTitle: (_body,_quote,fallback) => fallback,
};
const item = (id: string, changes: Partial<NoteIndexItem> = {}): NoteIndexItem => ({id: `page:${id}`,title: `Note ${id}`,snippet: "",category: "independent",
  updatedAt: "2026-10-24T00:00:00Z",status: "active",isFavorite: false,target: {kind: "page",pageId: notePageId(id)},...changes});
const query: NoteIndexQuery = {category: "all",view: "recent",search: "",limit: 20};

it("orders favorites by their saved position and recency by the parsed time without loading collation",async () => {
  const load = vi.fn(async () => runtime), favorite = await catalogMergeOrder({...query,view: "favorites"},load);
  const first = item("a",{isFavorite: true,favoritePosition: 1}), second = item("b",{isFavorite: true,favoritePosition: 2}), unlisted = item("c");
  expect(await favorite(first,second)).toBeLessThan(0); expect(await favorite(second,unlisted)).toBeLessThan(0); expect(await favorite(unlisted,first)).toBeGreaterThan(0);
  const recent = await catalogMergeOrder(query,load), older = item("a"), newer = item("b",{updatedAt: "2026-10-25T00:00:00Z"});
  expect(await recent(newer,older)).toBeLessThan(0); expect(await recent(older,newer)).toBeGreaterThan(0);
  expect(load).not.toHaveBeenCalled();
});

it("loads the shared collation once per query and caches one key per item",async () => {
  const load = vi.fn(async () => runtime), keys = vi.spyOn(runtime,"sortKey");
  const compare = await catalogMergeOrder({...query,sort: {field: "title",direction: "ascending"}},load), a = item("z",{title: "A"}), b = item("a",{title: "B"});
  expect(await compare(a,b)).toBeLessThan(0); expect(await compare(b,a)).toBeGreaterThan(0); expect(await compare(a,b)).toBeLessThan(0);
  expect(load).toHaveBeenCalledTimes(1); expect(keys).toHaveBeenCalledTimes(2);
});

it("inverts only the field for a descending order and breaks ties by immutable identity",async () => {
  const compare = await catalogMergeOrder({...query,sort: {field: "title",direction: "descending"}},async () => runtime);
  expect(await compare(item("z",{title: "B"}),item("a",{title: "A"}))).toBeLessThan(0);
  expect(await compare(item("z",{title: "Same"}),item("a",{title: "Same"}))).toBeGreaterThan(0);
  expect(await compare(item("a",{title: "Same"}),item("z",{title: "Same"}))).toBeLessThan(0);
});

it("compares category and source labels through the same collation and prefers its asynchronous key",async () => {
  const plain = vi.fn((text: string) => new TextEncoder().encode(text)), keys = vi.fn(async (text: string) => new TextEncoder().encode(text));
  const asynchronous: NoteCatalogRuntime = {...runtime,sortKey: plain,sortKeyAsync: keys}, load = async () => asynchronous;
  const byCategory = await catalogMergeOrder({...query,sort: {field: "category",direction: "ascending"}},load);
  expect(await byCategory(item("z",{category: "independent"}),item("a",{category: "dependent"}))).toBeLessThan(0);
  const bySource = await catalogMergeOrder({...query,sort: {field: "source",direction: "ascending"}},load);
  const owned = item("z",{category: "dependent",owner: {kind: "highlight",id: "block-1",label: "Zeta"}});
  expect(await bySource(owned,item("a",{sourceLabel: "Alpha"}))).toBeGreaterThan(0);
  expect(plain).not.toHaveBeenCalled(); expect(keys.mock.calls.map(([label]) => label)).toEqual(["独立笔记","附属笔记","Zeta","Alpha"]);
});

it("rejects an unusable timestamp and a collation runtime from another version",async () => {
  const compare = await catalogMergeOrder(query,async () => runtime);
  await expect(compare(item("b",{updatedAt: "yesterday"}),item("a"))).rejects.toThrow("note_catalog_timestamp_invalid");
  const collated = {...query,sort: {field: "source",direction: "ascending"} as const};
  await expect(catalogMergeOrder(collated,async () => ({...runtime,collationVersion: "obsolete"}))).rejects.toThrow("note_catalog_collation_mismatch");
});
