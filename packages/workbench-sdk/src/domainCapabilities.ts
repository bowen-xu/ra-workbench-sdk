import type {WritingNoteCatalogGateway} from "@research-assistant/data/notes";
import type {LiteratureDraft, LiteratureItem, LiteratureMetadataPatch} from "@research-assistant/core/literature";

/** Optional provider lookup neither initializes an owner nor grants authority. */
export declare function getOptionalWritingNoteCatalog(): WritingNoteCatalogGateway | undefined;

/** Capability contract `literature.citations` v1, implemented by its provider
 * and consumed by other plugins. It is not the provider's own gateway. */
export interface LiteratureInteroperability {
  list(query?: string): Promise<readonly LiteratureItem[]>;
  get(id: string): Promise<LiteratureItem>;
  save(draft: LiteratureDraft): Promise<LiteratureItem>;
  updateMetadataField(itemId: string, patch: LiteratureMetadataPatch): Promise<LiteratureItem>;
}
export declare function getOptionalLiteratureGateway(): LiteratureInteroperability | undefined;
