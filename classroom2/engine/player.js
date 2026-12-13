import {pythonRuns,preparePython,runSignature} from "./python-lab.js?v=23.1";
import {openingInfo,PlaybackClock,cloneState,layouts,actionSpeech} from "./production-v22.js?v=23";
import {focusTarget,readingSeconds,speakerFrame,expressive,pronunciation,BackgroundMusic,validateDiagram} from "./production-v2.js?v=2";
import {validateAlgorithmStep} from "./algorithm.js?v=voices37";
import {lettering,chunks,writingX,writingGrip,writingReach,writingStation,writingBatches} from "./handwriting.js?v=voices37";
import {locate,strokePaths,partialPath,gestureFor,shot,teachingPosition,contentShot,directScene} from "./director.js?v=voices37";
import {visemes} from "./lipsync.js?v=voices37";
import {travel} from "./rig.js?v=voices37";
import {fresh,zones,cameraRect,draw} from "./renderer.js?v=23";
export const actions=new Set(["camera","enter","walk","speak","write","underline","erase","type","click","run","point","gesture","face","wait","showText","namashkar","turn","showMaterial","clearMaterial","drawDiagram","highlight","intro","outro","algorithmStep","playClip","diagramStep","pythonRun","pythonView"]);
export function validate(p){
 if(!p||p.format!=="lwc-classroom-project"||p.version!==1||!Array.isArray(p.scenes)||!p.scenes.length)throw Error("Expected classroom project version 1 with scenes.");
 if(p.classroom?.audience===true)throw Error("Students/audience are not supported.");
 function check(a,depth=0){if(!a||typeof a!=="object"||depth>8)throw Error("Invalid action");if(a.parallel){if(!Array.isArray(a.parallel)||!a.parallel.length)throw Error("Empty parallel group");a.parallel.forEach(b=>check(b,depth+1));return}if(!actions.has(a.action))throw Error("Unsupported action: "+a.action);if(a.action==="algorithmStep")validateAlgorithmStep(a);if(a.action==="diagramStep")validateDiagram(a);if(a.action==="playClip"){if(typeof a.asset!=="string"||!/^data:video\/(mp4|webm);base64,/i.test(p.assets?.[a.asset]||""))throw Error("Missing embedded video: "+a.asset);if(!Number.isFinite(a.duration)||a.duration<=0||a.duration>600)throw Error("Invalid clip duration");if(a.narration){if(a.narration.action!=="speak")throw Error("Clip narration must be a speak action");check(a.narration,depth+1);}}if(a.action==="drawDiagram"&&(!Array.isArray(a.commands)||!a.commands.length||a.commands.some(c=>!["box","line","arrow","text"].includes(c.kind)||!Number.isFinite(c.x)||!Number.isFinite(c.y)||c.x<0||c.x>1||c.y<0||c.y>1||(c.kind==="box"&&(!Number.isFinite(c.w)||!Number.isFinite(c.h)||c.w<=0||c.h<=0||c.x+c.w>1||c.y+c.h>1))||(["line","arrow"].includes(c.kind)&&(!Number.isFinite(c.x2)||!Number.isFinite(c.y2)||c.x2<0||c.x2>1||c.y2<0||c.y2>1))||(c.kind==="text"&&typeof c.text!=="string"))))throw Error("Invalid diagram commands");if(a.duration!=null&&(!Number.isFinite(a.duration)||a.duration<0||a.duration>600))throw Error("Invalid action duration");if(["walk","enter"].includes(a.action)&&!Object.hasOwn(zones,a.target))throw Error("Unknown movement target: "+a.target);if(a.action==="speak"&&!a.text&&(!Array.isArray(a.segments)||!a.segments.length||a.segments.some(s=>typeof s.text!=="string"||!s.text.trim())))throw Error("Speech text required");if(["write","type","showText"].includes(a.action)&&typeof a.text!=="string")throw Error("Text required for "+a.action);}
 p.scenes.forEach(s=>{if(!s||!Array.isArray(s.actions))throw Error("Scene actions required");s.actions.forEach(a=>check(a))});pythonRuns(p);return p;
}
const clamp=(v,d,min,max)=>v!=null&&v!==""&&Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d;
export const DEFAULT_VOICE="Microsoft मधुर Online (Natural) - Hindi (India)";
export const AUTO_VOICE="__auto__";
const norm=v=>String(v??"").normalize("NFC").trim().toLowerCase();
export function isMadhurDefault(requested){
 const n=norm(requested);
 return !n||n==="microsoft madhur"||n===norm(DEFAULT_VOICE);
}
export function findMadhur(voices){
 const exact=voices.find(v=>norm(v.name)===norm(DEFAULT_VOICE)||norm(v.voiceURI)===norm(DEFAULT_VOICE));
 if(exact)return exact;
 const matches=voices.filter(v=>/microsoft/i.test(v.name)&&/madhur|मधुर/i.test(v.name)&&/^hi(?:-|$)/i.test(v.lang));
 return matches.find(v=>/natural/i.test(v.name)&&/online/i.test(v.name))||matches.find(v=>/natural/i.test(v.name))||matches[0]||null;
}
export function resolveVoice(voices,requested,lang){
 const preferred=isMadhurDefault(requested),name=norm(requested),locale=norm(preferred?"hi-IN":lang||"en-IN");
 if(preferred){const v=findMadhur(voices);if(v)return v;}
 else if(name!==AUTO_VOICE){const v=voices.find(v=>norm(v.name)===name||norm(v.voiceURI)===name);if(v)return v;}
 return voices.find(v=>norm(v.lang)===locale)||voices.find(v=>norm(v.lang).split("-")[0]===locale.split("-")[0])||null;
}


