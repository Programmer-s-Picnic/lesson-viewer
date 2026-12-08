import {Player,validate,voiceSettings,DEFAULT_VOICE,AUTO_VOICE,findMadhur,isMadhurDefault,resolveVoice,studioConfig,findStudioVoice,STUDIO_PRESETS,studioVoiceChoices,studioRole} from "./engine/player.js?v=voice43";
const $=id=>document.getElementById(id),status=m=>$("status").textContent=m;
const player=new Player($("canvas"),status,i=>{[...$("scenes").children].forEach((el,n)=>el.classList.toggle("active",n===i));if(i>=0&&i<$("sceneSelect").options.length)$("sceneSelect").value=String(i);});
let project,busy=false,recording=null;
const key="lwc-classroom2-v1",studioKey="lwc-classroom2-voice-preferences-v1";
function loadVoicePreferences(){try{return JSON.parse(localStorage.getItem(studioKey)||"{}")||{}}catch(e){return {}}}
function storeVoicePreferences(){try{localStorage.setItem(studioKey,JSON.stringify({presets:project.voiceStudio.presets||{},strict:project.voiceStudio.strict===true}))}catch(e){}}
function saveLocal(){try{localStorage.setItem(key,JSON.stringify(project))}catch(e){status("Autosave unavailable; save JSON manually.")}}
function voices(){const select=$("voice"),chosen=voiceSettings(project||{}).voice,available=globalThis.speechSynthesis?.getVoices()||[],madhur=findMadhur(available);select.replaceChildren(new Option(madhur?madhur.name+" ("+madhur.lang+")":DEFAULT_VOICE+" (unavailable; Hindi fallback)",DEFAULT_VOICE),new Option("Automatic language voice",AUTO_VOICE));for(const v of available)if(v!==madhur&&v.name!==DEFAULT_VOICE)select.add(new Option(v.name+" ("+v.lang+")",v.name));if(chosen!==DEFAULT_VOICE&&chosen!==AUTO_VOICE&&![...select.options].some(o=>o.value===chosen)){const actual=available.find(v=>v.voiceURI===chosen);select.add(new Option(actual?actual.name+" ("+actual.lang+")":chosen+" (unavailable; language fallback)",chosen));}select.value=chosen;if(isMadhurDefault(chosen))$("lang").value="hi-IN";}
function setProject(p){validate(p);if(!p.voiceStudio)p.voiceStudio={...loadVoicePreferences(),mode:"auto"};project=p;player.setProject(p);const q=voiceSettings(p);voices();for(const k of ["lang","rate","pitch","volume"])$(k).value=q[k];$("sceneSelect").replaceChildren(...p.scenes.map((s,i)=>new Option((i+1)+". "+(s.title||s.type||"Scene"),String(i))));$("scenes").replaceChildren(...p.scenes.map((s,i)=>{const li=document.createElement("li"),btn=document.createElement("button");btn.type="button";btn.className="sceneLink";btn.textContent=s.title||s.type||"Scene";btn.title="Preview only this scene";btn.onclick=()=>{if(!busy){$("sceneSelect").value=String(i);previewScene(i);}};li.append(btn);return li}));renderVoiceStudio();$("json").value=JSON.stringify(p,null,2);saveLocal();status("Ready: "+(p.project?.title||"Classroom lesson")+(JSON.stringify(p).length>2000000?" — large illustrated project; save JSON manually for backup.":""))}
function setBusy(value){busy=value;for(const id of ["play","helloEnglish","helloHinglish","helloReel","characterDemoEnglish","characterDemoHinglish","testDirector","testNamashkar","testMotion","testBrand","export","english","hindi","open","apply","orientation","testVoice","voice","lang","rate","pitch","volume","save","sceneSelect","previewScene"])$(id).disabled=value;$("json").readOnly=value;for(const btn of $("scenes").querySelectorAll("button"))btn.disabled=value;for(const el of $("voiceStudio").querySelectorAll("button,select,input"))el.disabled=value}
async function demo(lang){try{const r=await fetch("samples/addition-"+lang+".json?v=hybrid38",{cache:"no-store"});if(!r.ok)throw Error("Sample not found");setProject(await r.json())}catch(e){status(e.message)}}
function syncVoice(event){if(!project)return;const chosen=$("voice").value;if(isMadhurDefault(chosen))$("lang").value="hi-IN";else if(event?.target?.id==="voice"&&chosen!==AUTO_VOICE){const available=globalThis.speechSynthesis?.getVoices()||[],v=available.find(v=>v.name===chosen||v.voiceURI===chosen);if(v&&[...$("lang").options].some(o=>o.value===v.lang))$("lang").value=v.lang;}project.speechProfile={...project.speechProfile,voice:chosen,lang:$("lang").value,rate:Number($("rate").value),pitch:Number($("pitch").value),volume:Number($("volume").value)};$("json").value=JSON.stringify(project,null,2);saveLocal()}
function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
for(const [id,lang] of [["helloEnglish","english"],["helloHinglish","hinglish"],["helloReel","reel"]])$(id).onclick=async()=>{if(busy)return;try{const r=await fetch("samples/hello-world-"+lang+".json?v=feet42b",{cache:"no-store"});if(!r.ok)throw Error("Hello World lesson unavailable");setProject(await r.json())}catch(e){status(e.message)}};
for(const [id,file] of [["characterDemoEnglish","demo.json"],["characterDemoHinglish","demo-hinglish.json"]])$(id).onclick=async()=>{if(busy)return;try{const r=await fetch(file+"?v=20261208",{cache:"no-store"});if(!r.ok)throw Error("Character demo unavailable");setProject(await r.json())}catch(e){status(e.message)}};
$("testDirector").onclick=async()=>{try{const r=await fetch("samples/classroom21-test.json?v=hybrid38",{cache:"no-store"});if(!r.ok)throw Error("Diagnostic unavailable");setProject(await r.json());}catch(e){status(e.message)}};
$("english").onclick=()=>demo("en");$("hindi").onclick=()=>demo("hi");
$("open").onchange=async e=>{try{if(e.target.files[0])setProject(JSON.parse(await e.target.files[0].text()))}catch(err){status("JSON error: "+err.message)}finally{e.target.value=""}};
$("apply").onclick=()=>{try{setProject(JSON.parse($("json").value))}catch(e){status("JSON error: "+e.message)}};
$("save").onclick=()=>{if(project)download(new Blob([JSON.stringify(project,null,2)],{type:"application/json"}),"classroom-lesson.json")};
for(const k of ["voice","lang","rate","pitch","volume"])$(k).onchange=syncVoice;
globalThis.speechSynthesis?.addEventListener("voiceschanged",()=>{voices();renderVoiceStudio()});
const roles=[["teacher","Champuter"],["female","Anita"],["guest","Anybody / male guest"]];
function lessonUsesGuest(p){const visit=(a,s)=>{if(!a)return false;if(a.parallel?.some(x=>visit(x,s)))return true;if(a.narration&&visit(a.narration,s))return true;if(a.action!=="speak")return false;return (a.segments||[a]).some(seg=>studioRole(s,a,seg,{...p.speechProfile,...p.voiceProfiles?.[s.voiceProfile],...p.voiceProfiles?.[a.voiceProfile],...p.voiceProfiles?.[seg.voiceProfile],...a,...seg})==="guest");};return (p.scenes||[]).some(s=>s.actions?.some(a=>visit(a,s)));}
function saveStudio(){ storeVoicePreferences();$("json").value=JSON.stringify(project,null,2);saveLocal();renderVoiceStudio(); }
function renderVoiceStudio(){
 if(!project)return;
 const cfg=studioConfig(project),available=globalThis.speechSynthesis?.getVoices()||[];
 $("voiceMode").value=cfg.mode;$("strictVoices").checked=cfg.strict;
 $("voiceLanguage").textContent=cfg.mode==="original"?"Original JSON voices":cfg.language==="hi"?"Hindi / Hinglish (hi-IN)":"English (India) (en-IN)";
 $("originalVoiceSettings").hidden=cfg.mode!=="original";$("studioRoles").hidden=cfg.mode==="original";$("testBoth").hidden=cfg.mode==="original";$("resetVoices").hidden=cfg.mode==="original";$("strictVoices").parentElement.hidden=cfg.mode==="original";
 if(cfg.mode==="original")return;
 const host=$("studioRoles");host.replaceChildren();
 for(const [role,label] of roles.filter(([role])=>role!=="guest"||lessonUsesGuest(project))){
  const q=cfg.roles[role],card=document.createElement("section");card.className="voiceCard";
  const title=document.createElement("strong");title.textContent=label;card.append(title);
  const select=document.createElement("select");select.setAttribute("aria-label",label+" voice");
  const actual=findStudioVoice(available,q.voice,cfg.lang);
  select.add(new Option("Automatic — recommended available voice",AUTO_VOICE));
  if(q.voice!==AUTO_VOICE)select.add(new Option(q.voice+(actual?" (available)":" (not detected)"),q.voice));
  for(const v of available.filter(v=>v.lang.toLowerCase().split("-")[0]===cfg.lang.split("-")[0]))if(v.name!==q.voice)select.add(new Option(v.name+" · "+v.lang,v.name));
  select.value=q.voice;select.onchange=()=>updateRole(role,"voice",select.value);card.append(select);
  const hint=document.createElement("small");hint.className=actual?"voiceOk":"voiceWarn";
  const choices=studioVoiceChoices(available,{voice:q.voice,lang:cfg.lang,studioRole:role,strict:cfg.strict});
  hint.textContent=actual?"Ready: "+actual.name:choices.length?(q.voice===AUTO_VOICE?"Automatic: ":"Fallback: ")+choices[0].name:"Not available — choose an installed voice";if(choices.length&&q.voice===AUTO_VOICE)hint.className="voiceOk";card.append(hint);
  const fields=document.createElement("div");fields.className="fields voiceFields";
  for(const [k,caption,min,max,step] of [["speed","Speed ×",.65,1.5,.05],["pitch","Pitch offset",-.5,.5,.05],["volume","Volume ×",0,1,.05]]){
   const lab=document.createElement("label");lab.textContent=caption;const input=document.createElement("input");input.type="number";input.min=min;input.max=max;input.step=step;input.value=q[k];input.onchange=()=>updateRole(role,k,Number(input.value));lab.append(input);fields.append(lab);
  }
  card.append(fields);
  const test=document.createElement("button");test.type="button";test.textContent="▶ Test "+label;test.onclick=()=>testStudio(role);card.append(test);host.append(card);
 }
 for(const el of host.querySelectorAll("button,select,input"))el.disabled=busy;
}
function updateRole(role,k,value){if(!project||busy)return;const cfg=studioConfig(project),s=project.voiceStudio;s.presets??={};s.presets[cfg.language]??={};s.presets[cfg.language][role]={...cfg.roles[role],[k]:value};saveStudio();}
$("voiceMode").onchange=()=>{if(!project||busy)return;project.voiceStudio.mode=$("voiceMode").value;saveStudio()};
$("strictVoices").onchange=()=>{if(!project||busy)return;project.voiceStudio.strict=$("strictVoices").checked;saveStudio()};
$("refreshVoices").onclick=()=>{voices();renderVoiceStudio();status("Voice list refreshed.")};
$("resetVoices").onclick=()=>{if(!project||busy)return;const cfg=studioConfig(project);if(project.voiceStudio.presets)delete project.voiceStudio.presets[cfg.language];saveStudio();status("Current language voice defaults restored.")};
async function testStudio(role){
 if(!project||busy)return;setBusy(true);const cfg=studioConfig(project),c=new AbortController();player.controller=c;player.speechFallbacks.clear();player.failedSpeechVoices.clear();let frame;
 const tick=()=>{if(!c.signal.aborted&&player.controller===c){player.render();frame=requestAnimationFrame(tick)}};frame=requestAnimationFrame(tick);
 const speaker=role==="teacher"?"Champuter":role==="female"?"Anita":"Anybody";
 const line=(cfg.language==="hi"?(role==="female"?"नमस्कार! मैं अनीता हूँ। चलिए, आज कुछ नया सीखते हैं।":role==="guest"?"नमस्कार! मेरे पास एक सवाल है।":"नमस्कार! लर्न विद चंपक में आपका स्वागत है।"):(role==="female"?"Hello! I am Anita. Let's discover something new today.":role==="guest"?"Hello! I have a question for you.":"Welcome to Learn With Champak. Understand the problem, then write the code."))+(cfg.language==="hi"?" आज हम VS Code में Python चलाएँगे।":" Today we will run Python in VS Code.");
 try{player.selectActor?.(speaker);await player.speak(line,voiceSettings(project,{}, {speaker}),c.signal);status("Voice test complete."+(player.speechFallbacks.size?" Fallback: "+[...player.speechFallbacks].join(", "):""));return true}
 catch(e){status(c.signal.aborted?"Voice test stopped.":"Voice test: "+e.message);return false}finally{cancelAnimationFrame(frame);if(player.controller===c)player.controller=null;player.render();setBusy(false);}
}
$("testBoth").onclick=async()=>{if(!project||busy||studioConfig(project).mode==="original")return;if(await testStudio("teacher"))await testStudio("female");};

