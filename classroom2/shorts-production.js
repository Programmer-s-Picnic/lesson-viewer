import {Player,validate,STUDIO_PRESETS,findStudioVoice,studioVoiceChoices,AUTO_VOICE} from "./engine/player.js?v=voice43";
const $=id=>document.getElementById(id),api=window.shortsFactoryV2;
const canvas=$("v2Canvas"),c=canvas.getContext("2d"),native=document.createElement("canvas");
native.width=1280;native.height=720;
let snapshot=null,sceneIndex=0,sceneStart=0,started=0,elapsed=0,frame=0,busy=false,cancelled=false,rec=null,shared=null,videoStream=null,mix=null,downloadUrl=null,peak=0,lastTick="",meter=null,tickContext=null;
const status=t=>$("v2Status").textContent=t;
const voicesByLang={hi:{},en:{}};
class ShortsPlayer extends Player {
 async action(a,s,signal){
  if(a.factoryHold){const duration=Math.max(0,a.duration-(performance.now()-sceneStart)/1000);return super.action({action:"wait",duration},s,signal)}
  if(a.factoryTick){lastTick="";beep();return super.action(a,s,signal)}
  return super.action(a,s,signal);
 }
}
const player=new ShortsPlayer(native,status,i=>{if(i>=0){sceneIndex=i;sceneStart=performance.now();lastTick="";$("v2Scene").value=String(i);}});
function getVersion(){const p=api.getProject(),lang=api.getLanguage();if(!p||!p.versions?.[lang])throw Error("Build or import a Short first.");return {p,lang,v:p.versions[lang]}}
function isCode(s){return /(^|\n)\s*(?:for\s+\w+\s+in\b|while\s+|def\s+|print\s*\(|[a-zA-Z_]\w*\s*=)/m.test(s.visual)}
function hasCountdown(s){return Number(s.countdown)>0||/5\s*[.…·–—-]+\s*4\s*[.…·–—-]+\s*3/.test(s.visual)||/five seconds|पाँच seconds|पांच seconds/i.test(s.dialogue)}
function makeProject(snap){
 const {p,lang,v}=snap,locale=lang==="hi"?"hi-IN":"en-IN";
 const scenes=v.scenes.map((s,i)=>{
  const who=/anita|अनीता/i.test(s.speaker)?"anita":"champuter",d=Math.max(0,Math.min(600,Number(s.duration)||0)),count=hasCountdown(s)?Math.min(10,Math.max(1,Number(s.countdown)||5)):0;
  const actions=[{action:"camera",target:"wide",duration:0},{action:"clearMaterial"},{action:"speak",speaker:who,segments:[{speaker:who,text:s.dialogue.trim()||" ",style:who==="anita"?"question":"explain",gesture:"explain",rate:1.02,pitch:who==="anita"?1.07:1,volume:0.95,pauseAfter:0.1}]}];
  if(!s.dialogue.trim())actions.pop();
  for(let n=count;n>0;n--)actions.push({action:"wait",duration:1,label:String(n),factoryTick:true});
  actions.push({action:"wait",duration:d,factoryHold:true});
  return {id:"short-"+(i+1),title:s.heading||"Scene "+(i+1),type:"lesson",actions};
 });
 return validate({format:"lwc-classroom-project",version:1,project:{title:p.config.topic,channel:"Learn With Champak",language:locale,website:"https://www.learnwithchampak.live/",cast:["champuter","anita"]},classroom:{audience:false,anita:true,livingMotion:true,ambientSound:false},teacher:{character:"champuter",initialPosition:"center",renderRotation:true,cameraSafety:false},director:{enabled:false},branding:{enabled:false,intro:false,outro:false},speechProfile:{lang:locale,rate:1.02,pitch:1,volume:.95,lead:.05,hold:.05},voiceStudio:{mode:lang,strict:$("v2Strict").checked,presets:{[lang]:{teacher:{voice:$("v2Teacher").value||STUDIO_PRESETS[lang].teacher},female:{voice:$("v2Anita").value||STUDIO_PRESETS[lang].female}}}},scenes,export:{width:1080,height:1920,fps:30,captions:false,format:"webm"}});
}
function round(x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()}
function font(size,bold=false,mono=false){c.font=(bold?"700 ":"")+size+"px "+(mono?"Consolas, monospace":"system-ui, 'Nirmala UI', sans-serif")}
function wrap(text,width,size,bold=false,mono=false){
 font(size,bold,mono);let out=[];
 for(const source of String(text).split("\n")){
  if(!source){out.push("");continue}
  let line="";const words=source.match(/\s+|[^\s]+/g)||[];
  for(let word of words){
   if(line&&c.measureText(line+word).width>width){out.push(line.trimEnd());line=word.trimStart()}else line+=word;
   if(c.measureText(line).width>width){let piece="";for(const ch of Array.from(line)){if(piece&&c.measureText(piece+ch).width>width){out.push(piece);piece=ch}else piece+=ch}line=piece}
  }out.push(line.trimEnd());
 }return out;
}
function fitText(text,x,y,w,h,max,min,color,opts={}){
 let size=max,lines,step;do{lines=wrap(text,w,size,!!opts.bold,!!opts.mono);step=size*1.28;if(lines.length*step<=h||size<=min)break;size-=2}while(true);
 font(size,!!opts.bold,!!opts.mono);c.textBaseline="top";c.textAlign=opts.align||"left";c.fillStyle=color;
 const available=Math.max(1,Math.floor(h/step)),shown=lines.slice(0,available);
 if(lines.length>available)shown[available-1]=shown[available-1].slice(0,-1)+"…";
 shown.forEach((line,i)=>{if(opts.highlight===i){round(x-12,y+i*step-3,w+24,step,9,"#2e527b");c.fillStyle="#ffdf91"}else c.fillStyle=color;c.fillText(line,x,y+i*step)});
 c.textAlign="left";return size;
}
function paint(){
 const s=snapshot?.v.scenes[sceneIndex],W=1080,H=1920;
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,"#102b49");g.addColorStop(1,"#071725");c.fillStyle=g;c.fillRect(0,0,W,H);
 round(48,42,984,8,4,"#efc468");font(34,true);c.textBaseline="top";c.fillStyle="#f4d28a";c.fillText("LEARN WITH CHAMPAK",58,77);
 font(25);c.fillStyle="#a8c8e8";c.textAlign="right";c.fillText("PROGRAMMER’S PICNIC",1020,85);c.textAlign="left";
 if(!s){fitText("Shorts Factory 2.0\nBuild or import a Short",70,300,940,600,76,40,"#fff",{bold:true});return}
 const time=busy?Math.max(0,(performance.now()-sceneStart)/1000):0,code=isCode(s),count=/^[1-9][0-9]?$/.test(player.state.message||"")&&hasCountdown(s)?player.state.message:"";
 fitText(s.heading,65,150,950,230,78,40,"#fff",{bold:true});
 const large=$("v2Layout").value==="visual"||code||count;
 const talking=player.state.speaking;
 const boxY=390,boxH=large?(talking?510:380):710,boxW=950,boxX=65;
 round(boxX-5,boxY-5,boxW+10,boxH+10,22,"#48759d");c.save();c.beginPath();c.roundRect(boxX,boxY,boxW,boxH,18);c.clip();
 // Preserve both original animated characters; crop the native classroom, not the figures.
 const cropH=large?(talking?390:330):450,cropW=cropH*boxW/boxH,sy=large?240:220,sx=725-cropW/2;
 c.drawImage(native,sx,sy,cropW,cropH,boxX,boxY,boxW,boxH);c.restore();
 const visualY=boxY+boxH+28,visualH=1560-visualY;
 round(65,visualY,950,visualH,24,"#112b45");
 let visual=String(s.visual||"").replace(/\n?\s*5\s*[.…·–—-]+\s*4\s*[.…·–—-]+\s*3\s*[.…·–—-]+\s*2\s*[.…·–—-]+\s*1\s*$/,"");
 if(count){
  fitText(visual,95,visualY+34,890,Math.max(80,visualH-240),54,30,"#e7f4ff",{bold:true});
  c.fillStyle="#f2cb73";c.textAlign="center";font(150,true);c.fillText(count,540,visualY+visualH-195);c.textAlign="left";
 }else{
  const max=code?49:66,hi=code&&busy?Math.floor(time/1.25)%Math.max(1,visual.split("\n").filter(Boolean).length):-1;
  fitText(visual,95,visualY+38,890,Math.max(70,visualH-72),max,23,code?"#d6f2ff":"#ecf6ff",{bold:!code,mono:code,highlight:hi});
 }
 const speaker=s.speaker||"Champuter";font(32,true);c.fillStyle="#ffdf91";c.fillText(speaker.toUpperCase(),65,1592);
 const cap=$("v2Captions").checked?(player.state.caption||s.dialogue):"";
 if(cap)fitText(cap,65,1643,950,155,42,27,"#fff",{bold:false});
 round(65,1820,950,9,4,"#33536f");
 const progress=busy?Math.min(1,(sceneIndex+Math.min(1,time/Math.max(1,s.duration)))/snapshot.v.scenes.length):(sceneIndex+1)/snapshot.v.scenes.length;
 round(65,1820,Math.max(8,950*progress),9,4,"#f2cb73");
 font(27,true);c.fillStyle="#b8d6ef";c.fillText("www.learnwithchampak.live",65,1853);
 c.textAlign="right";c.fillText((sceneIndex+1)+" / "+snapshot.v.scenes.length,1015,1853);c.textAlign="left";
 const branding=globalThis.LWCBranding;
 if(branding)branding.draw(c,elapsed,branding.segmentPhase(sceneIndex,snapshot.v.scenes.length,time,Number(s.duration)||1));
}
function syncVoiceSelectors(lang){
 const defaults=STUDIO_PRESETS[lang],voices=globalThis.speechSynthesis?.getVoices()||[];
 for(const [id,role] of [["v2Teacher","teacher"],["v2Anita","female"]]){
  const el=$(id),available=voices.filter(v=>v.lang.split("-")[0]===lang),preferred=defaults[role],fallback=studioVoiceChoices(voices,{voice:preferred,lang:defaults.lang,studioRole:role,strict:false})[0],generic=available.find(v=>role==="female"?/female|woman|zira|heera|neerja|swara/i.test(v.name):/male|man|david|ravi|madhur/i.test(v.name)&&!/female/i.test(v.name))||available[role==="female"&&available.length>1?1:0],chosen=voicesByLang[lang][role]||fallback?.name||generic?.name||preferred;
  el.replaceChildren(new Option(defaults[role]+(findStudioVoice(voices,defaults[role],defaults.lang)?" — available":" — preferred"),defaults[role]));
  for(const v of voices.filter(v=>v.lang.split("-")[0]===lang))if(v.name!==defaults[role])el.add(new Option(v.name,v.name));
  if(![...el.options].some(o=>o.value===chosen))el.add(new Option(chosen+" — unavailable",chosen));el.value=chosen;
  el.onchange=()=>{voicesByLang[lang][role]=el.value;voiceHint(lang)};
 }voiceHint(lang);
}
function voiceHint(lang){
 const voices=globalThis.speechSynthesis?.getVoices()||[],locale=STUDIO_PRESETS[lang].lang;
 const info=[["v2Teacher","teacher","Champuter"],["v2Anita","female","Anita"]].map(([id,role,name])=>{
 const chosen=findStudioVoice(voices,$(id).value,locale),fallback=studioVoiceChoices(voices,{voice:$(id).value,lang:locale,studioRole:role,strict:$("v2Strict").checked})[0];
 return name+": "+(chosen?.name||fallback?.name||"preferred voice not found");
 });$("v2VoiceHint").textContent=info.join(" • ");
}
function refresh(){
 if(busy)return;
 try{snapshot=getVersion();sceneIndex=0;for(const o of $("v2Language").options)o.disabled=!snapshot.p.versions[o.value];$("v2Language").value=snapshot.lang;syncVoiceSelectors(snapshot.lang);$("v2Scene").replaceChildren(...snapshot.v.scenes.map((s,i)=>new Option((i+1)+". "+s.heading,String(i))));$("v2Plan").textContent=snapshot.v.language+" · planned "+snapshot.p.duration+" s · "+snapshot.v.scenes.length+" scenes";player.setProject(makeProject(snapshot));paint()}catch(e){status(e.message)}
}
function loop(){if(!busy)return;elapsed=(performance.now()-started)/1000;paint();$("v2Elapsed").textContent=elapsed.toFixed(1)+" s";
 if(meter){const samples=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(samples);for(const x of samples)peak=Math.max(peak,Math.abs(x));$("v2Level").value=Math.min(1,peak*4)}
 frame=requestAnimationFrame(loop)}
