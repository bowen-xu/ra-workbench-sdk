/** Migrated from packages/workbench-native-sdk/src/writing_project/operations.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */
import type {JsonValue} from "../json-wire.js";
import type {SerdeResult, Serde, Shape} from "../serde.js";
import {defineSerde} from "../serde.js";
import {ImportInput, ImportInputSerde} from "../writing-note-asset.js";
import {AdoptionInput, AdoptionInputSerde} from "../writing-bibliography/adoption.js";
import {PublicationInput, PublicationInputSerde} from "../writing-bibliography.js";
import {EntryInput, EntryInputSerde} from "../writing-bibliography.js";
import {DataRows, DataRowsSerde} from "../data.js";
import {CitationMetadataKind, CitationMetadataKindSerde} from "../writing-project.js";
import {ContextInput, ContextInputSerde} from "../writing-context.js";
import {CheckpointInput, CheckpointInputSerde} from "../writing-checkpoint.js";
import {QueryInput, QueryInputSerde} from "../writing-catalog-query.js";
import {CatalogInput, CatalogInputSerde} from "../writing-catalog.js";
import {DirectoryInput, DirectoryInputSerde} from "../writing-directory.js";
import {FileChangeRequest, FileChangeRequestSerde} from "../writing-file.js";
import {ManuscriptDraft, ManuscriptDraftSerde} from "../writing-project.js";
import {UpdateManuscriptRequest, UpdateManuscriptRequestSerde} from "../writing-project.js";
import {WritingSessionDraft, WritingSessionDraftSerde} from "../writing-project.js";
import {RecoveryDraftInput, RecoveryDraftInputSerde} from "../writing-project.js";
import {SaveFileRequest, SaveFileRequestSerde} from "../writing-project.js";
import {FileSavePreparation, FileSavePreparationSerde} from "../writing-file.js";
import {NoteDocumentAnalysis, NoteDocumentAnalysisSerde} from "../note-document.js";
import {AgentFilePolicy, AgentFilePolicySerde} from "../writing-file.js";
import {AdoptionDecision, AdoptionDecisionSerde} from "../writing-bibliography/adoption.js";
import {PublicationDecision, PublicationDecisionSerde} from "../writing-bibliography.js";
import {EntryDecision, EntryDecisionSerde} from "../writing-bibliography.js";
import {HostResourceFile, HostResourceFileSerde} from "../writing-project.js";
import {CitationBinding, CitationBindingSerde} from "../writing-project.js";
import {BibliographyStatus, BibliographyStatusSerde} from "../writing-project.js";
import {ContextDecision, ContextDecisionSerde} from "../writing-context.js";
import {CheckpointDecision, CheckpointDecisionSerde} from "../writing-checkpoint.js";
import {QueryDecision, QueryDecisionSerde} from "../writing-catalog-query.js";
import {CatalogDecision, CatalogDecisionSerde} from "../writing-catalog.js";
import {DirectoryDecision, DirectoryDecisionSerde} from "../writing-directory.js";
import {FileChangePlan, FileChangePlanSerde} from "../writing-file.js";
import {FileSavePlan, FileSavePlanSerde} from "../writing-file.js";
import {Manuscript, ManuscriptSerde} from "../writing-project.js";
import {ManuscriptFile, ManuscriptFileSerde} from "../writing-project.js";
import {WritingSession, WritingSessionSerde} from "../writing-project.js";
import {RecoveryDraft, RecoveryDraftSerde} from "../writing-project.js";

export type Rejection =
  "projectNotFound"
  | "manuscriptNotFound"
  | "manuscriptMustBeArchived"
  | "invalidManuscript"
  | "invalidManuscriptId"
  | "invalidPath"
  | "invalidCheckpoint"
  | "checkpointConflict"
  | "fileTooLarge"
  | "compileAlreadyRunning"
  | {readonly "managedBibliography": string}
  | "fileNotFound";