$("testVoice").onclick=async()=>{if(!project||busy)return;setBusy(true);const c=new AbortController();player.controller=c;player.failedSpeechVoices.clear();player.speechFallbacks.clear();let frame;const tick=()=>{if(!c.signal.aborted&&player.controller===c){player.render();frame=requestAnimationFrame(tick)}};frame=requestAnimationFrame(tick);try{await player.speak($("lang").value==="hi-IN"?"लर्न विद चंपक में आपका स्वागत है। आज हम VS Code में Python चलाएँगे।":"Welcome to Learn With Champak. Today we will run Python in VS Code.",voiceSettings(project),c.signal);status("Voice test complete.")}catch(e){status(e.message)}finally{cancelAnimationFrame(frame);if(player.controller===c)player.controller=null;player.render();setBusy(false)}};
$("testNamashkar").onclick=async()=>{if(!project||busy)return;setBusy(true);const original=player.project;try{player.setProject({...project,branding:{enabled:false},scenes:[{title:"Namashkar test",actions:[{action:"camera",target:"wide"},{action:"walk",target:"center",duration:.4},{action:"namashkar",duration:5}]}]});await player.play();status("Namashkar test complete.")}catch(e){status(e.message)}finally{player.setProject(original);setBusy(false)}};
$("testMotion").onclick=async()=>{if(!project||busy)return;setBusy(true);const original=player.project;try{const actions=[{action:"camera",target:"wide"},{action:"wait",duration:4},{action:"walk",actor:"champuter",target:"whiteboard",duration:2},{action:"turn",actor:"champuter",target:"camera"},{action:"wait",duration:2},{action:"walk",actor:"anita",target:"computer",duration:2.5},{action:"turn",actor:"anita",target:"camera"},{action:"wait",duration:3},{action:"walk",actor:"anita",target:"screen",duration:2},{action:"turn",actor:"anita",target:"camera"},{action:"walk",actor:"champuter",target:"center",duration:2},{action:"wait",duration:4}];player.setProject({...project,classroom:{...project.classroom,anita:true,livingMotion:true},branding:{enabled:false},director:{enabled:false},scenes:[{title:"Two-character stance and walking diagnostic",actions}]});await player.play();status("Two-character movement test complete.")}catch(e){status(e.message)}finally{player.setProject(original);setBusy(false)}};
$("testBrand").onclick=async()=>{if(!project||busy)return;setBusy(true);const original=player.project;try{player.setProject({...project,branding:{...project.branding,enabled:false},scenes:[{title:"Brand preview",actions:[{action:"intro"},{action:"outro"}]}]});await player.play();}catch(e){status(e.message)}finally{player.setProject(original);setBusy(false)}};
$("orientation").onchange=()=>player.resize($("orientation").value==="portrait");
async function previewScene(index=Number($("sceneSelect").value)){if(!project||busy)return;setBusy(true);try{await player.play({sceneIndex:index})}catch(e){status("Preview: "+e.message)}finally{setBusy(false)}}
$("sceneSelect").onchange=()=>previewScene();$("previewScene").onclick=()=>previewScene();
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
 rec.start(250);const complete=await player.play();if(rec.state==="recording")rec.stop();const blob=await finished;if(complete&&blob.size){download(blob,"classroom-lesson.webm");status("WebM recorded. "+(player.speechFallbacks.size?"Voice fallback used: "+[...player.speechFallbacks].join(", ")+". ":"")+"Check the downloaded file for audible narration.")}else status("Recording cancelled; no partial file saved.");
 }catch(e){status("Export: "+e.message);player.stop();if(rec?.state==="recording")rec.stop()}finally{recording=null;shared?.getTracks().forEach(t=>t.stop());canvasStream?.getTracks().forEach(t=>t.stop());setBusy(false)}};
async function defaultHello(){try{const r=await fetch("samples/hello-world-english.json?v=feet42b",{cache:"no-store"});if(!r.ok)throw Error("Default lesson unavailable");setProject(await r.json())}catch(e){await demo("en")}}try{const saved=localStorage.getItem(key);if(saved)setProject(JSON.parse(saved));else await defaultHello()}catch(e){await defaultHello()}
