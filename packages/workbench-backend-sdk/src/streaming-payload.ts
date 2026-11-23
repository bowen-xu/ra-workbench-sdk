/** Caller-owned payload stream transport ported from SDK 864a8e5. */
import {sha256} from '@noble/hashes/sha2.js';
import {bytesToHex} from '@noble/hashes/utils.js';
import type {Serde} from './serde.js';
import {U64_MAX,toU64} from './integers.js';
import type {IntegerInput} from './integers.js';
import {knownJsonDiagnostic} from './json-diagnostic.js';
import {StreamJsonIoError} from './serde-json.js';

/** The owner adapts platform errors to the original std::io::ErrorKind names. */
export type ErrorKind = 'NotFound'|'PermissionDenied'|'ConnectionRefused'|'ConnectionReset'|'HostUnreachable'|'NetworkUnreachable'|'ConnectionAborted'|'NotConnected'|'AddrInUse'|'AddrNotAvailable'|'NetworkDown'|'BrokenPipe'|'AlreadyExists'|'WouldBlock'|'NotADirectory'|'IsADirectory'|'DirectoryNotEmpty'|'ReadOnlyFilesystem'|'FilesystemLoop'|'StaleNetworkFileHandle'|'InvalidInput'|'InvalidData'|'TimedOut'|'WriteZero'|'StorageFull'|'NotSeekable'|'QuotaExceeded'|'FileTooLarge'|'ResourceBusy'|'ExecutableFileBusy'|'Deadlock'|'CrossesDevices'|'TooManyLinks'|'InvalidFilename'|'ArgumentListTooLong'|'Interrupted'|'Unsupported'|'UnexpectedEof'|'OutOfMemory'|'Other';
export interface ReadPort {read(buffer:Uint8Array):number}
export interface WritePort {write(bytes:Uint8Array):number;flush():void}
export interface PayloadDigest {readonly byteSize:bigint;readonly sha256:string}
export type PayloadFailure =
 {readonly kind:'Invalid';readonly category:'Io'|'Syntax'|'Data'|'Eof';readonly line:number;readonly column:number;readonly ioKind:ErrorKind|null}
 |{readonly kind:'Integrity'}|{readonly kind:'Serialization'|'Io';readonly ioKind:ErrorKind};
export class PayloadError extends Error {
 readonly kind:PayloadFailure['kind'];
 constructor(readonly failure:PayloadFailure,options?:ErrorOptions){
  super(failure.kind==='Invalid'?`native payload JSON ${failure.category} at line ${failure.line}, column ${failure.column}`:failure.kind==='Integrity'?'native payload length or SHA-256 differs':failure.kind==='Serialization'?`native payload serialization failed: ${failure.ioKind}`:`native payload stream failed: ${failure.ioKind}`,options);
  this.name='PayloadError';this.kind=failure.kind;
 }
}
function ioKind(error:unknown,fallback:ErrorKind='Other'):ErrorKind {
 if(error!==null&&typeof error==='object'&&'kind' in error&&typeof error.kind==='string')return error.kind as ErrorKind;
 return fallback;
}
function payloadCategory(category:'io'|'syntax'|'data'|'eof'): 'Io'|'Syntax'|'Data'|'Eof' {
 return category==='io'?'Io':category==='syntax'?'Syntax':category==='eof'?'Eof':'Data';
}
const MAX_TYPED_ARRAY_LENGTH = 0xffff_ffff;

type ReadResult = {readonly bytes:Uint8Array;readonly total:bigint;readonly hash:string};

class StreamingPayloadReader {
 private total=0n;
 private readonly hash=sha256.create();
 constructor(private readonly source:ReadPort,private readonly limit:bigint){}
 get consumed():bigint{return this.total;}
 get digest():string{return bytesToHex(this.hash.clone().digest());}
 read(buffer:Uint8Array):number{
  const remaining=this.limit-this.total;if(remaining<=0n)return 0;
  const target=remaining<BigInt(buffer.length)?buffer.subarray(0,Number(remaining)):buffer;
  let count:number;
  try{count=this.source.read(target);}catch(error){throw new StreamJsonIoError(error);}
  if(!Number.isSafeInteger(count)||count<0||count>target.length)throw new StreamJsonIoError(new Error('invalid streaming payload read count'));
  if(count>0){this.hash.update(target.subarray(0,count));this.total+=BigInt(count);}
  return count;
 }
 drain():void{const buffer=new Uint8Array(8192);while(this.total<this.limit&&this.read(buffer)>0){} }
}

/**
 * Read the bounded payload without retaining a second full copy when the
 * declared frame fits in one typed array. The chunked path is retained for
 * platforms whose typed-array limit is smaller than the declared u64 size;
 * decode still remains bounded by the public codec's Uint8Array contract.
 */