export const RejectionSerde = defineSerde<Rejection>({kind:'enum',variants:[
{name:"projectNotFound",shape:{kind:'unit'},unit:true},
{name:"manuscriptNotFound",shape:{kind:'unit'},unit:true},
{name:"manuscriptMustBeArchived",shape:{kind:'unit'},unit:true},
{name:"invalidManuscript",shape:{kind:'unit'},unit:true},
{name:"invalidManuscriptId",shape:{kind:'unit'},unit:true},
{name:"invalidPath",shape:{kind:'unit'},unit:true},
{name:"invalidCheckpoint",shape:{kind:'unit'},unit:true},
{name:"checkpointConflict",shape:{kind:'unit'},unit:true},
{name:"fileTooLarge",shape:{kind:'unit'},unit:true},
{name:"compileAlreadyRunning",shape:{kind:'unit'},unit:true},
{name:"managedBibliography",shape:{kind: 'string'}},
{name:"fileNotFound",shape:{kind:'unit'},unit:true}
]});

export type ProjectScope =
  {readonly "kind": "existing"; readonly "projectId": string}
  | {readonly "kind": "standalone"; readonly "projectId": string};

export const ProjectScopeSerde = defineSerde<ProjectScope>({kind:'enum',tag:"kind",variants:[
{name:"existing",shape:{kind:'struct',denyUnknown:true,fields:{
  "projectId": {shape: {kind: 'string'}}
}}},
{name:"standalone",shape:{kind:'struct',denyUnknown:true,fields:{
  "projectId": {shape: {kind: 'string'}}
}}}
]});

export interface Metadata {
  readonly "title": string;
  readonly "rootPath": string;
}

export const MetadataSerde = defineSerde<Metadata>({kind:'struct',denyUnknown:true,fields:{
  "title": {shape: {kind: 'string'}},
  "rootPath": {shape: {kind: 'string'}}
}});

export type MetadataDecision =
  {readonly "kind": "ready"; readonly "metadata": Metadata}
  | {readonly "kind": "rejected"; readonly "reason": Rejection};

export const MetadataDecisionSerde = defineSerde<MetadataDecision>({kind:'enum',tag:"kind",variants:[
{name:"ready",shape:{kind:'struct',denyUnknown:true,fields:{
  "metadata": {shape: {kind: 'ref', resolve: () => MetadataSerde.shape}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});

export interface InitialTemplate {
  readonly "kind": string;
  readonly "content": string;
}

export const InitialTemplateSerde = defineSerde<InitialTemplate>({kind:'struct',denyUnknown:true,fields:{
  "kind": {shape: {kind: 'string'}},
  "content": {shape: {kind: 'string'}}
}});

export interface RecoveryRetention {
  readonly "perManuscript": bigint;
  readonly "total": bigint;
}

export const RecoveryRetentionSerde = defineSerde<RecoveryRetention>({kind:'struct',denyUnknown:true,fields:{
  "perManuscript": {shape: {kind: 'u64'}},
  "total": {shape: {kind: 'u64'}}
}});

export interface CitationKeyWrite {
  readonly "path": string;
  readonly "previous": string;
  readonly "content": string;
}

export const CitationKeyWriteSerde = defineSerde<CitationKeyWrite>({kind:'struct',denyUnknown:false,fields:{
  "path": {shape: {kind: 'string'}},
  "previous": {shape: {kind: 'string'}},
  "content": {shape: {kind: 'string'}}
}});

export interface CitationKeyRecovery {
  readonly "writes": readonly (CitationKeyWrite)[];
  readonly "fileKind": string;
}

export const CitationKeyRecoverySerde = defineSerde<CitationKeyRecovery>({kind:'struct',denyUnknown:true,fields:{
  "writes": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CitationKeyWriteSerde.shape}}},
  "fileKind": {shape: {kind: 'string'}}
}});

export interface CreationPlan {
  readonly "manuscriptId": string;
  readonly "scope": ProjectScope;
  readonly "metadata": MetadataDecision;
  readonly "initialTemplate": (InitialTemplate | null);
}

export const CreationPlanSerde = defineSerde<CreationPlan>({kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "scope": {shape: {kind: 'ref', resolve: () => ProjectScopeSerde.shape}},
  "metadata": {shape: {kind: 'ref', resolve: () => MetadataDecisionSerde.shape}},
  "initialTemplate": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => InitialTemplateSerde.shape}}, required: true}
}});

