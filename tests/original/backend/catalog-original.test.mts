/** Retained original catalog/tests.rs creator defaults case. */
import {expect, test} from 'vitest';
import {CatalogCreatorSerde} from '@research-assistant/workbench-backend-sdk/catalog';
import {fromValue, text} from './fixture.mts';
test('creator_defaults_and_legacy_input_tolerance_remain_unchanged', () => {
  const creator = fromValue(CatalogCreatorSerde, {familyName: ' Raw ', givenName: 'Name', legacyExtra: true}); expect(creator.literalName).toBe(''); expect(creator.role).toBe('author'); expect(text(CatalogCreatorSerde.encode(creator))).toBe('{"familyName":" Raw ","givenName":"Name","literalName":"","role":"author"}');
});