function readPayload(source:ReadPort,limit:bigint):ReadResult {
 const hash=sha256.create();
 const fixedLength=limit<=BigInt(MAX_TYPED_ARRAY_LENGTH)?Number(limit):undefined;
 if(fixedLength!==undefined){
  let bytes:Uint8Array|undefined;
  try{bytes=new Uint8Array(fixedLength);}catch{bytes=undefined;}
  if(bytes!==undefined){
   let total=0;
   while(total<bytes.length){
    let count:number;
    try{count=source.read(bytes.subarray(total));}
    catch(error){throw new PayloadError({kind:'Invalid',category:'Io',line:0,column:0,ioKind:ioKind(error)},{cause:error});}
    if(!Number.isSafeInteger(count)||count<0||count>bytes.length-total)
      throw new PayloadError({kind:'Invalid',category:'Io',line:0,column:0,ioKind:'InvalidData'});
    if(count===0)break;
    hash.update(bytes.subarray(total,total+count));total+=count;
   }
   return {bytes:bytes.subarray(0,total),total:BigInt(total),hash:bytesToHex(hash.digest())};
  }
 }
 const chunks:Uint8Array[]=[];let total=0n;
 while(total<limit){
  const length=Number(limit-total>8192n?8192n:limit-total);
  const buffer=new Uint8Array(length);let count:number;
  try{count=source.read(buffer);}
  catch(error){throw new PayloadError({kind:'Invalid',category:'Io',line:0,column:0,ioKind:ioKind(error)},{cause:error});}
  if(!Number.isSafeInteger(count)||count<0||count>buffer.length)
    throw new PayloadError({kind:'Invalid',category:'Io',line:0,column:0,ioKind:'InvalidData'});
  if(count===0)break;
  const chunk=buffer.subarray(0,count);hash.update(chunk);chunks.push(chunk);total+=BigInt(count);
 }
 if(total>BigInt(Number.MAX_SAFE_INTEGER))throw new PayloadError({kind:'Integrity'});
 const bytes=new Uint8Array(Number(total));let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 return {bytes,total,hash:bytesToHex(hash.digest())};
}
/** Read at most the declared size plus one growth-detection byte, hashing exactly those bytes. */
export function readJson<T>(source:ReadPort,byteSize:IntegerInput,expectedSha256:string,codec:Serde<T>):T{
 const size=toU64(byteSize);if(size===U64_MAX)throw new PayloadError({kind:'Integrity'});
 if(codec.decodeStream!==undefined){
  const reader=new StreamingPayloadReader(source,size+1n);let value:T;
  try{value=codec.decodeStream(reader);}catch(error){
   try{reader.drain();}catch(drainError){
    if(drainError instanceof StreamJsonIoError)throw new PayloadError({kind:'Invalid',category:'Io',line:0,column:0,ioKind:ioKind(drainError.cause)},{cause:drainError});
    throw drainError;
   }
   if(error instanceof StreamJsonIoError)throw new PayloadError({kind:'Invalid',category:'Io',line:0,column:0,ioKind:ioKind(error.cause)},{cause:error});
   const diagnostic=knownJsonDiagnostic(error);
   if(diagnostic!==undefined)throw new PayloadError({kind:'Invalid',category:payloadCategory(diagnostic.category),line:diagnostic.line,column:diagnostic.column,ioKind:null},{cause:error});
   throw new PayloadError({kind:'Invalid',category:'Data',line:0,column:0,ioKind:null},{cause:error});
  }
  if(reader.consumed!==size||reader.digest!==expectedSha256)throw new PayloadError({kind:'Integrity'});
  return value;
 }
 const limit=size+1n,{bytes,total,hash}=readPayload(source,limit);
 let value:T;
 try{value=codec.decode(bytes);}catch(error){
  const diagnostic=knownJsonDiagnostic(error);
  if(diagnostic!==undefined){
   throw new PayloadError({kind:'Invalid',category:payloadCategory(diagnostic.category),line:diagnostic.line,column:diagnostic.column,ioKind:null},{cause:error});
  }
  throw new PayloadError({kind:'Invalid',category:'Data',line:0,column:0,ioKind:null},{cause:error});
 }
 if(total!==size||hash!==expectedSha256)throw new PayloadError({kind:'Integrity'});
 return value;
}
/** Keep the same sink instance so its owner retains sync, permission and lease authority. */
export function writeJson<W extends WritePort,T>(sink:W,value:T,codec:Serde<T>):readonly[W,PayloadDigest]{
 let bytes:Uint8Array;try{bytes=codec.encode(value);}catch(error){throw new PayloadError({kind:'Serialization',ioKind:ioKind(error,'InvalidData')},{cause:error});}
 const hash=sha256.create();let total=0n;
 function writeAll(chunk:Uint8Array,kind:'Serialization'|'Io'):void{
  let offset=0;while(offset<chunk.length){let count:number;
   try{count=sink.write(chunk.subarray(offset));}catch(error){throw new PayloadError({kind,ioKind:ioKind(error)},{cause:error});}
   if(!Number.isSafeInteger(count)||count<=0||count>chunk.length-offset)throw new PayloadError({kind,ioKind:count===0?'WriteZero':'InvalidData'});
   const accepted=chunk.subarray(offset,offset+count);hash.update(accepted);total+=BigInt(count);if(total>U64_MAX)throw new PayloadError({kind,ioKind:'Other'});offset+=count;
  }
 }
 // BufWriter's small final buffer is emitted by flush; large serialization writes
 // reach the caller's stream before that flush and retain their distinct error kind.
 if(bytes.length>8192)writeAll(bytes,'Serialization');else writeAll(bytes,'Io');
 try{sink.flush();}catch(error){throw new PayloadError({kind:'Io',ioKind:ioKind(error)},{cause:error});}
 return[sink,{byteSize:total,sha256:bytesToHex(hash.digest())}];
}