export type Operation =
  "prepareAgentFileChanges"
  | "listProjects"
  | "getProject"
  | "prepareStatus"
  | "finishStatus"
  | "checkRootKind"
  | "prepareCreation"
  | "verifyCreation"
  | "prepareUpdate"
  | "prepareDeletion"
  | "verifyDeletion"
  | "listFiles"
  | "getSession"
  | "prepareSession"
  | "listRecoveryDrafts"
  | "prepareRecoveryDraft"
  | "projectRecoveryDraft"
  | "prepareRecoveryClear"
  | "prepareFileRecovery"
  | "prepareFileSave"
  | "finishFileSave"
  | "prepareFileChange"
  | "planFileChange"
  | "directory"
  | "catalogPreparation"
  | "catalogQuery"
  | "checkpoint"
  | "context"
  | "citationMetadata"
  | "hostFiles"
  | "bibliographyEntries"
  | "bibliographyPublication"
  | "bibliographyAdoption"
  | "bibliographyRekey"
  | "bibliographyMutation"
  | "compile"
  | "transfer"
  | "noteAsset";

export const OperationSerde = defineSerde<Operation>({kind:'enum',variants:[
{name:"prepareAgentFileChanges",shape:{kind:'unit'},unit:true},
{name:"listProjects",shape:{kind:'unit'},unit:true},
{name:"getProject",shape:{kind:'unit'},unit:true},
{name:"prepareStatus",shape:{kind:'unit'},unit:true},
{name:"finishStatus",shape:{kind:'unit'},unit:true},
{name:"checkRootKind",shape:{kind:'unit'},unit:true},
{name:"prepareCreation",shape:{kind:'unit'},unit:true},
{name:"verifyCreation",shape:{kind:'unit'},unit:true},
{name:"prepareUpdate",shape:{kind:'unit'},unit:true},
{name:"prepareDeletion",shape:{kind:'unit'},unit:true},
{name:"verifyDeletion",shape:{kind:'unit'},unit:true},
{name:"listFiles",shape:{kind:'unit'},unit:true},
{name:"getSession",shape:{kind:'unit'},unit:true},
{name:"prepareSession",shape:{kind:'unit'},unit:true},
{name:"listRecoveryDrafts",shape:{kind:'unit'},unit:true},
{name:"prepareRecoveryDraft",shape:{kind:'unit'},unit:true},
{name:"projectRecoveryDraft",shape:{kind:'unit'},unit:true},
{name:"prepareRecoveryClear",shape:{kind:'unit'},unit:true},
{name:"prepareFileRecovery",shape:{kind:'unit'},unit:true},
{name:"prepareFileSave",shape:{kind:'unit'},unit:true},
{name:"finishFileSave",shape:{kind:'unit'},unit:true},
{name:"prepareFileChange",shape:{kind:'unit'},unit:true},
{name:"planFileChange",shape:{kind:'unit'},unit:true},
{name:"directory",shape:{kind:'unit'},unit:true},
{name:"catalogPreparation",shape:{kind:'unit'},unit:true},
{name:"catalogQuery",shape:{kind:'unit'},unit:true},
{name:"checkpoint",shape:{kind:'unit'},unit:true},
{name:"context",shape:{kind:'unit'},unit:true},
{name:"citationMetadata",shape:{kind:'unit'},unit:true},
{name:"hostFiles",shape:{kind:'unit'},unit:true},
{name:"bibliographyEntries",shape:{kind:'unit'},unit:true},
{name:"bibliographyPublication",shape:{kind:'unit'},unit:true},
{name:"bibliographyAdoption",shape:{kind:'unit'},unit:true},
{name:"bibliographyRekey",shape:{kind:'unit'},unit:true},
{name:"bibliographyMutation",shape:{kind:'unit'},unit:true},
{name:"compile",shape:{kind:'unit'},unit:true},
{name:"transfer",shape:{kind:'unit'},unit:true},
{name:"noteAsset",shape:{kind:'unit'},unit:true}
]});

