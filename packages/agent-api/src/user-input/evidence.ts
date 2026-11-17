import {sha256} from '@noble/hashes/sha2.js';
import {bytesToHex} from '@noble/hashes/utils.js';
/** Migrated from packages/agent-api/src/user_input/evidence.rs at 864a8e559bad8324e60bd030f61c1c7e3c06fc43. */

export interface EvidenceImage {
  readonly "mediaType": string;
  readonly "assetId": string;
  readonly "captureId": string;
  readonly "byteSize": bigint;
}


export function evidenceImageValid(image: EvidenceImage): boolean {
  return image.byteSize > 0n && image.byteSize <= 524288n
    && image.captureId !== '00000000-0000-0000-0000-000000000000'
    && image.assetId.length === 64 && /^[0-9a-f]{64}$/u.test(image.assetId)
    && ['image/png', 'image/jpeg', 'image/webp'].includes(image.mediaType);
}
export function evidenceImageValidatesBytes(image: EvidenceImage, bytes: Uint8Array): boolean {
  if (!evidenceImageValid(image) || BigInt(bytes.length) !== image.byteSize) return false;
  if (bytesToHex(sha256(bytes)) !== image.assetId) return false;
  const prefix = (signature: readonly number[], start=0) => signature.every((byte,index)=>bytes[start+index]===byte);
  if (image.mediaType === 'image/png') return prefix([137,80,78,71,13,10,26,10]);
  if (image.mediaType === 'image/jpeg') return prefix([255,216,255]);
  return prefix([82,73,70,70]) && prefix([87,69,66,80],8);
}
export function validTarget(source: string | null, title: string, text: string): boolean {
  const safe=(s:string)=>/[^\p{White_Space}]/u.test(s) && utf8(s)<=1024 && !/[\u0000-\u001f\u007f-\u009f]/u.test(s);
  return (source === null ? /[^\p{White_Space}]/u.test(text) : source.startsWith('source://') && utf8(source)>9 && utf8(source)<=8192
    && !/[\u0000-\u001f\u007f-\u009f]/u.test(source))
    && safe(title) && utf8(text)<=262144 && !text.includes('\0');
}

function utf8(value: string): number {return new TextEncoder().encode(value).length;}
