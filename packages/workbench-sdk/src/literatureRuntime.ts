import type {CollectionGateway} from "@research-assistant/data/collections";
import type {NalGateway, NalQueryGateway} from "@research-assistant/data/nal";
import type {
  DerivedResearchViewGateway, EvidenceGateway, EvidenceMatrixGateway, LiteratureGateway,
  ReferenceRecordGateway, ResearchExportGateway, ResearchKnowledgeGateway,
} from "@research-assistant/data/literature";

/** Existing methods needed by the production literature workspace's input and management flows.
 * App binds one discovered package identity; no invocation or HTTP handle is exposed. */
export interface RuntimeLiteraturePort {
  readonly literature: Pick<LiteratureGateway,
    "list" | "get" | "save" | "updateMetadataField" | "confirmMetadataFields" | "importBibtex" |
    "listDuplicates" | "listMergeOperations" | "decideDuplicate" | "mergeDuplicate" | "undoMerge" |
    "archive" | "restore" | "trash" | "trashMany" | "restoreTrash" | "listTrash" | "previewDoi" |
    "applyMetadataCandidate" | "applyMetadataCandidateFields" | "rejectMetadataCandidate" |
    "getImportJob" | "cancelImportJob" | "importPdfs" | "attachPdf" | "renameAttachment" |
    "removeAttachment" | "readAttachment" | "revealAttachments" | "saveReadingState" |
    "getReadingState" | "isAttachmentIndexed" | "indexAttachment">;
  readonly researchExport?: ResearchExportGateway;
  readonly evidence?: Pick<EvidenceGateway, "listClaims" | "listSources" | "listClaimEvidence"> & Partial<Pick<EvidenceGateway, "saveClaim" | "linkEvidence" | "createClaimWithEvidence">>;
  readonly evidenceMatrix?: EvidenceMatrixGateway;
  readonly derivedViews?: DerivedResearchViewGateway;
  readonly referenceRecords: Pick<ReferenceRecordGateway, "list" | "save">;
  readonly nal: NalGateway;
  /** Original concept management, human source capture and manual reading units. */
  readonly knowledge: Pick<ResearchKnowledgeGateway, "searchConcepts" | "saveConcept" | "listReadingUnits" | "saveReadingUnit">
    & Partial<Pick<ResearchKnowledgeGateway, "captureConceptUsage" | "saveDefinitionClaim" | "listDefinitionClaims" | "listRevisions" | "searchRelationNodes" | "saveRelationAssertion" | "listRelationAssertions" | "previewConceptMerge" | "mergeConcepts" | "splitConcepts" | "listConceptIdentityEvents" | "analyzeConceptEvolution" | "getConceptAlgorithmRun" | "analyzeSharedFoundations">>;
  /** Startup synchronizes the original query cache through its existing CAS. */
  readonly queries: NalQueryGateway;
}

/** Resolve the original App-selected domain port by identity at each call.
 * Without an explicit port, only browser mode uses the supplied fallback;
 * desktop and preview retain their existing missing-capability errors. */
/** Standalone SDK fallback. The Electron/Webhost runtime facade replaces this
 * module with the App-owned resolver; a package used by itself must still have
 * executable exports instead of declaration-only functions. */
export function resolveLiteratureRuntimeGateway(fallback: LiteratureGateway): LiteratureGateway {return fallback;}
export function resolveCollectionRuntimeGateway(fallback: CollectionGateway): CollectionGateway {return fallback;}
export function resolveNalRuntimeGateway(fallback: NalGateway): NalGateway {return fallback;}
export function resolveNalQueryRuntimeGateway(fallback: NalQueryGateway): NalQueryGateway {return fallback;}
export function resolveKnowledgeRuntimeGateway(fallback: ResearchKnowledgeGateway): ResearchKnowledgeGateway {return fallback;}
export function resolveEvidenceRuntimeGateway(fallback: EvidenceGateway): EvidenceGateway {return fallback;}
export function resolveEvidenceMatrixRuntimeGateway(fallback: EvidenceMatrixGateway): EvidenceMatrixGateway {return fallback;}
export function resolveDerivedViewRuntimeGateway(fallback: DerivedResearchViewGateway): DerivedResearchViewGateway {return fallback;}
export function resolveReferenceRecordRuntimeGateway(fallback: ReferenceRecordGateway): ReferenceRecordGateway {return fallback;}
/** Browser always retains its domain refusal port. Desktop and preview require
 * the explicitly selected export port, including the original preview transport. */
export function resolveResearchExportRuntimeGateway(browserFallback: ResearchExportGateway): ResearchExportGateway {return browserFallback;}