export type Input =
  {readonly "kind": "noteAsset"; readonly "input": ImportInput}
  | {readonly "kind": "transfer"; readonly "input": Input}
  | {readonly "kind": "prepareAgentFileChanges"; readonly "relativePaths": readonly (string)[]}
  | {readonly "kind": "compile"; readonly "input": Input}
  | {readonly "kind": "bibliographyMutation"; readonly "input": Input}
  | {readonly "kind": "bibliographyRekey"; readonly "input": Input}
  | {readonly "kind": "bibliographyAdoption"; readonly "input": AdoptionInput}
  | {readonly "kind": "bibliographyPublication"; readonly "input": PublicationInput}
  | {readonly "kind": "bibliographyEntries"; readonly "input": EntryInput}
  | {readonly "kind": "hostFiles"; readonly "manuscriptId": string; readonly "rows": DataRows}
  | {readonly "kind": "citationMetadata"; readonly "metadataKind": CitationMetadataKind; readonly "manuscriptId": string; readonly "manuscript": DataRows; readonly "data": (DataRows | null)}
  | {readonly "kind": "context"; readonly "input": ContextInput}
  | {readonly "kind": "checkpoint"; readonly "input": CheckpointInput}
  | {readonly "kind": "catalogQuery"; readonly "input": QueryInput}
  | {readonly "kind": "catalogPreparation"; readonly "input": CatalogInput}
  | {readonly "kind": "directory"; readonly "input": DirectoryInput}
  | {readonly "kind": "prepareFileChange"; readonly "request": FileChangeRequest}
  | {readonly "kind": "planFileChange"; readonly "request": FileChangeRequest; readonly "manuscript": DataRows}
  | {readonly "kind": "listProjects"; readonly "rows": DataRows}
  | {readonly "kind": "getProject"; readonly "manuscriptId": string; readonly "rows": DataRows}
  | {readonly "kind": "prepareStatus"; readonly "manuscriptId": string}
  | {readonly "kind": "finishStatus"; readonly "manuscriptId": string; readonly "affectedRows": bigint; readonly "manuscript": (DataRows | null)}
  | {readonly "kind": "checkRootKind"; readonly "relativePath": string}
  | {readonly "kind": "prepareCreation"; readonly "manuscriptId": string; readonly "draft": ManuscriptDraft}
  | {readonly "kind": "verifyCreation"; readonly "plan": CreationPlan; readonly "projectExists": DataRows}
  | {readonly "kind": "prepareUpdate"; readonly "request": UpdateManuscriptRequest; readonly "manuscript": DataRows}
  | {readonly "kind": "prepareDeletion"; readonly "manuscriptId": string; readonly "manuscript": DataRows}
  | {readonly "kind": "verifyDeletion"; readonly "manuscriptId": string; readonly "activeCompile": DataRows}
  | {readonly "kind": "listFiles"; readonly "manuscriptId": string; readonly "manuscript": DataRows; readonly "files": (DataRows | null)}
  | {readonly "kind": "getSession"; readonly "manuscriptId": string; readonly "manuscript": DataRows; readonly "session": (DataRows | null)}
  | {readonly "kind": "prepareSession"; readonly "draft": WritingSessionDraft}
  | {readonly "kind": "listRecoveryDrafts"; readonly "manuscriptId": string; readonly "manuscript": DataRows; readonly "drafts": (DataRows | null)}
  | {readonly "kind": "prepareRecoveryDraft"; readonly "draft": RecoveryDraftInput; readonly "manuscript": DataRows}
  | {readonly "kind": "projectRecoveryDraft"; readonly "manuscriptId": string; readonly "relativePath": string; readonly "rows": DataRows}
  | {readonly "kind": "prepareRecoveryClear"; readonly "manuscriptId": string; readonly "relativePath": string}
  | {readonly "kind": "prepareFileRecovery"; readonly "manuscriptId": string; readonly "pending": DataRows}
  | {readonly "kind": "prepareFileSave"; readonly "request": SaveFileRequest; readonly "noteTitle": string}
  | {readonly "kind": "finishFileSave"; readonly "preparation": FileSavePreparation; readonly "manuscript": DataRows; readonly "noteAnalysis": (NoteDocumentAnalysis | null)};