export const STUDIO_PRESETS={
 hi:{lang:"hi-IN",teacher:"Microsoft मधुर Online (Natural) - Hindi (India)",female:"Microsoft स्वरा Online (Natural) - Hindi (India)",guest:AUTO_VOICE},
 en:{lang:"en-IN",teacher:"Microsoft Ravi",female:"Microsoft Neerja Online (Natural) - English (India)",guest:AUTO_VOICE}
};
const studioRoles=["teacher","female","guest"];
const voiceAliases=[
 [/madhur|मधुर/i,"hi-IN"],[/swara|स्वरा/i,"hi-IN"],[/hemant|हेमंत/i,"hi-IN"],[/kalpana|कल्पना/i,"hi-IN"],
 [/ravi|रवि/i,"en-IN"],[/neerja|नीरजा/i,"en-IN"],[/heera|हीरा/i,"en-IN"],[/prabhat|प्रभात/i,"en-IN"]
];
function aliasFor(v){return voiceAliases.find(([re])=>re.test(String(v||"")));}
export function findStudioVoice(voices,requested,lang){
 if(!requested||requested===AUTO_VOICE)return null;
 const n=norm(requested),locale=norm(lang),matchesLocale=v=>norm(v.lang).split("-")[0]===locale.split("-")[0];
 const exact=voices.find(v=>matchesLocale(v)&&(norm(v.name)===n||norm(v.voiceURI)===n));if(exact)return exact;
 const alias=aliasFor(requested);if(!alias)return null;
 const hits=voices.filter(v=>matchesLocale(v)&&/microsoft/i.test(v.name)&&alias[0].test(v.name));
 return hits.sort((a,b)=>Number(/natural/i.test(b.name))-Number(/natural/i.test(a.name))||Number(norm(b.lang)===locale)-Number(norm(a.lang)===locale))[0]||null;
}
export function lessonVoiceLanguage(p){
 const declared=norm(p.project?.language||p.language||"");
 if(/hinglish|hindi|^hi(?:-|$)|हिंदी|हिन्दी/.test(declared))return "hi";
 if(/english|^en(?:-|$)/.test(declared))return "en";
 let hindi=0,latin=0;
 function scan(a){if(a.parallel)a.parallel.forEach(scan);if(a.action==="speak")for(const seg of a.segments||[a]){const t=String(seg.text||"");hindi+=(t.match(/[\u0900-\u097f]/g)||[]).length;latin+=(t.match(/[a-z]/gi)||[]).length;}}
 for(const scene of p.scenes||[])for(const a of scene.actions||[])scan(a);
 if(hindi>0)return "hi";if(latin>0)return "en";return /^en/i.test(p.speechProfile?.lang||"")?"en":"hi";
}
export function studioConfig(p){
 const s=p.voiceStudio||{},mode=["auto","hi","en","original"].includes(s.mode)?s.mode:"auto";
 const language=mode==="hi"||mode==="en"?mode:lessonVoiceLanguage(p);
 const prefs=s.presets?.[language]||{},preset=STUDIO_PRESETS[language],roles={};
 for(const role of studioRoles){const q=prefs[role]||{};roles[role]={voice:q.voice||preset[role],speed:clamp(q.speed,1,.65,1.5),pitch:clamp(q.pitch,0,-.5,.5),volume:clamp(q.volume,1,0,1)};}
 return {mode,language,lang:preset.lang,roles,strict:s.strict===true};
}
export function studioRole(scene={},action={},segment={},merged={}){
 const who=norm(segment.speaker||segment.character||action.speaker||action.character||scene.speaker||segment.voiceProfile||action.voiceProfile||"");
 if(/anita|अनीता|अनिता|female|swara|स्वरा|neerja|heera/.test(who))return "female";
 if(/anybody|guest|अतिथि/.test(who))return "guest";
 if(/champuter|teacher|narrator|instructor/.test(who))return "teacher";
 if(/swara|स्वरा|neerja|heera|kalpana/i.test(merged.voice||""))return "female";
 if(/hemant|prabhat/i.test(merged.voice||""))return "guest";
 return "teacher";
}
export function studioVoiceChoices(voices,settings){
 const role=settings.studioRole||"teacher",lang=settings.lang;
 const chosen=findStudioVoice(voices,settings.voice,lang);
 const aliases=/^hi/i.test(lang)?{teacher:["Microsoft Madhur","Microsoft Hemant"],female:["Microsoft Swara","Microsoft Kalpana"],guest:["Microsoft Hemant","Microsoft Madhur"]}:{teacher:["Microsoft Ravi","Microsoft Prabhat"],female:["Microsoft Neerja","Microsoft Heera"],guest:["Microsoft Prabhat","Microsoft Ravi"]};
 const automatic=settings.voice===AUTO_VOICE;
 const alternatives=settings.strict&&!automatic?[]:(aliases[role]||aliases.teacher).map(v=>findStudioVoice(voices,v,lang)).filter(Boolean);
 return [...new Set([chosen,...alternatives].filter(Boolean))];
}


// TTS vendors sometimes interpret VS as "versus", even when spaced.
// Feed unambiguous phonetic words to the synthesizer, never alter source code.
const vsCodePattern=()=>/\b(?:v[\s.\u00a0]*s[\s.\u00a0]*code|versus\s+code|vee[\s,.-]+ess[\s,.-]+code)\b|(?:वी|वि)\s*[,.\-]?\s*एस\s*[,.\-]?\s*कोड|(?:वर्सस|वरसेस|वर्सेस)\s+कोड/giu;
export function spokenPronunciation(text,lang="en-IN"){
 return String(text).replace(vsCodePattern(),/^hi(?:-|$)/i.test(lang)?"वी, एस, कोड":"vee ess code");
}
export function captionPronunciation(text){return String(text).replace(vsCodePattern(),"VS Code");}

// Limit long network TTS requests without changing their words.
export function speechChunks(value,max=180){
 const words=String(value).trim().split(/\s+/u).filter(Boolean),out=[];let line="";
 for(const word of words){if(line&&(line.length+1+word.length>max)){out.push(line);line="";}line+=(line?" ":"")+word;if(line.length>=65&&/[।.!?]$/u.test(word)){out.push(line);line="";}}
 if(line)out.push(line);return out;
}
export function speechCandidates(voices,settings,preferred){
 const lang=norm(preferred?.lang||settings.lang||"hi-IN"),base=lang.split("-")[0];
 const compatible=voices.filter(v=>norm(v.lang).split("-")[0]===base&&v!==preferred);
 compatible.sort((a,b)=>Number(b.localService===true)-Number(a.localService===true)||Number(norm(b.lang)===lang)-Number(norm(a.lang)===lang));
 // Retry preferred once, then try at most two language-compatible alternatives.
 return [preferred||null,preferred||null,...compatible.slice(0,2),...(preferred?[null]:[])];
}
export function speechDelay(ms,signal){return new Promise((resolve,reject)=>{if(signal.aborted){reject(new DOMException("Stopped","AbortError"));return;}let id;const abort=()=>{clearTimeout(id);signal.removeEventListener("abort",abort);reject(new DOMException("Stopped","AbortError"))};id=setTimeout(()=>{signal.removeEventListener("abort",abort);resolve()},ms);signal.addEventListener("abort",abort,{once:true});});}