function beep(){if(!$("v2Effects").checked)return;const ctx=mix?.ctx||tickContext;if(!ctx||ctx.state!=="running")return;try{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=790;g.gain.setValueAtTime(.075,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09);o.connect(g);g.connect(mix?.destination||ctx.destination);o.start();o.stop(ctx.currentTime+.10)}catch{}}
function setBusy(v){busy=v;document.querySelector("main").inert=v;for(const el of $("v2Controls").querySelectorAll("button,select,input"))if(!["v2Stop","v2Full"].includes(el.id))el.disabled=v;$("v2Stop").disabled=!v}
function clearDownload(){if(downloadUrl)URL.revokeObjectURL(downloadUrl);downloadUrl=null;$("v2Download").hidden=true;$("v2Playback").hidden=true;$("v2Playback").removeAttribute("src");$("v2Playback").load()}
function prepare(){
 snapshot=JSON.parse(JSON.stringify(getVersion()));const lesson=makeProject(snapshot);
 sceneIndex=0;elapsed=0;peak=0;$("v2Level").value=0;player.setProject(lesson);return lesson;
}
function checkVoices(){if(!globalThis.speechSynthesis)throw Error("Browser narration is unavailable.");const lang=snapshot.lang,vs=speechSynthesis.getVoices(),locale=STUDIO_PRESETS[lang].lang,strict=$("v2Strict").checked;if(vs.length&&[["v2Teacher","teacher"],["v2Anita","female"]].some(([id,role])=>!studioVoiceChoices(vs,{voice:$(id).value,lang:locale,studioRole:role,strict}).length))throw Error("A narration voice is unavailable. Select an installed "+locale+" voice for each character.")}
async function preview(only=false){
 if(busy)return;try{const wanted=Number($("v2Scene").value)||0;prepare();checkVoices();setBusy(true);cancelled=false;const AC=window.AudioContext||window.webkitAudioContext;if(AC){tickContext=new AC();await tickContext.resume().catch(()=>{})}if(cancelled)return;started=sceneStart=performance.now();sceneIndex=only?wanted:0;loop();const ok=await player.play(only?{sceneIndex:wanted}:{});if(ok)status("Preview complete · "+elapsed.toFixed(1)+" seconds. "+(player.speechFallbacks.size?"Voice fallback: "+[...player.speechFallbacks].join(", "):""))}catch(e){status("Preview: "+e.message)}finally{cancelAnimationFrame(frame);tickContext?.close().catch(()=>{});tickContext=null;setBusy(false);paint()}
}
function chooseMime(){const options=$("v2Format").value==="mp4"?["video/mp4;codecs=avc1.42001f,mp4a.40.2","video/mp4"]:["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];return options.find(t=>MediaRecorder.isTypeSupported(t))}
async function record(){
 if(busy)return;let localRec=null,finished=null;cancelled=false;
 try{
  if(!navigator.mediaDevices?.getDisplayMedia||!globalThis.MediaRecorder||!canvas.captureStream)throw Error("Use desktop Chrome or Edge on HTTPS for narrated recording.");
  const mime=chooseMime();if(!mime)throw Error("Selected video format not supported by this browser. Choose WebM.");
  prepare();checkVoices();clearDownload();setBusy(true);status("In the sharing dialog, select a source that captures browser/system speech and enable Share audio. Then return here.");
  shared=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true,systemAudio:"include"});
  if(cancelled)return;if(!shared.getAudioTracks().length)throw Error("No shared audio track. Cancelled to avoid a silent video.");
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio is unavailable; cannot check narration.");
  const ctx=new AC();mix={ctx,destination:ctx.createMediaStreamDestination()};await ctx.resume();const input=ctx.createMediaStreamSource(new MediaStream(shared.getAudioTracks()));meter=ctx.createAnalyser();meter.fftSize=1024;input.connect(meter);meter.connect(mix.destination);
  videoStream=canvas.captureStream(30);const output=new MediaStream([...videoStream.getVideoTracks(),...mix.destination.stream.getAudioTracks()]);
  localRec=new MediaRecorder(output,{mimeType:mime,videoBitsPerSecond:6000000,audioBitsPerSecond:128000});rec=localRec;const chunks=[];
  finished=new Promise((resolve,reject)=>{localRec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};localRec.onstop=()=>resolve(new Blob(chunks,{type:localRec.mimeType||mime}));localRec.onerror=e=>reject(e.error||Error("MediaRecorder failed"))});finished.catch(()=>{});
  const end=()=>{cancelled=true;player.stop();if(localRec.state!=="inactive")localRec.stop()};
  for(const track of shared.getTracks())track.addEventListener("ended",end,{once:true});
  if(cancelled)return;sceneIndex=0;started=sceneStart=performance.now();paint();localRec.start(250);loop();const ok=await player.play();if(localRec.state!=="inactive")localRec.stop();const blob=await finished;
  if(cancelled||!ok){status("Recording cancelled; no partial video saved.");return}
  if(!blob.size)throw Error("The recording is empty.");
  if(peak<.002)throw Error("No audible shared signal detected. Retry using a source that captures speech. On Windows, try Entire Screen with system audio enabled.");
  downloadUrl=URL.createObjectURL(blob);const ext=mime.startsWith("video/mp4")?"mp4":"webm",slug=snapshot.p.config.topic.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"short";
  $("v2Download").href=downloadUrl;$("v2Download").download=slug+"-"+snapshot.lang+"."+ext;$("v2Download").hidden=false;$("v2Playback").src=downloadUrl;$("v2Playback").hidden=false;
  status("Recording complete · "+elapsed.toFixed(1)+" s · "+(blob.size/1048576).toFixed(1)+" MB. Play the recording to confirm narration, then download. "+(player.speechFallbacks.size?"Voice fallback was used.":""));
 }catch(e){player.stop();if(localRec&&localRec.state!=="inactive")localRec.stop();status(cancelled?"Recording cancelled.":"Recording: "+e.message)}
 finally{cancelAnimationFrame(frame);rec=null;shared?.getTracks().forEach(t=>t.stop());videoStream?.getTracks().forEach(t=>t.stop());mix?.destination.stream.getTracks().forEach(t=>t.stop());await mix?.ctx.close().catch(()=>{});shared=null;videoStream=null;mix=null;meter=null;setBusy(false);paint()}
}
$("v2Preview").onclick=()=>preview(false);$("v2PreviewScene").onclick=()=>preview(true);$("v2Record").onclick=record;
$("v2Stop").onclick=()=>{cancelled=true;player.stop();if(rec&&rec.state!=="inactive")rec.stop();status("Stopping…")};
$("v2Full").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await canvas.requestFullscreen()}catch(e){status(e.message)}};
$("v2Scene").onchange=()=>{if(!busy){sceneIndex=Number($("v2Scene").value);paint()}};
$("v2Layout").onchange=$("v2Captions").onchange=()=>paint();
$("v2Strict").onchange=()=>{if(snapshot)voiceHint(snapshot.lang)};
$("v2Sample").onchange=async()=>{if(busy||!$("v2Sample").value)return;try{const r=await fetch("shorts/"+$("v2Sample").value+".json",{cache:"no-store"});if(!r.ok)throw Error("Sample not found");api.loadProject(await r.json());refresh();status("Sample loaded. Choose language and preview or record.")}catch(e){status(e.message)}};
$("v2Refresh").onclick=refresh;$("v2Language").onchange=()=>api.setLanguage($("v2Language").value);
window.addEventListener("shorts-factory-change",refresh);globalThis.speechSynthesis?.addEventListener("voiceschanged",()=>{if(!busy&&snapshot)syncVoiceSelectors(snapshot.lang)});
window.addEventListener("pagehide",()=>{player.stop();shared?.getTracks().forEach(t=>t.stop());if(downloadUrl)URL.revokeObjectURL(downloadUrl)});
if(globalThis.MediaRecorder&&!MediaRecorder.isTypeSupported("video/mp4")&&!MediaRecorder.isTypeSupported("video/mp4;codecs=avc1.42001f,mp4a.40.2"))$("v2Format").querySelector('option[value="mp4"]').disabled=true;
refresh();