export const InputSerde = defineSerde<Input>({kind:'enum',tag:"kind",variants:[
{name:"noteAsset",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ImportInputSerde.shape}}
}}},
{name:"transfer",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => InputSerde.shape}}
}}},
{name:"prepareAgentFileChanges",shape:{kind:'struct',denyUnknown:true,fields:{
  "relativePaths": {shape: {kind: 'array', item: {kind: 'string'}}}
}}},
{name:"compile",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => InputSerde.shape}}
}}},
{name:"bibliographyMutation",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => InputSerde.shape}}
}}},
{name:"bibliographyRekey",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => InputSerde.shape}}
}}},
{name:"bibliographyAdoption",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => AdoptionInputSerde.shape}}
}}},
{name:"bibliographyPublication",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => PublicationInputSerde.shape}}
}}},
{name:"bibliographyEntries",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => EntryInputSerde.shape}}
}}},
{name:"hostFiles",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"citationMetadata",shape:{kind:'struct',denyUnknown:true,fields:{
  "metadataKind": {shape: {kind: 'ref', resolve: () => CitationMetadataKindSerde.shape}},
  "manuscriptId": {shape: {kind: 'string'}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true},
  "data": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true}
}}},
{name:"context",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => ContextInputSerde.shape}}
}}},
{name:"checkpoint",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => CheckpointInputSerde.shape}}
}}},
{name:"catalogQuery",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => QueryInputSerde.shape}}
}}},
{name:"catalogPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => CatalogInputSerde.shape}}
}}},
{name:"directory",shape:{kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => DirectoryInputSerde.shape}}
}}},
{name:"prepareFileChange",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => FileChangeRequestSerde.shape}}
}}},
{name:"planFileChange",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => FileChangeRequestSerde.shape}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true}
}}},
{name:"listProjects",shape:{kind:'struct',denyUnknown:true,fields:{
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"getProject",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"prepareStatus",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}}
}}},
{name:"finishStatus",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "affectedRows": {shape: {kind: 'u64'}},
  "manuscript": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true}
}}},
{name:"checkRootKind",shape:{kind:'struct',denyUnknown:true,fields:{
  "relativePath": {shape: {kind: 'string'}}
}}},
{name:"prepareCreation",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "draft": {shape: {kind: 'ref', resolve: () => ManuscriptDraftSerde.shape}}
}}},
{name:"verifyCreation",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => CreationPlanSerde.shape}},
  "projectExists": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"prepareUpdate",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => UpdateManuscriptRequestSerde.shape}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true}
}}},
{name:"prepareDeletion",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true}
}}},
{name:"verifyDeletion",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "activeCompile": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"listFiles",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true},
  "files": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true}
}}},
{name:"getSession",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true},
  "session": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true}
}}},
{name:"prepareSession",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => WritingSessionDraftSerde.shape}}
}}},
{name:"listRecoveryDrafts",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true},
  "drafts": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => DataRowsSerde.shape}}, required: true}
}}},
{name:"prepareRecoveryDraft",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => RecoveryDraftInputSerde.shape}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true}
}}},
{name:"projectRecoveryDraft",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "relativePath": {shape: {kind: 'string'}},
  "rows": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"prepareRecoveryClear",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "relativePath": {shape: {kind: 'string'}}
}}},
{name:"prepareFileRecovery",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "pending": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}}
}}},
{name:"prepareFileSave",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => SaveFileRequestSerde.shape}},
  "noteTitle": {shape: {kind: 'string'}}
}}},
{name:"finishFileSave",shape:{kind:'struct',denyUnknown:true,fields:{
  "preparation": {shape: {kind: 'ref', resolve: () => FileSavePreparationSerde.shape}},
  "manuscript": {shape: {kind: 'ref', resolve: () => DataRowsSerde.shape}, required: true},
  "noteAnalysis": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => NoteDocumentAnalysisSerde.shape}}, required: true}
}}}
]});