const defaults={voice:DEFAULT_VOICE,lang:"hi-IN",rate:.95,pitch:1,volume:1,lead:.3,hold:.5};
export function voiceSettings(p,scene={},action={},segment={}){
 const merged={...defaults,...p.speechProfile,...(p.voiceProfiles?.[scene.voiceProfile]||{}),...(scene.speechOverride===false?{}:scene.speechProfile||{}),...(p.voiceProfiles?.[action.voiceProfile]||{}),...action,...(p.voiceProfiles?.[segment.voiceProfile]||{}),...segment};
 const cfg=p.voiceStudio?studioConfig(p):null;
 if(cfg&&cfg.mode!=="original"){
  const role=studioRole(scene,action,segment,merged),q=cfg.roles[role];
  return {...merged,voice:q.voice,lang:cfg.lang,studioRole:role,strict:cfg.strict,rate:clamp(clamp(merged.rate,.95,.6,1.5)*q.speed,.95,.6,1.5),pitch:clamp(clamp(merged.pitch,1,0,2)+q.pitch,1,0,2),volume:clamp(clamp(merged.volume,1,0,1)*q.volume,1,0,1),lead:clamp(merged.lead,.3,0,10),hold:clamp(merged.hold,.5,0,10)};
 }
 const preferred=isMadhurDefault(merged.voice);
 return {...merged,voice:preferred?DEFAULT_VOICE:merged.voice,lang:preferred?"hi-IN":merged.lang,rate:clamp(merged.rate,.95,.6,1.5),pitch:clamp(merged.pitch,1,0,2),volume:clamp(merged.volume,1,0,1),lead:clamp(merged.lead,.3,0,10),hold:clamp(merged.hold,.5,0,10)};
}
export class Player{
 constructor(canvas,onStatus=()=>{},onScene=()=>{}){this.canvas=canvas;this.onStatus=onStatus;this.onScene=onScene;this.state=fresh();this.project=null;this.controller=null;this.frame=0;this.speechToken=0;this.speechFallbacks=new Set();this.failedSpeechVoices=new Set();this.ambientContext=null;this.ambientNodes=new Set();this.music=new BackgroundMusic();this.onAction=()=>{};this.onPlayback=()=>{};this.clock=new PlaybackClock();this.playing=false;this.rebuilding=false;this.snapshots=new Map();this.pythonCache=new Map();this.pythonTrusted=false;}
 setProject(p){this.stop();this.project=validate(p);this.snapshots.clear();this.pythonCache.clear();this.pythonTrusted=false;this.state=fresh();this.state.x=zones[p.teacher?.initialPosition]??zones.center;this.state.actor="champuter";this.state.walkPlan=null;this.state.otherActor={x:810,z:0,pose:"idle",facing:1,angle:0,gait:0,gaitWeight:0,turnWeight:0,seated:false};this.state.cameraRect=cameraRect("wide",this.portrait);this.render();}
 get portrait(){return this.canvas.height>this.canvas.width}
 render(){if(!this.project||this.rebuilding)return;const video=this.clip;if(!video||video.readyState<2){draw(this.canvas,this.state,this.project);return;}const c=this.canvas.getContext("2d"),w=this.canvas.width,h=this.canvas.height;c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle="#081726";c.fillRect(0,0,w,h);const caption=this.project.export?.captions===false?"":this.state.caption||"";const fs=Math.max(16,Math.round(w*.022));c.font=fs+"px system-ui";const lines=[];let line="";for(const word of caption.split(/\s+/).filter(Boolean)){const next=line?line+" "+word:word;if(line&&c.measureText(next).width>w*.92){lines.push(line);line=word}else line=next;}if(line)lines.push(line);const ch=lines.length?(Math.min(4,lines.length)*(fs+7)+18):0,k=Math.min(w/video.videoWidth,(h-ch)/video.videoHeight),vw=video.videoWidth*k,vh=video.videoHeight*k;if(vw>0&&vh>0)c.drawImage(video,(w-vw)/2,(h-ch-vh)/2,vw,vh);if(ch){c.fillStyle="#081726";c.fillRect(0,h-ch,w,ch);c.fillStyle="#fff";c.textAlign="center";lines.slice(-4).forEach((t,i)=>c.fillText(t,w/2,h-ch+fs+5+i*(fs+7)));}c.restore();}
 releaseClip(){const v=this.clip;this.clip=null;this.clipFinished=false;if(v){v.pause();v.removeAttribute("src");v.load();}}
 async playClip(a,scene,signal){
 this.releaseClip();if(this.rebuilding)return;await this.ready(signal);const v=document.createElement("video");this.clip=v;v.preload="auto";v.playsInline=true;v.volume=clamp(a.volume,0,0,1);v.muted=v.volume===0;
 try{
 await new Promise((resolve,reject)=>{let timer;const clean=()=>{clearTimeout(timer);v.removeEventListener("loadeddata",ok);v.removeEventListener("error",fail);signal.removeEventListener("abort",abort)};const ok=()=>{clean();resolve()};const fail=()=>{clean();reject(Error("Cannot load video "+a.asset))};const abort=()=>{clean();reject(new DOMException("Stopped","AbortError"))};v.addEventListener("loadeddata",ok,{once:true});v.addEventListener("error",fail,{once:true});signal.addEventListener("abort",abort,{once:true});timer=setTimeout(fail,15000);v.src=this.project.assets[a.asset];v.load();});
 this.check(signal);const target=Math.min(a.duration,v.duration);if(!Number.isFinite(target)||target<a.duration-.15)throw Error("Video shorter than requested clip: "+a.asset);await this.ready(signal);await v.play();this.check(signal);if(this.paused)v.pause();
 const playback=new Promise((resolve,reject)=>{let frame,timer;const clean=()=>{cancelAnimationFrame(frame);clearInterval(timer);signal.removeEventListener("abort",abort);v.removeEventListener("error",fail)};const abort=()=>{clean();v.pause();reject(new DOMException("Stopped","AbortError"))};const fail=()=>{clean();v.pause();reject(Error("Video playback stalled or failed: "+a.asset))};const tick=()=>{if(v.ended||v.currentTime>=target-.035){clean();v.pause();this.clipFinished=true;resolve()}else frame=requestAnimationFrame(tick)};signal.addEventListener("abort",abort,{once:true});v.addEventListener("error",fail,{once:true});timer=this.watchdog((target+20)*1000,fail);frame=requestAnimationFrame(tick)});
 await Promise.all([playback,a.narration?this.action(a.narration,scene,signal):Promise.resolve()]);this.render();
 }catch(e){if(this.clip===v)this.releaseClip();throw e;}
 }
 resize(portrait){this.snapshots.clear();this.canvas.width=portrait?720:1280;this.canvas.height=portrait?1280:720;this.state.cameraRect=cameraRect(this.state.camera,portrait);this.render()}
 stop(){this.playing=false;this.clock.resume();this.rebuilding=false;this.onPlayback({state:"stopped"});this.music.stop();this.state.focusView=null;this.state.diagramStep=null;this.stopAmbient();this.controller?.abort();this.releaseClip();this.controller=null;cancelAnimationFrame(this.frame);this.speechToken++;globalThis.speechSynthesis?.cancel();if(globalThis.speechSynthesis?.paused)globalThis.speechSynthesis.resume();this.state.objectives=null;this.state.teachingView=null;this.state.pythonLab=null;this.state.speaking=false;this.state.speechClock=null;this.state.caption="";this.state.pose="idle";this.state.marker=null;this.state.branding=null;this.state.algorithm=null;this.render();}
 check(signal){if(signal.aborted)throw new DOMException("Stopped","AbortError")}
 get paused(){return this.clock.paused}
 pause(){if(!this.playing||this.paused||this.rebuilding)return false;this.clock.pause();globalThis.speechSynthesis?.pause();this.clip?.pause();for(const ctx of [this.music.context,this.ambientContext])if(ctx?.state==="running")ctx.suspend().catch(()=>{});this.onPlayback({state:"paused"});return true;}
 resume(){if(!this.playing||!this.paused)return false;this.clock.resume();globalThis.speechSynthesis?.resume();if(this.clip&&!this.clip.ended&&!this.clipFinished)this.clip.play().catch(e=>{this.onStatus("Clip resume failed: "+e.message);this.stop()});for(const ctx of [this.music.context,this.ambientContext])if(ctx?.state==="suspended")ctx.resume().catch(()=>{});this.onPlayback({state:"playing"});return true;}
 async ready(signal){this.check(signal);while(this.paused){await speechDelay(40,signal);this.check(signal);}}
 watchdog(ms,fn){const start=this.clock.elapsed;const id=setInterval(()=>{if(this.clock.elapsed-start>=ms){clearInterval(id);fn();}},100);return id;}

