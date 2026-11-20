/** Public value codec; concrete DTO Serde policies stay with their adapters. */
export {encodeJsonValue, encodeCanonicalJsonValue, encodePrettyJsonValue, decodeJsonValue, JsonWireError} from './serde-json.js';
export type {JsonValue, JsonEncodeValue, EncodeJsonOptions} from './serde-json.js';
export {isJsonObject} from './rust-values.js';
export {jsonErrorDiagnostic} from './json-diagnostic.js';
export type {JsonErrorCategory, JsonErrorDiagnostic} from './json-diagnostic.js';