export type Decision =
  {readonly "kind": "noteAsset"; readonly "decision": Decision}
  | {readonly "kind": "transfer"; readonly "decision": Decision}
  | {readonly "kind": "agentFileChangesPrepared"; readonly "policies": readonly (AgentFilePolicy)[]}
  | {readonly "kind": "compile"; readonly "decision": Decision}
  | {readonly "kind": "bibliographyMutation"; readonly "decision": Decision}
  | {readonly "kind": "bibliographyRekey"; readonly "decision": Decision}
  | {readonly "kind": "bibliographyAdoption"; readonly "decision": AdoptionDecision}
  | {readonly "kind": "bibliographyPublication"; readonly "decision": PublicationDecision}
  | {readonly "kind": "bibliographyEntries"; readonly "decision": EntryDecision}
  | {readonly "kind": "hostFiles"; readonly "items": readonly (HostResourceFile)[]}
  | {readonly "kind": "citationBindings"; readonly "items": readonly (CitationBinding)[]}
  | {readonly "kind": "bibliographyStatus"; readonly "status": BibliographyStatus}
  | {readonly "kind": "context"; readonly "decision": ContextDecision}
  | {readonly "kind": "checkpoint"; readonly "decision": CheckpointDecision}
  | {readonly "kind": "catalogQuery"; readonly "decision": QueryDecision}
  | {readonly "kind": "catalogPreparation"; readonly "decision": CatalogDecision}
  | {readonly "kind": "directory"; readonly "decision": DirectoryDecision}
  | {readonly "kind": "fileChangePrepared"; readonly "request": FileChangeRequest}
  | {readonly "kind": "fileChange"; readonly "plan": FileChangePlan}
  | {readonly "kind": "fileSavePrepared"; readonly "preparation": FileSavePreparation}
  | {readonly "kind": "fileSave"; readonly "plan": FileSavePlan}
  | {readonly "kind": "fileRecovery"; readonly "manuscriptId": string; readonly "recovery": (CitationKeyRecovery | null)}
  | {readonly "kind": "statusPrepared"; readonly "manuscriptId": string}
  | {readonly "kind": "rootKindAccepted"; readonly "relativePath": string}
  | {readonly "kind": "projects"; readonly "items": readonly (Manuscript)[]}
  | {readonly "kind": "project"; readonly "manuscript": Manuscript}
  | {readonly "kind": "creation"; readonly "plan": CreationPlan}
  | {readonly "kind": "metadata"; readonly "manuscriptId": string; readonly "decision": MetadataDecision}
  | {readonly "kind": "deletion"; readonly "manuscriptId": string}
  | {readonly "kind": "deletionNeedsCompileCheck"; readonly "manuscriptId": string}
  | {readonly "kind": "files"; readonly "files": readonly (ManuscriptFile)[]}
  | {readonly "kind": "session"; readonly "session": (WritingSession | null)}
  | {readonly "kind": "sessionPrepared"; readonly "draft": WritingSessionDraft}
  | {readonly "kind": "recoveryDrafts"; readonly "drafts": readonly (RecoveryDraft)[]}
  | {readonly "kind": "recoveryDraftPrepared"; readonly "draft": RecoveryDraftInput; readonly "retention": RecoveryRetention}
  | {readonly "kind": "recoveryDraft"; readonly "draft": RecoveryDraft}
  | {readonly "kind": "recoveryClearPrepared"; readonly "manuscriptId": string; readonly "relativePath": string}
  | {readonly "kind": "rejected"; readonly "reason": Rejection};