 tween(seconds,fn,signal){this.check(signal);if(this.rebuilding){fn(1);return Promise.resolve()}if(seconds<=0&&!this.paused){fn(1);this.render();return Promise.resolve()}return new Promise((resolve,reject)=>{const start=this.clock.elapsed;let id;const abort=()=>{cancelAnimationFrame(id);reject(new DOMException("Stopped","AbortError"))};signal.addEventListener("abort",abort,{once:true});const step=now=>{if(signal.aborted)return;if(this.paused){id=requestAnimationFrame(step);return;}const t=seconds<=0?1:Math.min(1,(this.clock.elapsed-start)/(seconds*1000));fn(t);if(t===1){signal.removeEventListener("abort",abort);resolve()}else id=requestAnimationFrame(step)};id=requestAnimationFrame(step)})}
 async speak(text,settings,signal){
 if(this.rebuilding)return;await this.ready(signal);if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)throw Error("Speech synthesis is unavailable in this browser");const synth=globalThis.speechSynthesis;
 let voices=synth.getVoices();if(!voices.length){await speechDelay(300,signal);voices=synth.getVoices();}
 const studioChoices=settings.studioRole?studioVoiceChoices(voices,settings):null;
 const preferred=studioChoices?studioChoices[0]||null:resolveVoice(voices,settings.voice,settings.lang),key=v=>v?.voiceURI||v?.name||"__browser_default__";
 if(settings.studioRole&&!preferred)throw Error("Voice not available: "+settings.voice+". Select an installed "+settings.lang+" voice in Voice Studio, then test again.");
 if(settings.studioRole&&settings.voice!==AUTO_VOICE&&!findStudioVoice(voices,settings.voice,settings.lang)){this.speechFallbacks.add(preferred.name);this.onStatus("Requested voice unavailable — using "+preferred.name+".");}
 const choices=()=>studioChoices?studioChoices.flatMap(v=>[v,v]):speechCandidates(voices,settings,preferred);
 const locale=preferred?.lang||settings.lang||"hi-IN";
 for(const chunk of speechChunks(pronunciation(spokenPronunciation(text,locale),locale,this.project?.speechProfile?.pronunciation))){
  let remaining=chunk,lastError=null,success=false;
  let candidates=choices().filter(v=>!this.failedSpeechVoices.has(key(v)));
  if(!candidates.length)candidates=choices();
  for(let attempt=0;attempt<candidates.length;attempt++){
   await this.ready(signal);const voice=candidates[attempt];
   try{await this.speakOnce(remaining,{...settings,lang:locale},voice,signal);success=true;
    if(key(voice)!==key(preferred)){this.speechFallbacks.add(voice?.name||"browser language voice");this.onStatus("Narration recovered using "+(voice?.name||"browser language voice")+".");}
    break;
   }catch(e){if(signal.aborted||e.name==="AbortError")throw e;lastError=e;
    if(["not-allowed","invalid-argument"].includes(e.speechCode))throw e;
    // Resume from last reported word boundary. Some voices report no
    // boundaries; in that case replay this short chunk rather than omit words.
    if(Number.isInteger(e.charIndex)&&e.charIndex>0&&e.charIndex<remaining.length)remaining=remaining.slice(e.charIndex).trimStart()||remaining;
    if(attempt>0||key(candidates[attempt+1])!==key(voice))this.failedSpeechVoices.add(key(voice));
    this.onStatus("Speech "+(e.speechCode||"failed")+" — retry "+(attempt+1)+"/"+(candidates.length-1)+"…");
    synth.cancel();await speechDelay(350,signal);await this.ready(signal);if(synth.paused)synth.resume();
   }
  }
  if(!success)throw Error("Narration failed after retries ("+(lastError?.speechCode||lastError?.message||"unknown")+"). Test voice & lip sync, check internet, or select another "+locale+" voice. No silent lesson saved.");
 }
 }
 async speakOnce(text,settings,voice,signal){this.check(signal);const synth=globalThis.speechSynthesis,u=new SpeechSynthesisUtterance(text);if(voice)u.voice=voice;u.lang=voice?.lang||settings.lang;u.rate=settings.rate;u.pitch=settings.pitch;u.volume=settings.volume;this.state.caption=captionPronunciation(text);const token=++this.speechToken;
 await new Promise((resolve,reject)=>{let timer,startTimer,settled=false,lastIndex=0;const finish=(error)=>{if(settled)return;settled=true;clearInterval(timer);clearInterval(startTimer);signal.removeEventListener("abort",abort);if(this.speechToken===token){this.state.speaking=false;this.state.speechClock=null;this.state.caption=""}error?reject(error):resolve()};const fail=code=>{const error=Error("Speech error: "+code);error.speechCode=code;error.charIndex=lastIndex;finish(error)};const abort=()=>{finish(new DOMException("Stopped","AbortError"));synth.cancel()};signal.addEventListener("abort",abort,{once:true});
 u.onstart=()=>{clearInterval(startTimer);if(this.speechToken===token){this.state.speaking=true;this.state.speechClock={at:performance.now(),text,rate:settings.rate,tokens:visemes(text)}}};
 u.onboundary=e=>{if(Number.isInteger(e.charIndex)){lastIndex=Math.max(lastIndex,e.charIndex);if(this.speechToken===token){const tail=text.slice(e.charIndex);this.state.speechClock={at:performance.now(),text:tail,rate:settings.rate,tokens:visemes(tail)}}}};
 u.onpause=()=>{if(this.speechToken===token){this.state.speaking=false;if(this.state.speechClock)this.state.speechClock.paused=performance.now()}};
 u.onresume=()=>{if(this.speechToken===token){this.state.speaking=true;const q=this.state.speechClock;if(q?.paused!=null){q.at+=performance.now()-q.paused;delete q.paused}}};
 u.onend=()=>finish();u.onerror=e=>fail(e.error||"unknown");startTimer=this.watchdog(12000,()=>{fail("start-timeout");synth.cancel()});timer=this.watchdog(Math.max(25000,text.length*400),()=>{fail("speech-timeout");synth.cancel()});try{if(synth.paused)synth.resume();synth.speak(u)}catch(e){fail(e.message||"synthesis-failed")}})}

 async turn(target,signal,duration=.4){if(this.project?.teacher?.renderRotation===false){this.state.angle=0;return;}const s=this.state;const map={camera:0,audience:0,front:0,back:Math.PI,whiteboard:Math.PI,board:Math.PI,writing:-3*Math.PI/4,left:-Math.PI/2,right:Math.PI/2,computer:Math.PI/2,screen:Math.PI/2,output:Math.PI/2};const to=map[target]??0,from=s.angle||0;const diff=Math.atan2(Math.sin(to-from),Math.cos(to-from));if(Math.abs(diff)<.01){s.angle=to;return;}await this.tween(Math.max(duration,Math.abs(diff)/Math.PI*.85),t=>{const e=t*t*(3-2*t);s.angle=from+diff*e;s.turnWeight=Math.sin(Math.PI*t)} ,signal);s.angle=to;s.turnWeight=0;}
 async stageTeaching(target,signal){const s=this.state,to=teachingPosition(target),from=s.x,dist=Math.abs(to-from);if(dist<4)return;s.pose="walk";s.gait=0;s.walkPlan={from,to,progress:0};s.facing=to>=from?1:-1;await this.tween(Math.max(.25,dist/240),t=>{s.walkPlan.progress=travel(t,.16);s.x=from+(to-from)*s.walkPlan.progress;s.gait=Math.abs(s.x-from)/128;s.gaitWeight=Math.min(1,t/.16,(1-t)/.16)},signal);s.x=to;s.gaitWeight=0;s.walkPlan=null;s.pose="idle";}
 async moveWriting(to,signal){const s=this.state,from=s.x,dist=Math.abs(to-from);if(dist<5)return;s.marker=null;s.pose="walk";s.walkPlan={from,to,progress:0};s.facing=to>=from?1:-1;await this.tween(Math.max(.12,dist/360),t=>{s.walkPlan.progress=travel(t);s.x=from+(to-from)*s.walkPlan.progress;s.gait=Math.abs(s.x-from)/128;s.gaitWeight=Math.min(1,t/.16,(1-t)/.16)},signal);s.x=to;s.gaitWeight=0;s.walkPlan=null;s.pose="idle";}
 async depth(to,signal){const s=this.state,from=s.z||0;if(Math.abs(from-to)<.001)return;s.walkPlan=null;s.pose="walk";await this.tween(.55,t=>{s.z=from+(to-from)*travel(t);s.gait=t*1.2;s.gaitWeight=Math.sin(Math.PI*t)},signal);s.z=to;s.gaitWeight=0;s.pose="idle";}
 async writingCamera(signal){await this.depth(1,signal);if(this.project?.teacher?.writingCamera===false||this.portrait)return;const s=this.state,from=s.cameraRect.slice(),to=[0,55,850,478.125];if(to.every((v,i)=>Math.abs(v-from[i])<1))return;s.camera="writing";await this.tween(.4,t=>{const k=t*t*(3-2*t);s.cameraRect=from.map((v,i)=>v+(to[i]-v)*k)},signal);}
 async trace(paths,d,signal,color,owner){const s=this.state,batches=writingBatches(paths),all=batches.flat(),len=q=>Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),length=all.reduce((n,q)=>n+Math.max(1,len(q)),0);await this.turn("writing",signal);let previous=null;for(const group of batches){const to=writingStation(group.flat(),s.x);await this.moveWriting(to,signal);s.pose="write";for(const path of group){if(previous&&Math.hypot(previous[0]-path[0][0],previous[1]-path[0][1])>.5){s.markerLift=true;await this.tween(.055,t=>{s.marker=previous.map((v,i)=>v+(path[0][i]-v)*t)},signal);}s.markerLift=false;s.marker=path[0];const record={path,progress:0,color,owner};s.ink.push(record);await this.tween(Math.max(.018,d*.78*Math.max(1,len(path))/Math.max(1,length)),t=>{s.marker=partialPath(path,t).at(-1);record.progress=t;},signal);previous=path.at(-1);}}s.marker=null;s.markerLift=false;s.pose="idle";}
 async revealBoard(signal){await this.moveWriting(640,signal);await this.depth(0,signal);if(this.state.camera==="writing")await this.action({action:"camera",target:"wide",duration:.5},{},signal);await this.turn("camera",signal);}
 // Low-level original non-verbal audio, independent of speech synthesis.
 async prepareAmbient(){if(!this.project?.classroom?.ambientSound)return;try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;this.ambientContext??=new AC();if(this.ambientContext.state==="suspended")await this.ambientContext.resume();}catch(e){/* Audio is optional; narration must still play. */}}
 stopAmbient(){for(const n of this.ambientNodes){try{n.stop();}catch(e){}try{n.disconnect();}catch(e){}}this.ambientNodes.clear();}
 cue(name,seconds=1,level=.35){if(this.rebuilding)return;const ctx=this.ambientContext;if(!this.project?.classroom?.ambientSound||!ctx||ctx.state!=="running"||!name)return;const volume=Math.max(0,Math.min(.5,Number(level)||0)),d=Math.max(.08,Math.min(8,Number(seconds)||1)),start=ctx.currentTime+.015;
  const source=(osc,when,duration,peak)=>{const g=ctx.createGain(),t=start+when,end=t+duration;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+Math.min(.035,duration*.25));g.gain.setValueAtTime(peak,Math.max(t+.036,end-Math.min(.12,duration*.3)));g.gain.linearRampToValueAtTime(0,end);osc.connect(g);g.connect(ctx.destination);this.ambientNodes.add(osc);osc.onended=()=>{this.ambientNodes.delete(osc);osc.disconnect();g.disconnect();};osc.start(t);osc.stop(end+.01);};
  const tone=(freq,when,duration,peak,type="sine",endFreq=freq)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,start+when);o.frequency.linearRampToValueAtTime(endFreq,start+when+duration);source(o,when,duration,peak*volume);};
  const noise=(when,duration,peak,cutoff=1000)=>{const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),a=b.getChannelData(0);let last=0,seed=123456789;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;last=last*.82+(seed/4294967296*2-1)*.18;a[i]=last;}const n=ctx.createBufferSource();n.buffer=b;const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=cutoff;n.connect(filter);const g=ctx.createGain(),t=start+when,end=t+duration;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak*volume,t+Math.min(.03,duration*.25));g.gain.linearRampToValueAtTime(0,end);filter.connect(g);g.connect(ctx.destination);this.ambientNodes.add(n);n.onended=()=>{this.ambientNodes.delete(n);n.disconnect();filter.disconnect();g.disconnect();};n.start(t);n.stop(end+.01);};
  try{if(name==="bike-start"){tone(38,0,d,.085,"triangle",57);tone(75,.18,Math.max(.12,d-.18),.04,"sawtooth",110);noise(0,d,.14,450);}
  else if(name==="keyboard"){for(let i=0;i<Math.min(26,Math.floor(d*8));i++)noise(i*.115,.045,.14,2400);}
  else if(name==="mouse-click"){noise(0,.07,.16,2500);}
  else if(name==="success"){tone(523,0,.18,.08);tone(659,.13,.18,.075);tone(784,.26,.32,.07);}
  else if(name==="error"){tone(233,0,.22,.06,"triangle",196);}
  else if(name==="road"){noise(0,d,.1,700);}
  else if(name==="room"){noise(0,d,.04,380);}
  }catch(e){/* Effects must never interrupt the lesson. */}}
 selectActor(who){const s=this.state;if(!this.project?.classroom?.anita)return;const name=/anita|अनीता|अनिता/i.test(String(who||""))?"anita":"champuter";if((s.actor||"champuter")===name)return;const keys=["walkPlan","x","z","pose","facing","angle","gait","gaitWeight","turnWeight","seated","marker","markerLift","pointAt","target","progress"];const prev={};for(const key of keys)prev[key]=s[key];const incoming=s.otherActor||{x:810,z:0,pose:"idle",facing:1,angle:0,gait:0,gaitWeight:0,turnWeight:0,seated:false};for(const key of keys)s[key]=incoming[key]??(key==="walkPlan"?null:key==="pose"?"idle":key==="facing"?1:["seated","markerLift"].includes(key)?false:["marker","pointAt"].includes(key)?null:key==="target"?"":0);s.otherActor=prev;s.actor=name;}
 async action(a,scene,signal){await this.ready(signal);const s=this.state;if(a.layout&&layouts.includes(a.layout))s.layout=a.layout;if(!["pythonRun","pythonView","speak","wait","camera"].includes(a.action)&&!a.parallel)s.pythonLab=null;if(!["speak","wait","camera"].includes(a.action)&&!a.parallel)s.teachingView=null;if(a.actor||a.speaker)this.selectActor(a.actor||a.speaker);if(a.action!=="intro"&&a.action!=="outro")s.branding=null;if(a.parallel){this.parallelDepth=(this.parallelDepth||0)+1;try{await Promise.all(a.parallel.map(b=>this.action(b,scene,signal)));}finally{this.parallelDepth--;}return}if(!["speak","wait","playClip"].includes(a.action)&&this.clip)this.releaseClip();if(!["algorithmStep","speak","wait"].includes(a.action))s.algorithm=null;if(!["diagramStep","speak","wait"].includes(a.action))s.diagramStep=null;const d=a.duration??1;if(a.ambient)this.cue(a.ambient,a.ambientDuration??d,a.ambientVolume??.35);
 if(s.seated&&!["type","click","run","speak","wait","camera","showMaterial","highlight"].includes(a.action))s.seated=false;
 if((s.z||0)>0&&!["write","underline","drawDiagram","erase","wait","camera","highlight"].includes(a.action))await this.revealBoard(signal);
 switch(a.action){
 case "pythonRun":{
 const entry=this.pythonCache.get(a.id);if(!entry||entry.signature!==runSignature(a,this.project))throw Error("Python run not prepared: "+a.id);
 s.code=entry.source;s.output=entry.result.stdout;s.outputError=entry.result.status!=="ok";s.outputVisible=true;s.material=null;s.boardMaterial=s.boardMaterial||null;
 const trace=entry.result.trace||[],step=a.stepSeconds??1.1;s.pythonLab={entry,view:"trace",index:0,final:false};
 if(!this.rebuilding&&a.trace!==false)for(let i=0;i<trace.length;i++){s.pythonLab.index=i;this.render();await this.tween(step,()=>{},signal);}
 s.pythonLab={entry,view:"output",index:0,final:true};this.render();await this.tween(a.hold??2,()=>{},signal);break;
 }
 case "pythonView":{
 const entry=this.pythonCache.get(a.runId);if(!entry)throw Error("Python result missing: "+a.runId);
 const i=a.index??0;if(a.view==="trace"&&!entry.result.trace[i]||a.view==="table"&&!entry.result.tables?.[i]||a.view==="plot"&&!entry.images[i])throw Error("Requested Python result not available: "+a.runId+" / "+a.view);
 s.pythonLab={entry,view:a.view,index:i,final:a.view!=="trace"};this.render();await this.tween(a.duration??3,()=>{},signal);break;
 }
 case "playClip":await this.playClip(a,scene,signal);break;
 case "diagramStep":{s.diagramStep={...a,progress:0};await this.tween(Math.max(.15,d),t=>{s.diagramStep.progress=t},signal);this.render();break;}
 case "algorithmStep":{s.algorithm={...a,progress:0};await this.tween(Math.max(.15,d),t=>{s.algorithm.progress=t},signal);this.render();break;}

 case "intro":case "outro":{const kind=a.action,settings=this.project.branding||{},duration=Math.max(1,a.duration??(kind==="intro"?settings.introDuration??4.5:settings.outroDuration??7));s.branding={kind,progress:0,title:a.title||settings.title,challenge:a.challenge||settings.challenge};try{await this.tween(duration,t=>{s.branding.progress=t},signal);this.render();}finally{if(kind==="intro"||signal.aborted)s.branding=null;}break;}

 case "camera":{const from=s.cameraRect.slice(),to=a.target==="boardClose"||a.target==="screenClose"?contentShot(a.target):a.auto?(shot(a.target==="whiteboard"?"board":a.target,s.x,this.portrait)||cameraRect(a.target,this.portrait)):cameraRect(a.target,this.portrait);if(to.every((v,i)=>Math.abs(v-from[i])<1))break;s.camera=a.target;await this.tween(a.duration??.55,t=>{const k=t*t*(3-2*t);s.cameraRect=from.map((n,i)=>n+(to[i]-n)*k)},signal);break}
 case "enter":case "walk":{if(a.action==="enter")s.x=-90;const from=s.x,to=zones[a.target];s.pose="idle";s.facing=to>=from?1:-1;const distance=Math.abs(to-from);if(distance>1){await this.turn(s.facing===1?"right":"left",signal,.45);s.pose="walk";s.gait=0;s.gaitWeight=0;s.walkPlan={from,to,progress:0};const duration=Math.max(d,distance/240,.45);await this.tween(duration,t=>{const ramp=.16;const normalized=travel(t,ramp);s.walkPlan.progress=Math.min(1,normalized);s.x=from+(to-from)*s.walkPlan.progress;s.gait=Math.abs(s.x-from)/128;s.gaitWeight=Math.min(1,t/ramp,(1-t)/ramp)},signal);s.x=to;s.gaitWeight=0;s.walkPlan=null;s.pose="idle";}await this.turn(a.target==="center"?"camera":a.target,signal,.5);break}
 case "speak":{const segments=a.segments||[{text:a.text}];const base=voiceSettings(this.project,scene,a);await this.tween(base.lead,()=>{},signal);for(const segment of segments){if(segment.speaker||segment.character)this.selectActor(segment.speaker||segment.character);const original=voiceSettings(this.project,scene,a,segment);if(!segment.speaker&&!segment.character&&!a.speaker&&!a.actor&&!this.parallelDepth){const role=studioRole(scene,a,segment,original);if(role==="female"||role==="teacher"&&scene.speaker)this.selectActor(role==="female"?"anita":"champuter");}const q=this.project.director?.expressive===false?original:expressive(original,a,segment);if(this.project.classroom?.anita&&this.project.director?.speakerFocus!==false&&scene.speakerFocus!==false&&!this.parallelDepth&&!this.clip&&!s.algorithm&&!s.diagramStep&&!s.pythonLab&&!s.material?.fullScreen){const from=s.cameraRect.slice(),to=speakerFrame(s.x,this.portrait);s.camera="speaker";await this.tween(.32,t=>{const k=t*t*(3-2*t);s.cameraRect=from.map((v,i)=>v+(to[i]-v)*k)},signal);}s.speechGesture=segment.gesture==="rest"?null:segment.gesture||gestureFor(segment.text,segment.style||a.style);s.dialogueMood=segment.style||a.style||"explain";this.music.duck(true);try{await this.speak(segment.text,q,signal);}finally{this.music.duck(false);s.speechGesture=null;}await this.tween(clamp(segment.pauseAfter,0,0,60),()=>{},signal)}await this.tween(base.hold,()=>{},signal);break}
 case "write":{s.boardMaterial=null;await this.writingCamera(signal);await this.turn("writing",signal);if(s.board.length>=3){s.board=[];s.ink=[];s.strokes=[];}const y=365+s.board.length*55,item={text:"",y,vector:false};s.board.push(item);const letters=lettering(a.text,82,y);if(letters){item.vector=true;item.text=a.text;item.width=letters.width;await this.trace(letters.paths,d,signal,undefined,item);}else{const chars=Array.from(a.text),ctx=this.canvas.getContext("2d");ctx.font="27px Comic Sans MS, cursive";for(let i=0;i<chars.length;i++){const prefix=chars.slice(0,i+1).join("");const x=Math.min(565,82+ctx.measureText(prefix).width);await this.moveWriting(writingStation([[x,y]],s.x),signal);s.pose="write";s.marker=[x,y];item.text=prefix;await this.tween(d/Math.max(1,chars.length),()=>{},signal);}item.width=Math.min(480,ctx.measureText(a.text).width);s.marker=null;s.pose="idle";}if(!a.keepWriting)await this.revealBoard(signal);break}
 case "underline":if(s.board.length){const item=s.board.at(-1);await this.writingCamera(signal);await this.turn("writing",signal);await this.trace([[[82,item.y+7],[82+(item.width||100),item.y+7]]],d,signal,"#e35b45",item);if(!a.keepWriting)await this.revealBoard(signal);}break;
 case "erase":{
 await this.writingCamera(signal);await this.turn("writing",signal);const indexed=Number.isInteger(a.index),item=indexed?s.board[a.index]:null;if(indexed&&!item)break;
 const rows=indexed?[item.y-15,item.y+4]:[344,370,396,422,448,474],left=79,right=560;
 const distance=right-left,steps=8;let prev=null;
 s.markerLift=false;s.eraseTrail=[];
 for(let row=0;row<rows.length;row++){const yy=rows[row],dir=row%2?-1:1;
 for(let k=0;k<steps;k++){const aX=dir>0?left+distance*k/steps:right-distance*k/steps,bX=dir>0?left+distance*(k+1)/steps:right-distance*(k+1)/steps;
 const from=[aX,yy],to=[bX,yy];await this.moveWriting(writingStation([from,to],s.x),signal);s.pose="erase";s.marker=from;
 await this.tween(Math.max(.10,d/(rows.length*steps)),t=>{const x=aX+(bX-aX)*t,y=yy+2*Math.sin(t*Math.PI);s.marker=[x,y];if(!prev||Math.hypot(x-prev[0],y-prev[1])>3){s.eraseTrail.push([x,y]);prev=[x,y];}
 // Remove vector segments as the pad actually passes across them.
 s.ink=s.ink.filter(v=>indexed&&v.owner!==item||!v.path.every(q=>Math.abs(q[0]-x)<23&&Math.abs(q[1]-y)<15));},signal);
 }}
 s.marker=null;s.eraseTrail=[];s.pose="idle";if(indexed){s.board.splice(a.index,1);s.ink=s.ink.filter(v=>v.owner!==item);}else{s.board=[];s.ink=[];s.strokes=[];s.boardMaterial=null;}if(!a.keepWriting)await this.revealBoard(signal);break}

 case "type":{if(a.autoPosition!==false&&Math.abs(s.x-zones.computer)>5)await this.action({action:"walk",target:"computer",duration:1},scene,signal);await this.turn("computer",signal);const start=a.append?s.code:"";const chars=Array.from(a.text);s.seated=true;s.outputVisible=false;s.output="";s.outputError=false;s.pose="type";await this.tween(d,t=>s.code=start+chars.slice(0,Math.ceil(chars.length*t)).join(""),signal);s.pose="idle";break}
 case "click":if(Math.abs(s.x-zones.computer)>5)await this.action({action:"walk",target:"computer",duration:1},scene,signal);await this.turn("computer",signal);s.seated=true;s.pose="click";s.runFlash=true;await this.tween(d,()=>{},signal);s.runFlash=false;s.pose="idle";break;
 case "run":s.runFlash=true;await this.tween(d,()=>{},signal);s.output=String(a.error??a.output??"");s.outputError=!!a.error;s.outputVisible=true;s.runFlash=false;await this.tween(Math.max(1.5,a.hold??2),()=>{},signal);break;
 case "point":if(a.autoPosition!==false)await this.stageTeaching(a.target,signal);await this.turn(a.target==="whiteboard"||a.target==="board"?"whiteboard":"screen",signal);s.pose="point";s.target=a.target;s.pointAt=locate(a.target,a.x??.5,a.y??.5);await this.tween(d,()=>{},signal);s.pose="idle";s.pointAt=null;break;
 case "namashkar":if(s.camera==="writing")await this.action({action:"camera",target:"wide",duration:.4},scene,signal);await this.turn("camera",signal);s.facing=1;s.pose="namashkar";s.progress=0;await this.tween(Math.max(4,a.duration??4),t=>s.progress=t,signal);s.pose="idle";s.progress=0;break;
 case "gesture":if(a.name==="wave")await this.turn("camera",signal);if(a.name==="namashkar"){await this.action({action:"namashkar",duration:a.duration??2},scene,signal);break;}s.pose=a.name==="wave"?"wave":a.name==="point"?"point":"idle";await this.tween(d,()=>{},signal);s.pose="idle";break;
 case "face":case "turn":await this.turn(a.target||"camera",signal,a.duration??.4);s.facing=1;break;
 case "wait":s.message=a.label||"";await this.tween(d,()=>{},signal);s.message="";break;
 case "showMaterial":{s.message="";if(a.target!=="whiteboard")s.material=null;const m={kind:a.kind||"text",title:String(a.title||""),text:String(a.text||""),progress:1,lineStart:a.lineStart,lineCount:a.lineCount,fullScreen:a.fullScreen===true,fontSize:a.fontSize};if(m.kind==="image"){const src=this.project.assets?.[a.asset];if(typeof src!=="string"||!/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(src))throw Error("Missing or unsupported image asset: "+a.asset);const im=new Image();await new Promise((resolve,reject)=>{const done=()=>{signal.removeEventListener("abort",abort);};const abort=()=>{done();reject(new DOMException("Stopped","AbortError"))};signal.addEventListener("abort",abort,{once:true});im.onload=()=>{done();resolve()};im.onerror=()=>{done();reject(Error("Image could not be decoded: "+a.asset))};im.src=src;});this.check(signal);m.image=im;}if(m.kind==="code"&&!a.keepCode){s.code="";s.output="";s.outputVisible=false;s.outputError=false;}if(a.target!=="whiteboard"&&m.kind!=="code")s.outputVisible=false;if(a.target==="whiteboard"){s.boardMaterial=m;if(m.kind==="image"){if(a.autoPosition!==false)await this.stageTeaching("board",signal);m.progress=0;s.pose="write";await this.tween(a.duration??4,t=>{m.progress=t;s.marker=[75+480*t,240]},signal);s.pose="idle";s.marker=null;}}else{s.material=m;}this.render();break;}
 case "drawDiagram":{await this.writingCamera(signal);await this.turn("writing",signal);s.boardMaterial=null;s.board=[];if(a.append!==true){s.strokes=[];s.ink=[];}const commands=a.commands||[];for(const cmd of commands){const time=cmd.duration??d/Math.max(1,commands.length);let paths=strokePaths(cmd);if(cmd.kind==="text"){const [x,y]=locate("board",cmd.x,cmd.y);const l=lettering(cmd.text,x,Math.max(350,y),Math.max(1,565-x),cmd.size||19);if(l)paths=l.paths;else{s.strokes.push({cmd,progress:1});continue;}}await this.trace(paths,time,signal);}if(!a.keepWriting)await this.revealBoard(signal);break}
 case "highlight":{s.highlight=a.clear?null:{target:a.target||"screen",x:a.x??0,y:a.y??0,w:a.w??1,h:a.h??1};break;}
 case "clearMaterial":s.material=null;s.boardMaterial=null;s.highlight=null;s.message="";break;
 case "showText":s.message=a.text;break;
 }}
 async focusCompleted(a,next,scene,signal){if(this.project.director?.autoFocus===false||scene.autoFocus===false)return;const completed=a.parallel?.filter(x=>focusTarget(x,next))||[];if(a.parallel){if(completed.length!==1)return;a=completed[0];}const target=focusTarget(a,next);if(!target)return;const seconds=readingSeconds(a,this.state,this.project);if(!seconds)return;const s=this.state,lines=String(s.code||"").split("\n"),pages=target==="code"&&!s.material?.lineCount?Math.ceil(lines.length/14):1;s.focusView={target,progress:0,page:0,pages};try{await this.tween(.35,t=>{s.focusView.progress=t},signal);for(let page=0;page<pages;page++){s.focusView.page=page;await this.tween(Math.max(2.4,seconds/pages),()=>{},signal);}await this.tween(.3,t=>{s.focusView.progress=1-t},signal);}finally{s.focusView=null;s.teachingView=target;this.render();}}
 async sequence(scene,i,signal,{silent=false,narrationOnly=false}={}){
  const seq=narrationOnly?scene.actions.flatMap(actionSpeech):directScene(scene,this.project);this.state.layout=layouts.includes(scene.layout)?scene.layout:null;
  for(let j=0;j<seq.length;j++){await this.ready(signal);const a=seq[j],next=seq[j+1],boardOps=["write","underline","drawDiagram","erase"],effective=boardOps.includes(a.action)&&boardOps.includes(next?.action)?{...a,keepWriting:true}:a,began=this.clock.elapsed;if(!silent)this.onAction({scene:i,index:j,total:seq.length,action:a.action||"parallel",phase:"start"});try{await this.action(effective,scene,signal);if(!narrationOnly)await this.focusCompleted(effective,next,scene,signal);if(!silent)this.onAction({scene:i,index:j,total:seq.length,action:a.action||"parallel",phase:"done",seconds:(this.clock.elapsed-began)/1000});}catch(e){if(!silent)this.onAction({scene:i,index:j,action:a.action||"parallel",phase:"error",message:e.message});throw e;}}
  if(this.state.z>0)await this.revealBoard(signal);
 }
 async restoreBefore(index,signal){
  if(index===0)return;
  let from=0;for(let i=index;i>0;i--)if(this.snapshots.has(i)){this.state=cloneState(this.snapshots.get(i));from=i;break;}
  this.rebuilding=true;try{for(let i=from;i<index;i++){this.check(signal);await this.sequence(this.project.scenes[i],i,signal,{silent:true});this.state.objectives=null;this.snapshots.set(i+1,cloneState(this.state));}}finally{this.rebuilding=false;}this.state.caption="";this.state.speaking=false;this.state.speechClock=null;this.state.branding=null;
 }
 async play({sceneIndex=null,fromScene=null,narrationOnly=false,onReady=null}={}){
 if(!this.project)throw Error("No lesson loaded");const preview=sceneIndex!==null,first=sceneIndex??fromScene??0,last=preview?first+1:this.project.scenes.length,whole=!preview&&first===0&&!narrationOnly;if(!Number.isInteger(first)||first<0||first>=this.project.scenes.length)throw Error("Invalid scene selection");
 this.stop();const ctrl=new AbortController();this.controller=ctrl;const signal=ctrl.signal;this.clock.reset();this.speechFallbacks.clear();this.failedSpeechVoices.clear();this.state=fresh();this.state.x=zones[this.project.teacher?.initialPosition]??zones.center;this.state.actor="champuter";this.state.walkPlan=null;this.state.otherActor={x:810,z:0,pose:"idle",facing:1,angle:0,gait:0,gaitWeight:0,turnWeight:0,seated:false};this.state.cameraRect=cameraRect("wide",this.portrait);
 try{
 if(!narrationOnly&&pythonRuns(this.project).length){if(!this.pythonTrusted)throw Error("Approve trusted Python code before execution.");await preparePython(this.project,this.pythonCache,signal,this.onStatus);this.check(signal);}
 if(first>0&&!narrationOnly){this.onStatus("Restoring classroom state before scene "+(first+1));await this.restoreBefore(first,signal);}
 this.check(signal);if(!narrationOnly)await this.prepareAmbient();this.check(signal);this.clock.reset();this.playing=true;this.onPlayback({state:"playing"});const tick=()=>{if(signal.aborted||this.controller!==ctrl)return;if(!this.paused){this.state.time=this.clock.elapsed/1000;this.render();}this.frame=requestAnimationFrame(tick)};this.frame=requestAnimationFrame(tick);
 if(!narrationOnly)try{await this.music.start(this.project.classroom?.backgroundMusic);}catch(e){this.onStatus("Background music unavailable: "+e.message);}this.check(signal);if(onReady)await onReady();this.check(signal);
 const brand=this.project.branding||{},contains=kind=>this.project.scenes.some(sc=>sc.actions.some(a=>a.action===kind||a.parallel?.some(b=>b.action===kind))),opening=openingInfo(this.project),openingEnabled=this.project.director?.learningObjectives!==false,autoIntro=whole&&brand.enabled!==false&&brand.intro!==false&&!contains("intro");let introDone=false;
 if(whole&&openingEnabled&&!opening.existing){this.state.objectives=opening;this.render();if(opening.explicit){const hi=lessonVoiceLanguage(this.project)==="hi";await this.action({action:"speak",speaker:"champuter",style:"invitation",text:(hi?"आज आप सीखेंगे। ":"In this video you will learn. ")+opening.items.join(". ")},{},signal);}else await this.tween(3,()=>{},signal);this.state.objectives=null;}
 for(let i=first;i<last;i++){await this.ready(signal);const scene=this.project.scenes[i];if(!narrationOnly)this.snapshots.set(i,cloneState(this.state));this.onScene(i);this.onStatus((preview?"Preview — scene ":narrationOnly?"Narration — scene ":"Scene ")+(i+1)+" / "+this.project.scenes.length+": "+(scene.title||scene.type));if(i===0&&openingEnabled&&opening.existing&&!narrationOnly)this.state.objectives=opening;await this.sequence(scene,i,signal,{narrationOnly});this.state.objectives=null;if(!narrationOnly)this.snapshots.set(i+1,cloneState(this.state));if(autoIntro&&!introDone&&i>=Math.max(0,opening.hookIndex)){await this.action({action:"intro"},{},signal);introDone=true;}}
 if(whole&&brand.enabled!==false&&brand.outro!==false&&!contains("outro"))await this.action({action:"outro"},{},signal);this.onStatus((preview?"Scene "+(sceneIndex+1)+" preview complete.":narrationOnly?"Narration test complete.":"Lesson complete.")+(this.speechFallbacks.size?" Voice fallback used: "+[...this.speechFallbacks].join(", "):""));return true;
 }catch(e){if(e.name!=="AbortError"){this.releaseClip();this.onStatus(e.message);throw e}return false}finally{if(this.controller===ctrl){this.playing=false;this.clock.resume();this.rebuilding=false;this.music.stop();this.state.focusView=null;this.state.objectives=null;this.stopAmbient();cancelAnimationFrame(this.frame);ctrl.abort();this.controller=null;this.state.speaking=false;this.state.pose="idle";this.render();this.onPlayback({state:"stopped"});this.onScene(preview?sceneIndex:-1);}}
 }
}
