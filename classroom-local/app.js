import {Player,validate,voiceSettings} from "./engine/player.js?v=branding-2";
const $=id=>document.getElementById(id),status=m=>$("status").textContent=m;
const player=new Player($("canvas"),status,i=>[...$("scenes").children].forEach((el,n)=>el.classList.toggle("active",n===i)));
// Shared branding runs only on fully rendered visible lesson frames.
const renderLessonFrame=player.render.bind(player);
player.render=function(){if(!player.project||player.rebuilding)return renderLessonFrame();const result=renderLessonFrame();globalThis.LWCBranding?.draw(player.canvas.getContext("2d"),player.state.time,player.state.lwcBrandPhase);return result;};
let project,busy=false,recording=null;
const key="lwc-classroom-local-v1";
function saveLocal(){try{localStorage.setItem(key,JSON.stringify(project))}catch(e){status("Autosave unavailable; save JSON manually.")}}
function voices(){const select=$("voice"),chosen=project?.speechProfile?.voice||"";select.replaceChildren(new Option("Automatic language voice",""));for(const v of globalThis.speechSynthesis?.getVoices()||[])select.add(new Option(v.name+" ("+v.lang+")",v.name));if(chosen&&![...select.options].some(o=>o.value===chosen))select.add(new Option(chosen+" (unavailable)",chosen));select.value=chosen}
function setProject(p){validate(p);project=p;player.setProject(p);const q=voiceSettings(p);voices();for(const k of ["lang","rate","pitch","volume"])$(k).value=q[k];$("scenes").replaceChildren(...p.scenes.map(s=>{const li=document.createElement("li");li.textContent=s.title||s.type;return li}));$("json").value=JSON.stringify(p,null,2);saveLocal();status("Ready: "+(p.project?.title||"Classroom lesson")+(JSON.stringify(p).length>2000000?" — large illustrated project; save JSON manually for backup.":""))}
function setBusy(value){busy=value;for(const id of ["play","testDirector","testNamashkar","testMotion","export","english","hindi","open","apply","orientation","testVoice","voice","lang","rate","pitch","volume","save"])$(id).disabled=value;$("json").readOnly=value}
async function demo(lang){try{const r=await fetch("samples/addition-"+lang+".json?v=staging12",{cache:"no-store"});if(!r.ok)throw Error("Sample not found");setProject(await r.json())}catch(e){status(e.message)}}
function syncVoice(){if(!project)return;project.speechProfile={...project.speechProfile,voice:$("voice").value,lang:$("lang").value,rate:Number($("rate").value),pitch:Number($("pitch").value),volume:Number($("volume").value)};$("json").value=JSON.stringify(project,null,2);saveLocal()}
function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
$("testDirector").onclick=async()=>{try{const r=await fetch("samples/reel.json?v=staging12",{cache:"no-store"});if(!r.ok)throw Error("Diagnostic unavailable");setProject(await r.json());}catch(e){status(e.message)}};
$("english").onclick=()=>demo("en");$("hindi").onclick=()=>demo("hi");
$("open").onchange=async e=>{try{if(e.target.files[0])setProject(JSON.parse(await e.target.files[0].text()))}catch(err){status("JSON error: "+err.message)}finally{e.target.value=""}};
$("apply").onclick=()=>{try{setProject(JSON.parse($("json").value))}catch(e){status("JSON error: "+e.message)}};
$("save").onclick=()=>{if(project)download(new Blob([JSON.stringify(project,null,2)],{type:"application/json"}),"classroom-lesson.json")};
for(const k of ["voice","lang","rate","pitch","volume"])$(k).onchange=syncVoice;
globalThis.speechSynthesis?.addEventListener("voiceschanged",voices);
$("testVoice").onclick=async()=>{if(!project||busy)return;setBusy(true);const c=new AbortController();player.controller=c;let frame;const tick=()=>{if(!c.signal.aborted&&player.controller===c){player.render();frame=requestAnimationFrame(tick)}};frame=requestAnimationFrame(tick);try{await player.speak($("lang").value==="hi-IN"?"लर्न विद चंपक में आपका स्वागत है।":"Welcome to Learn With Champak.",voiceSettings(project),c.signal);status("Voice test complete.")}catch(e){status(e.message)}finally{cancelAnimationFrame(frame);if(player.controller===c)player.controller=null;player.render();setBusy(false)}};
$("testNamashkar").onclick=async()=>{if(!project||busy)return;setBusy(true);const original=player.project;try{player.setProject({...project,scenes:[{title:"Namashkar test",actions:[{action:"camera",target:"wide"},{action:"walk",target:"center",duration:.4},{action:"namashkar",duration:5}]}]});await player.play();status("Namashkar test complete.")}catch(e){status(e.message)}finally{player.setProject(original);setBusy(false)}};
$("testMotion").onclick=async()=>{if(!project||busy)return;setBusy(true);const original=player.project;try{player.setProject({...project,scenes:[{title:"Walking and turning test",actions:[{action:"camera",target:"wide"},{action:"enter",target:"center",duration:3},{action:"walk",target:"whiteboard",duration:1},{action:"wait",duration:.6},{action:"turn",target:"camera"},{action:"walk",target:"computer",duration:2.5},{action:"wait",duration:.6},{action:"walk",target:"screen",duration:1.5},{action:"turn",target:"back"},{action:"turn",target:"camera"},{action:"walk",target:"center",duration:1},{action:"namashkar",duration:4}]}]});await player.play();status("Motion test complete.")}catch(e){status(e.message)}finally{player.setProject(original);setBusy(false)}};
$("orientation").onchange=()=>player.resize($("orientation").value==="portrait");
$("play").onclick=async()=>{if(!project||busy)return;setBusy(true);try{await player.play()}catch(e){status(e.message)}finally{setBusy(false)}};
$("stop").onclick=()=>{player.stop();if(recording?.state==="recording")recording.stop();status("Stopped.")};
$("export").onclick=async()=>{if(!project||busy)return;setBusy(true);let shared,canvasStream,rec;try{
 if(!navigator.mediaDevices?.getDisplayMedia||!globalThis.MediaRecorder||!$("canvas").captureStream)throw Error("Recording requires a supported desktop browser on HTTPS.");
 status("Choose a source with synthesized speech audio; enable audio sharing.");
 shared=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});
 if(!shared.getAudioTracks().length)throw Error("No audio shared. Export cancelled rather than saving a silent lesson.");
 canvasStream=$("canvas").captureStream(30);const stream=new MediaStream([...canvasStream.getVideoTracks(),...shared.getAudioTracks()]);
 const type=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));if(!type)throw Error("WebM recording is unsupported.");
 rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:3500000});recording=rec;const chunks=[];
 const finished=new Promise((resolve,reject)=>{rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>resolve(new Blob(chunks,{type:"video/webm"}));rec.onerror=e=>reject(e.error||Error("Recording failed"))});
 shared.getVideoTracks()[0]?.addEventListener("ended",()=>{player.stop();if(rec.state==="recording")rec.stop()},{once:true});
 const completePromise=player.play();rec.start(250);const complete=await completePromise;if(rec.state==="recording")rec.stop();const blob=await finished;if(complete&&blob.size){download(blob,"classroom-lesson.webm");status("WebM recorded. Check the downloaded file for audible narration.")}else status("Recording cancelled; no partial file saved.");
 }catch(e){status("Export: "+e.message);player.stop();if(rec?.state==="recording")rec.stop()}finally{recording=null;shared?.getTracks().forEach(t=>t.stop());canvasStream?.getTracks().forEach(t=>t.stop());setBusy(false)}};
try{const saved=localStorage.getItem(key);if(saved)setProject(JSON.parse(saved));else await demo("en")}catch(e){await demo("en")}

fetch("/api/health",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Local server unavailable");return r.json()}).then(q=>{$("localStatus").textContent=q.app==="classroom-local"?"Local server connected — voice cloning not installed yet.":"Unexpected server";}).catch(()=>{$("localStatus").textContent="Local server not connected. Start using the Windows launcher.";});
