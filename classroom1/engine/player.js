import {fresh,zones,cameraRect,draw} from "./renderer.js";
export const actions=new Set(["camera","enter","walk","speak","write","underline","erase","type","click","run","point","gesture","face","wait","showText"]);
export function validate(p){
 if(!p||p.format!=="lwc-classroom-project"||p.version!==1||!Array.isArray(p.scenes)||!p.scenes.length)throw Error("Expected classroom project version 1 with scenes.");
 if(p.classroom?.audience===true)throw Error("Students/audience are not supported.");
 function check(a,depth=0){if(!a||typeof a!=="object"||depth>8)throw Error("Invalid action");if(a.parallel){if(!Array.isArray(a.parallel)||!a.parallel.length)throw Error("Empty parallel group");a.parallel.forEach(b=>check(b,depth+1));return}if(!actions.has(a.action))throw Error("Unsupported action: "+a.action);if(a.duration!=null&&(!Number.isFinite(a.duration)||a.duration<0||a.duration>600))throw Error("Invalid action duration");if(["walk","enter"].includes(a.action)&&!Object.hasOwn(zones,a.target))throw Error("Unknown movement target: "+a.target);if(a.action==="speak"&&!a.text&&(!Array.isArray(a.segments)||!a.segments.length||a.segments.some(s=>typeof s.text!=="string"||!s.text.trim())))throw Error("Speech text required");if(["write","type","showText"].includes(a.action)&&typeof a.text!=="string")throw Error("Text required for "+a.action);}
 p.scenes.forEach(s=>{if(!s||!Array.isArray(s.actions))throw Error("Scene actions required");s.actions.forEach(a=>check(a))});return p;
}
const clamp=(v,d,min,max)=>v!=null&&v!==""&&Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d;
const defaults={voice:"",lang:"en-IN",rate:.95,pitch:1,volume:1,lead:.3,hold:.5};
export function voiceSettings(p,scene={},action={},segment={}){
 const merged={...defaults,...p.speechProfile,...(p.voiceProfiles?.[scene.voiceProfile]||{}),...(scene.speechOverride===false?{}:scene.speechProfile||{}),...(p.voiceProfiles?.[action.voiceProfile]||{}),...action,...(p.voiceProfiles?.[segment.voiceProfile]||{}),...segment};
 return {...merged,rate:clamp(merged.rate,.95,.6,1.5),pitch:clamp(merged.pitch,1,0,2),volume:clamp(merged.volume,1,0,1),lead:clamp(merged.lead,.3,0,10),hold:clamp(merged.hold,.5,0,10)};
}
export class Player{
 constructor(canvas,onStatus=()=>{},onScene=()=>{}){this.canvas=canvas;this.onStatus=onStatus;this.onScene=onScene;this.state=fresh();this.project=null;this.controller=null;this.frame=0;this.speechToken=0;}
 setProject(p){this.stop();this.project=validate(p);this.state=fresh();this.state.x=zones[p.teacher?.initialPosition]??zones.center;this.state.cameraRect=cameraRect("wide",this.portrait);this.render();}
 get portrait(){return this.canvas.height>this.canvas.width}
 render(){if(this.project)draw(this.canvas,this.state,this.project)}
 resize(portrait){this.canvas.width=portrait?720:1280;this.canvas.height=portrait?1280:720;this.state.cameraRect=cameraRect(this.state.camera,portrait);this.render()}
 stop(){this.controller?.abort();this.controller=null;cancelAnimationFrame(this.frame);this.speechToken++;globalThis.speechSynthesis?.cancel();this.state.speaking=false;this.state.caption="";this.state.pose="idle";this.state.marker=null;this.render();}
 check(signal){if(signal.aborted)throw new DOMException("Stopped","AbortError")}
 tween(seconds,fn,signal){this.check(signal);if(seconds<=0){fn(1);this.render();return Promise.resolve()}return new Promise((resolve,reject)=>{const start=performance.now();let id;const abort=()=>{cancelAnimationFrame(id);reject(new DOMException("Stopped","AbortError"))};signal.addEventListener("abort",abort,{once:true});const step=now=>{if(signal.aborted)return;const t=Math.min(1,(now-start)/(seconds*1000));fn(t);if(t===1){signal.removeEventListener("abort",abort);resolve()}else id=requestAnimationFrame(step)};id=requestAnimationFrame(step)})}
 async speak(text,settings,signal){this.check(signal);if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)throw Error("Speech synthesis is unavailable in this browser");const synth=speechSynthesis;const u=new SpeechSynthesisUtterance(text);const voices=synth.getVoices();const voice=voices.find(v=>v.name===settings.voice||v.voiceURI===settings.voice)||voices.find(v=>v.lang.toLowerCase()===String(settings.lang).toLowerCase())||voices.find(v=>v.lang.split("-")[0]===String(settings.lang).split("-")[0]);if(voice)u.voice=voice;u.lang=voice?.lang||settings.lang;u.rate=settings.rate;u.pitch=settings.pitch;u.volume=settings.volume;this.state.caption=text;const token=++this.speechToken;
 await new Promise((resolve,reject)=>{let timer;let settled=false;const finish=(error)=>{if(settled)return;settled=true;clearTimeout(timer);signal.removeEventListener("abort",abort);if(this.speechToken===token){this.state.speaking=false;this.state.caption=""}error?reject(error):resolve()};const abort=()=>{synth.cancel();finish(new DOMException("Stopped","AbortError"))};signal.addEventListener("abort",abort,{once:true});u.onstart=()=>{if(this.speechToken===token)this.state.speaking=true};u.onend=()=>finish();u.onerror=e=>finish(Error("Speech error: "+e.error));timer=setTimeout(()=>{finish(Error("Speech timed out"));synth.cancel()},Math.max(20000,text.length*350));try{synth.speak(u)}catch(e){finish(e)}})}
 async action(a,scene,signal){this.check(signal);const s=this.state;if(a.parallel){await Promise.all(a.parallel.map(b=>this.action(b,scene,signal)));return}const d=a.duration??1;
 switch(a.action){
 case "camera":{const from=s.cameraRect.slice(),to=cameraRect(a.target,this.portrait);s.camera=a.target;await this.tween(a.duration??.55,t=>{const k=t*t*(3-2*t);s.cameraRect=from.map((n,i)=>n+(to[i]-n)*k)},signal);break}
 case "enter":case "walk":{if(a.action==="enter")s.x=-90;const from=s.x,to=zones[a.target];s.pose="walk";s.facing=to>=from?1:-1;await this.tween(d,t=>s.x=from+(to-from)*t,signal);s.pose="idle";break}
 case "speak":{const segments=a.segments||[{text:a.text}];const base=voiceSettings(this.project,scene,a);await this.tween(base.lead,()=>{},signal);for(const segment of segments){const q=voiceSettings(this.project,scene,a,segment);await this.speak(segment.text,q,signal);await this.tween(clamp(segment.pauseAfter,0,0,60),()=>{},signal)}await this.tween(base.hold,()=>{},signal);break}
 case "write":{const item={text:"",underlined:false};s.board.push(item);s.pose="write";const chars=Array.from(a.text);await this.tween(d,t=>{item.text=chars.slice(0,Math.ceil(chars.length*t)).join("");const ctx=this.canvas.getContext("2d");ctx.save();ctx.font="34px Comic Sans MS, cursive";const w=ctx.measureText(item.text).width;ctx.restore();s.marker=[Math.min(565,82+w+8),172+(s.board.length-1)*58]},signal);s.pose="idle";s.marker=null;break}
 case "underline":if(s.board.length){s.board.at(-1).underlined=true;s.pose="write";await this.tween(d,t=>s.marker=[82+t*220,180+(s.board.length-1)*58],signal);s.marker=null;s.pose="idle"}break;
 case "erase":if(Number.isInteger(a.index))s.board.splice(a.index,1);else s.board=[];await this.tween(d,()=>{},signal);break;
 case "type":{const start=a.append?s.code:"";const chars=Array.from(a.text);s.pose="type";await this.tween(d,t=>s.code=start+chars.slice(0,Math.ceil(chars.length*t)).join(""),signal);s.pose="idle";break}
 case "click":s.pose="click";s.runFlash=true;await this.tween(d,()=>{},signal);s.runFlash=false;s.pose="idle";break;
 case "run":s.runFlash=true;await this.tween(d,()=>{},signal);s.output=String(a.output??"");s.runFlash=false;break;
 case "point":s.pose="point";s.target=a.target;await this.tween(d,()=>{},signal);s.pose="idle";break;
 case "gesture":s.pose=a.name==="wave"?"wave":a.name==="point"?"point":"idle";await this.tween(d,()=>{},signal);s.pose="idle";break;
 case "face":s.facing=1;s.pose="idle";break;
 case "wait":s.message=a.label||"";await this.tween(d,()=>{},signal);s.message="";break;
 case "showText":s.message=a.text;break;
 }}
 async play(){if(!this.project)throw Error("No lesson loaded");this.stop();const ctrl=new AbortController();this.controller=ctrl;const signal=ctrl.signal;this.state=fresh();this.state.x=zones[this.project.teacher?.initialPosition]??zones.center;this.state.cameraRect=cameraRect("wide",this.portrait);const start=performance.now();const tick=now=>{if(signal.aborted||this.controller!==ctrl)return;this.state.time=(now-start)/1000;this.render();this.frame=requestAnimationFrame(tick)};this.frame=requestAnimationFrame(tick);
 try{for(let i=0;i<this.project.scenes.length;i++){const scene=this.project.scenes[i];this.onScene(i);this.onStatus("Scene "+(i+1)+" / "+this.project.scenes.length+": "+(scene.title||scene.type));for(const a of scene.actions)await this.action(a,scene,signal)}this.onStatus("Lesson complete.");return true}catch(e){if(e.name!=="AbortError"){this.onStatus(e.message);throw e}return false}finally{if(this.controller===ctrl){cancelAnimationFrame(this.frame);ctrl.abort();this.controller=null;this.state.speaking=false;this.state.pose="idle";this.render();this.onScene(-1)}}}
}
