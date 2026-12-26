import {Player,validate} from "./engine/player.js?v=23.1";
import {pythonRuns} from "./engine/python-lab.js?v=23.1";
import {actionSpeech} from "./engine/production-v22.js?v=23";
import {categories,generateShorts,slug} from "./engine/auto-shorts.js?v=1";
import {makeZip} from "./engine/shorts-zip.js?v=1";
const $=id=>document.getElementById(id),sources=new Map();
const status=(s,error=false)=>{$("status").textContent=s;$("status").classList.toggle("error",error)};
let shorts=[],selected=null,busy=false,cancelled=false,rec=null,playbackJob=false;
const canvas=$("canvas"),player=new Player(canvas,m=>status(m),()=>{});
const lang=p=>String(p.project?.language||p.speechProfile?.lang||"en-IN").toLowerCase().startsWith("hi")?"hi":"en";
const label=l=>l==="hi"?"Hinglish / Hindi":"English";
for(const cat of categories){const l=document.createElement("label");l.className="check";const input=document.createElement("input");input.type="checkbox";input.value=cat;input.checked=true;l.append(input,document.createTextNode(cat));$("categories").append(l);}
function addSource(p){validate(p);sources.set(lang(p),p);}
function sourceInfo(){const host=$("sourceInfo");host.replaceChildren();for(const [l,p] of sources){const t=document.createElement("strong");t.textContent=label(l)+": "+(p.project?.title||"Lesson");host.append(t,document.createTextNode(p.scenes.length+" scenes"));}if(!sources.size)host.textContent="Load a lesson to begin.";}
function clearResults(){shorts=[];selected=null;renderResults();$("metadata").hidden=true;}
function toggleBusy(value){busy=value;for(const e of $("settings").querySelectorAll("input,select,button"))e.disabled=value;for(const e of $("metadata").querySelectorAll("input,textarea,button"))e.disabled=value;for(const e of $("results").querySelectorAll("button"))e.disabled=value;for(const id of ["play","record"])$(id).disabled=value||!selected;for(const id of ["batch","recordAll"])$(id).disabled=value||!shorts.length;$("stop").disabled=!value||!playbackJob;$("pause").disabled=!value||!player.playing;}
player.onPlayback=({state})=>{$("pause").disabled=state==="stopped";$("pause").textContent=state==="paused"?"Resume":"Pause";};
function loadCurrent(){try{const raw=localStorage.getItem("lwc-classroom2-v1");if(!raw)throw Error("No saved classroom lesson. Open a JSON or use the demo.");addSource(JSON.parse(raw));sourceInfo();clearResults();status("Current lesson loaded.");}catch(e){status(e.message,true);}}
$("current").onclick=loadCurrent;
$("sourceFiles").onchange=async e=>{try{const next=[];for(const f of e.target.files){const p=JSON.parse(await f.text());validate(p);next.push(p);}for(const p of next)addSource(p);sourceInfo();clearResults();status("Source lesson(s) loaded.");}catch(err){status("Load failed: "+err.message,true);}finally{e.target.value="";}};
$("demo").onclick=async()=>{toggleBusy(true);try{const ps=await Promise.all(["english","hinglish"].map(async l=>{const r=await fetch("samples/while-loop-"+l+".json?v=20261213");if(!r.ok)throw Error("Demo unavailable");return r.json()}));ps.forEach(addSource);sourceInfo();clearResults();status("English and Hinglish demo lessons loaded.");}catch(e){status(e.message,true)}finally{toggleBusy(false)}};
window.addEventListener("message",e=>{if(e.origin!==location.origin||e.source!==window.opener||e.data?.type!=="lwc-auto-shorts-source"||busy)return;try{addSource(e.data.project);sourceInfo();clearResults();status("Active Classroom2 lesson received.");}catch(err){status(err.message,true)}});
if(window.opener)window.opener.postMessage({type:"lwc-auto-shorts-ready"},location.origin);
else {try{if(localStorage.getItem("lwc-classroom2-v1"))loadCurrent()}catch{}}
function renderResults(){
 $("results").replaceChildren();$("total").textContent=shorts.length?"("+shorts.length+")":"";
 for(const s of shorts){const b=document.createElement("button");b.className="result";b.type="button";b.setAttribute("aria-pressed",String(s===selected));const h=document.createElement("strong");h.textContent=s.title;const small=document.createElement("small");small.textContent=label(s.language)+" · "+s.category+" · ~"+s.seconds+" sec · Scene "+(s.sourceIndex+1);b.append(h,small);b.onclick=()=>select(s);$("results").append(b);}
 toggleBusy(busy);
}
function select(s){selected=s;player.setProject(s.project);renderResults();$("metadata").hidden=false;const m=s.metadata;$("pubTitle").value=m.title;$("pubDescription").value=m.description;$("pubTags").value=m.tags.join(", ");$("pubSocial").value=m.social;status("Selected: "+s.title+" (~"+s.seconds+" seconds). Review before publishing.");}
$("generate").onclick=()=>{
 try{const pick=$("language").value,selectedSources=pick==="auto"?[...sources.values()]:pick==="both"?["en","hi"].map(l=>sources.get(l)):[sources.get(pick)];
 if(!selectedSources.length||selectedSources.some(p=>!p))throw Error("Load the original JSON for each requested language. Automatic translation is not used.");
 const url=$("videoUrl").value.trim();if(url&&!/^https?:\/\/(www\.|m\.)?(youtube\.com\/|youtu\.be\/)/i.test(url))throw Error("Enter a valid YouTube video URL.");
 const opts={duration:Number($("duration").value),count:Number($("count").value),mode:$("mode").value,categories:[...$("categories").querySelectorAll("input:checked")].map(x=>x.value),url};
 if(!opts.categories.length)throw Error("Choose at least one category.");
 const output=selectedSources.map(p=>generateShorts(p,opts));const valid=[],notes=[];
 for(const r of output){for(const s of r.shorts){try{validate(s.project);valid.push(s)}catch(e){notes.push(s.title+" — "+e.message)}}notes.push(...r.skipped.map(s=>label(r.language)+": "+s));}
 shorts=valid;selected=null;$("skipped").textContent=notes.join("\n")||"None.";
 $("summary").textContent=shorts.length?shorts.length+" matching Shorts ("+output.map(r=>label(r.language)+": "+r.shorts.length).join(" · ")+"). The requested number is a maximum.":"No eligible complete scenes. Try a longer duration, another mode or more categories.";
 renderResults();if(shorts.length)select(shorts[0]);else{$("metadata").hidden=true;status($("summary").textContent);}
 }catch(e){status(e.message,true);}
};
for(const [id,key] of [["pubTitle","title"],["pubDescription","description"],["pubTags","tags"],["pubSocial","social"]])$(id).oninput=()=>{if(!selected)return;selected.metadata[key]=key==="tags"?$(id).value.split(",").map(x=>x.trim()).filter(Boolean):$(id).value;selected.project.autoShort.metadata=selected.metadata};
const json=s=>JSON.stringify(s.project,null,2);
const publishing=s=>s.metadata.title+"\n\n"+s.metadata.description+"\n\nTags: "+s.metadata.tags.join(", ")+"\n\nSocial post:\n"+s.metadata.social+"\n\nEstimated duration: "+s.seconds+" s\nSource scene: "+s.project.autoShort.sourceTitle;
function download(blob,name){const a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$("jsonDownload").onclick=()=>{if(selected)download(new Blob([json(selected)],{type:"application/json"}),selected.id+".classroom2.json")};
$("copyMeta").onclick=async()=>{try{await navigator.clipboard.writeText(publishing(selected));status("Publishing text copied.")}catch(e){status("Clipboard unavailable. Use the publishing fields or ZIP.",true)}};
function thumb(s,frame){
 const c=document.createElement("canvas");c.width=1080;c.height=1920;const ctx=c.getContext("2d");
 ctx.fillStyle="#102b49";ctx.fillRect(0,0,c.width,c.height);
 if(frame)ctx.drawImage(frame,0,0,1080,1920);else{const grad=ctx.createLinearGradient(0,0,1080,1920);grad.addColorStop(0,"#163b60");grad.addColorStop(1,"#0a182a");ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1920);}
 ctx.fillStyle="#0d2543eb";ctx.fillRect(0,0,1080,660);
 ctx.fillStyle="#f4d276";ctx.font="700 45px system-ui";ctx.fillText("LEARN WITH CHAMPAK",65,93);
 ctx.fillStyle="white";ctx.font="800 84px system-ui";let lines=[],line="";
 for(const w of s.metadata.thumbnail.split(/\s+/)){const n=line?line+" "+w:w;if(line&&ctx.measureText(n).width>950){lines.push(line);line=w}else line=n;}if(line)lines.push(line);
 const size=lines.length>4?64:84;ctx.font="800 "+size+"px system-ui";lines.slice(0,5).forEach((l,i)=>{while(ctx.measureText(l).width>950&&l.length>1)l=l.slice(0,-2)+"…";ctx.fillText(l,65,220+i*(size+16));});
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("Thumbnail encoding failed")),"image/png"));
}
$("thumbnail").onclick=async()=>{if(selected)try{download(await thumb(selected,canvas),selected.id+".png")}catch(e){status(e.message,true)}};
$("batch").onclick=async()=>{if(!shorts.length)return;toggleBusy(true);try{const entries=[],prior=selected;for(const s of shorts){player.setProject(s.project);entries.push([s.id+"/lesson.classroom2.json",json(s)],[s.id+"/publishing.txt",publishing(s)],[s.id+"/thumbnail.png",await thumb(s,canvas)]);}if(prior)player.setProject(prior.project);entries.push(["README.txt","Preview all JSONs in Classroom2, review thumbnail/title/description, and record with Auto Shorts Studio. Timings are estimates. Text is derived from source lessons; no translation or upload is performed."]);download(await makeZip(entries),"classroom2-auto-shorts-"+slug(shorts[0].project.autoShort.sourceLesson)+".zip");status("Publishing package downloaded.");}catch(e){status(e.message,true)}finally{toggleBusy(false)}};
function approve(s){return !pythonRuns(s.project).length||confirm("This Short contains executable Python. Only allow reviewed teacher-authored code and files. Browser worker is not a hardened sandbox. Allow execution?");}
async function playShort(s,onReady){
 player.setProject(s.project);player.pythonTrusted=true;return player.play({onReady});
}
$("play").onclick=async()=>{if(!selected||busy||!approve(selected))return;playbackJob=true;toggleBusy(true);cancelled=false;try{const ok=await playShort(selected);if(ok)status("Preview complete. Review narration, captions and visual context.");}catch(e){status(e.message,true)}finally{playbackJob=false;toggleBusy(false)}};
$("pause").onclick=()=>{if(player.paused){if(rec?.state==="paused")rec.resume();player.resume()}else if(player.pause()&&rec?.state==="recording"){rec.pause()}};
$("stop").onclick=()=>{cancelled=true;player.stop();if(rec&&rec.state!=="inactive")rec.stop();status("Stopped. No incomplete video will be saved.");};
async function recordMany(list){
 if(busy||!list.length)return;
 if(list.some(s=>pythonRuns(s.project).length)&&!confirm("Some Shorts execute Python. Review all programs and files first. Browser worker is not a hardened sandbox. Allow execution?"))return;
 playbackJob=true;toggleBusy(true);cancelled=false;let shared,stream,ac,monitor,source,analyser;
 try{
  if(!navigator.mediaDevices?.getDisplayMedia||!canvas.captureStream||!globalThis.MediaRecorder)throw Error("Use a supported desktop browser on HTTPS.");
  status("Share a tab or system audio source containing synthesized speech.");
  shared=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});
  if(cancelled)return;if(!shared.getAudioTracks().length)throw Error("No shared audio track. Recording cancelled.");
  for(const t of shared.getTracks())t.addEventListener("ended",()=>{cancelled=true;player.stop();if(rec&&rec.state!=="inactive")rec.stop()},{once:true});
  const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)throw Error("Audio monitoring unavailable.");
  ac=new AC();await ac.resume();source=ac.createMediaStreamSource(new MediaStream(shared.getAudioTracks()));analyser=ac.createAnalyser();analyser.fftSize=1024;source.connect(analyser);
  stream=canvas.captureStream(30);const mixed=new MediaStream([...stream.getVideoTracks(),...shared.getAudioTracks()]);
  const mimeType=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));if(!mimeType)throw Error("WebM unsupported.");
  const samples=new Float32Array(analyser.fftSize),entries=[];
  for(let i=0;i<list.length&&!cancelled;i++){
   const s=list[i];status("Recording "+(i+1)+"/"+list.length+": "+s.title);
   let spoken=0,audible=0;monitor=setInterval(()=>{analyser.getFloatTimeDomainData(samples);const rms=Math.sqrt(samples.reduce((a,b)=>a+b*b,0)/samples.length);$("audio").value=Math.min(1,rms*6);if(player.state.speaking){spoken++;if(rms>.004)audible++}},100);
   rec=new MediaRecorder(mixed,{mimeType,videoBitsPerSecond:4500000});const chunks=[];
   const done=new Promise((resolve,reject)=>{rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>resolve(new Blob(chunks,{type:"video/webm"}));rec.onerror=e=>{player.stop();reject(e.error||Error("Recorder failed"));}});done.catch(()=>{});
   let started=false;const actualStart=performance.now(),ok=await playShort(s,()=>{if(!cancelled){rec.start(250);started=true;}});
   if(rec.state!=="inactive")rec.stop();clearInterval(monitor);
   if(!started||cancelled||!ok)break;
   const blob=await done,expects=s.project.scenes.some(sc=>sc.actions.some(a=>actionSpeech(a).length));
   if(expects&&(!spoken||audible<Math.max(1,Math.ceil(spoken*.05))))throw Error("Insufficient narration audio for "+s.title+". Choose another audio source.");
   if(!blob.size)throw Error("Empty recording.");
   entries.push([s.id+".webm",blob]);status("Recorded "+s.title+" (elapsed ≈ "+Math.round((performance.now()-actualStart)/1000)+" s).");
  }
  if(entries.length&&!cancelled){if(list.length===1)download(entries[0][1],entries[0][0]);else download(await makeZip(entries),"classroom2-auto-shorts-webm.zip");status("Recording complete. Listen to each WebM to verify intelligibility and sync.");}
  else if(cancelled)status("Recording stopped. No partial batch saved.");
 }catch(e){status("Recording: "+e.message,true);player.stop();if(rec&&rec.state!=="inactive")rec.stop();}
 finally{clearInterval(monitor);rec=null;source?.disconnect();analyser?.disconnect();if(ac)await ac.close().catch(()=>{});shared?.getTracks().forEach(t=>t.stop());stream?.getTracks().forEach(t=>t.stop());$("audio").value=0;if(selected)player.setProject(selected.project);playbackJob=false;toggleBusy(false);}
}
$("record").onclick=()=>recordMany([selected]);$("recordAll").onclick=()=>recordMany(shorts.slice());
sourceInfo();toggleBusy(false);
