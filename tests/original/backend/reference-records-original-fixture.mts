/** Original reference_records/tests.rs draft(), also consumed by original child wire tests. */
import {ReferenceRecordDraftSerde, type ReferenceRecordDraft} from '@research-assistant/workbench-backend-sdk/reference-records';
import {fromValue} from './fixture.mts';
export function draft(): ReferenceRecordDraft {return fromValue(ReferenceRecordDraftSerde, {id: null, citingPaperId: ' paper\0 ', sourceAnchorId: ' source ', rawText: '  引用  ', fields: [{name: 'title', value: ' 原值 ', sourceKind: 'human', confirmedByUser: true}], parseState: 'parsed', identityState: 'unverified', matchedItemId: null, semanticState: 'unreviewed', usageKind: null, usageSummary: '', usageAnchorId: null, expectedRevision: -9223372036854775808n, changeReason: ' reason '});}
