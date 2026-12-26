// Small dependency-free ZIP (stored entries, UTF-8 filenames).
const enc=new TextEncoder();
const table=Uint32Array.from({length:256},(_,i)=>{for(let b=0;b<8;b++)i=(i&1)?0xedb88320^(i>>>1):i>>>1;return i>>>0});
function crc(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function header(size){const bytes=new Uint8Array(size),v=new DataView(bytes.buffer);return {bytes,u16:(i,n)=>v.setUint16(i,n,true),u32:(i,n)=>v.setUint32(i,n,true)}}
export async function makeZip(entries){
 const local=[],central=[];let offset=0,centralSize=0;
 if(entries.length>65535)throw Error("Too many ZIP entries");
 for(const [name,value] of entries){
  const n=enc.encode(name),data=typeof value==="string"?enc.encode(value):value instanceof Blob?new Uint8Array(await value.arrayBuffer()):new Uint8Array(value);
  if(offset+data.length>0xffffffff)throw Error("ZIP exceeds 4 GB");
  const checksum=crc(data),l=header(30),c=header(46);
  l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x800);l.u32(14,checksum);l.u32(18,data.length);l.u32(22,data.length);l.u16(26,n.length);
  c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u32(16,checksum);c.u32(20,data.length);c.u32(24,data.length);c.u16(28,n.length);c.u32(42,offset);
  local.push(l.bytes,n,data);central.push(c.bytes,n);offset+=30+n.length+data.length;centralSize+=46+n.length;
 }
 const end=header(22);end.u32(0,0x06054b50);end.u16(8,entries.length);end.u16(10,entries.length);end.u32(12,centralSize);end.u32(16,offset);
 return new Blob([...local,...central,end.bytes],{type:"application/zip"});
}