export const DecisionSerde = defineSerde<Decision>({kind:'enum',tag:"kind",variants:[
{name:"noteAsset",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => DecisionSerde.shape}}
}}},
{name:"transfer",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => DecisionSerde.shape}}
}}},
{name:"agentFileChangesPrepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "policies": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => AgentFilePolicySerde.shape}}}
}}},
{name:"compile",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => DecisionSerde.shape}}
}}},
{name:"bibliographyMutation",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => DecisionSerde.shape}}
}}},
{name:"bibliographyRekey",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => DecisionSerde.shape}}
}}},
{name:"bibliographyAdoption",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => AdoptionDecisionSerde.shape}}
}}},
{name:"bibliographyPublication",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => PublicationDecisionSerde.shape}}
}}},
{name:"bibliographyEntries",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => EntryDecisionSerde.shape}}
}}},
{name:"hostFiles",shape:{kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => HostResourceFileSerde.shape}}}
}}},
{name:"citationBindings",shape:{kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => CitationBindingSerde.shape}}}
}}},
{name:"bibliographyStatus",shape:{kind:'struct',denyUnknown:true,fields:{
  "status": {shape: {kind: 'ref', resolve: () => BibliographyStatusSerde.shape}}
}}},
{name:"context",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => ContextDecisionSerde.shape}}
}}},
{name:"checkpoint",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => CheckpointDecisionSerde.shape}}
}}},
{name:"catalogQuery",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => QueryDecisionSerde.shape}}
}}},
{name:"catalogPreparation",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => CatalogDecisionSerde.shape}}
}}},
{name:"directory",shape:{kind:'struct',denyUnknown:true,fields:{
  "decision": {shape: {kind: 'ref', resolve: () => DirectoryDecisionSerde.shape}}
}}},
{name:"fileChangePrepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "request": {shape: {kind: 'ref', resolve: () => FileChangeRequestSerde.shape}}
}}},
{name:"fileChange",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => FileChangePlanSerde.shape}}
}}},
{name:"fileSavePrepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "preparation": {shape: {kind: 'ref', resolve: () => FileSavePreparationSerde.shape}}
}}},
{name:"fileSave",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => FileSavePlanSerde.shape}}
}}},
{name:"fileRecovery",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "recovery": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => CitationKeyRecoverySerde.shape}}, required: true}
}}},
{name:"statusPrepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}}
}}},
{name:"rootKindAccepted",shape:{kind:'struct',denyUnknown:true,fields:{
  "relativePath": {shape: {kind: 'string'}}
}}},
{name:"projects",shape:{kind:'struct',denyUnknown:true,fields:{
  "items": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ManuscriptSerde.shape}}}
}}},
{name:"project",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscript": {shape: {kind: 'ref', resolve: () => ManuscriptSerde.shape}}
}}},
{name:"creation",shape:{kind:'struct',denyUnknown:true,fields:{
  "plan": {shape: {kind: 'ref', resolve: () => CreationPlanSerde.shape}}
}}},
{name:"metadata",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "decision": {shape: {kind: 'ref', resolve: () => MetadataDecisionSerde.shape}}
}}},
{name:"deletion",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}}
}}},
{name:"deletionNeedsCompileCheck",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}}
}}},
{name:"files",shape:{kind:'struct',denyUnknown:true,fields:{
  "files": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => ManuscriptFileSerde.shape}}}
}}},
{name:"session",shape:{kind:'struct',denyUnknown:true,fields:{
  "session": {shape: {kind: 'option', item: {kind: 'ref', resolve: () => WritingSessionSerde.shape}}, required: true}
}}},
{name:"sessionPrepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => WritingSessionDraftSerde.shape}}
}}},
{name:"recoveryDrafts",shape:{kind:'struct',denyUnknown:true,fields:{
  "drafts": {shape: {kind: 'array', item: {kind: 'ref', resolve: () => RecoveryDraftSerde.shape}}}
}}},
{name:"recoveryDraftPrepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => RecoveryDraftInputSerde.shape}},
  "retention": {shape: {kind: 'ref', resolve: () => RecoveryRetentionSerde.shape}}
}}},
{name:"recoveryDraft",shape:{kind:'struct',denyUnknown:true,fields:{
  "draft": {shape: {kind: 'ref', resolve: () => RecoveryDraftSerde.shape}}
}}},
{name:"recoveryClearPrepared",shape:{kind:'struct',denyUnknown:true,fields:{
  "manuscriptId": {shape: {kind: 'string'}},
  "relativePath": {shape: {kind: 'string'}}
}}},
{name:"rejected",shape:{kind:'struct',denyUnknown:true,fields:{
  "reason": {shape: {kind: 'ref', resolve: () => RejectionSerde.shape}}
}}}
]});

