/** Public value codec; concrete DTO Serde policies stay with their adapters. */
export {encodeJsonValue, encodeCanonicalJsonValue, encodePrettyJsonValue, decodeJsonValue, JsonWireError} from './serde-json.js';
export type {JsonValue, EncodeJsonOptions} from './serde-json.js';
