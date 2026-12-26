import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {generateShorts,categories} from "../engine/auto-shorts.js";
import {validate} from "../engine/player.js";
import {makeZip} from "../engine/shorts-zip.js";
const sample=language=>JSON.parse(fs.readFileSync(new URL("../samples/while-loop-"+language+".json",import.meta.url),"utf8"));
for(const l of ["english","hinglish"]){
 test(l+" — modes and durations produce valid portrait projects",()=>{
  const source=sample(l),before=JSON.stringify(source);
  for(const mode of ["extract","reimagine","challenge"])for(const duration of [30,60,90]){
   const r=generateShorts(source,{mode,duration,count:5,url:"https://youtu.be/example"});
   assert.ok(r.shorts.length>0&&r.shorts.length<=5);
   assert.equal(new Set(r.shorts.map(s=>s.id)).size,r.shorts.length);
   for(const s of r.shorts){validate(s.project);assert.ok(s.seconds<=duration);assert.equal(s.project.export.width,1080);assert.equal(s.project.export.height,1920);assert.equal(s.project.export.captions,true);assert.equal(s.language,l==="english"?"en":"hi");assert.match(s.metadata.description,/https:\/\/youtu.be\/example/);}
  }
  assert.equal(JSON.stringify(source),before);
 });
}
test("code challenge preserves original code and authored output",()=>{
 const p=sample("english"),r=generateShorts(p,{mode:"challenge",duration:60,count:10});
 for(const s of r.shorts){const original=p.scenes[s.sourceIndex].actions,body=s.project.scenes[0].actions;assert.equal(body.find(a=>a.action==="type").text,original.find(a=>a.action==="type").text);assert.equal(body.find(a=>a.action==="run").output,original.find(a=>a.action==="run").output);assert.ok(body.findIndex(a=>a.action==="wait")<body.findIndex(a=>a.action==="run"));}
});
test("dependency, excessive duration and filters",()=>{
 const p=sample("english");p.scenes=[{title:"Use previous code",actions:[{action:"run",output:"1"}]},{title:"Long speech",actions:[{action:"speak",text:"Long ".repeat(1000)}]},{title:"Short concept",actions:[{action:"speak",text:"A variable holds a value."}]}];
 const r=generateShorts(p,{duration:30,count:10,categories});assert.equal(r.shorts.length,1);assert.equal(r.skipped.length,2);assert.equal(generateShorts(p,{categories:["Mistake"]}).shorts.length,0);
});
test("ZIP directory and UTF-8 entries",async()=>{const b=await makeZip([["lesson.json","{}"],["हिंदी.txt","नमस्कार"]]);const bytes=new Uint8Array(await b.arrayBuffer()),view=new DataView(bytes.buffer);assert.equal(view.getUint32(0,true),0x04034b50);assert.equal(view.getUint32(bytes.length-22,true),0x06054b50);assert.equal(view.getUint16(bytes.length-12,true),2);});