export interface Output {
  readonly "input": Input;
  readonly "decision": Decision;
}

export const OutputSerde = defineSerde<Output>({kind:'struct',denyUnknown:true,fields:{
  "input": {shape: {kind: 'ref', resolve: () => InputSerde.shape}},
  "decision": {shape: {kind: 'ref', resolve: () => DecisionSerde.shape}}
}});


export function rejectionCode(value: Rejection): string {
  const kind = typeof value === 'string' ? value : Object.keys(value)[0];
  if (kind === 'projectNotFound' || kind === 'manuscriptNotFound' || kind === 'fileNotFound') return 'not_found';
  if (kind === 'managedBibliography') return 'managed_bibliography';
  if (kind === 'compileAlreadyRunning') return 'compile_already_running';
  if (kind === 'checkpointConflict') return 'checkpoint_conflict';
  if (kind === 'fileTooLarge') return 'file_too_large';
  return 'invalid_input';
}
export function inputOperation(value: Input): Operation { return value.kind; }

export function inputOperation(value:Input):Operation{return {"noteAsset":"noteAsset","transfer":"transfer","prepareAgentFileChanges":"prepareAgentFileChanges","compile":"compile","bibliographyMutation":"bibliographyMutation","bibliographyRekey":"bibliographyRekey","bibliographyAdoption":"bibliographyAdoption","bibliographyPublication":"bibliographyPublication","bibliographyEntries":"bibliographyEntries","hostFiles":"hostFiles","citationMetadata":"citationMetadata","context":"context","checkpoint":"checkpoint","catalogQuery":"catalogQuery","directory":"directory","catalogPreparation":"catalogPreparation","prepareFileChange":"prepareFileChange","planFileChange":"planFileChange","listProjects":"listProjects","getProject":"getProject","prepareStatus":"prepareStatus","finishStatus":"finishStatus","checkRootKind":"checkRootKind","prepareCreation":"prepareCreation","verifyCreation":"verifyCreation","prepareUpdate":"prepareUpdate","prepareDeletion":"prepareDeletion","verifyDeletion":"verifyDeletion","listFiles":"listFiles","getSession":"getSession","prepareSession":"prepareSession","listRecoveryDrafts":"listRecoveryDrafts","prepareRecoveryDraft":"prepareRecoveryDraft","projectRecoveryDraft":"projectRecoveryDraft","prepareRecoveryClear":"prepareRecoveryClear","prepareFileRecovery":"prepareFileRecovery","prepareFileSave":"prepareFileSave","finishFileSave":"finishFileSave"}[value["kind"]];}


/** Original thiserror Display messages, without platform ownership. */
export function rejectionMessage(value:Rejection):string{
 if(value==="projectNotFound")return "研究项目不存在";
 if(value==="manuscriptNotFound")return "稿件不存在";
 if(value==="manuscriptMustBeArchived")return "请先归档稿件，再永久删除";
 if(value==="invalidManuscript")return "稿件信息无效";
 if(value==="invalidManuscriptId")return "稿件标识无效";
 if(value==="invalidPath")return "稿件路径无效";
 if(value==="invalidCheckpoint")return "写作文件检查点格式无效";
 if(value==="checkpointConflict")return "写作文件检查点已变化，请重新核对当前版本";
 if(value==="fileTooLarge")return "文本文件超过 8 MiB 限制";
 if(value==="compileAlreadyRunning")return "该稿件已有编译任务正在运行";
 if(typeof value==='object'&&value!==null&&"managedBibliography" in value)return "BibTeX 文件由参考文献管理器维护，不能直接编辑："+String(value["managedBibliography"])+"";
 if(value==="fileNotFound")return "稿件文件不存在";
 throw new Error('invalid Rejection');
}
