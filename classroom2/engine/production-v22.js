// V2.1–2.2: lesson openings, playback clock, layouts and timeline.
export const layouts=["auto","classroom","full","pip","split"];
export function openingInfo(project){
 const first=project.scenes?.[0]||{},title=String(first.title||first.type||"");
 const metadata=Array.isArray(project.project?.learningObjectives)?project.project.learningObjectives.filter(x=>typeof x==="string"&&x.trim()).map(x=>x.trim()):[];
 const speech=(first.actions||[]).flatMap(a=>a.action==="speak"?[a]:a.parallel?.filter(b=>b.action==="speak")||[]);
 const text=speech.map(a=>a.text||a.segments?.map(x=>x.text).join(" ")||"").join(" ");
 const existing=/learning objectives|what (you|we) will learn|lesson objectives|आज (आप|हम) क्या सीखेंगे|क्या सीखेंगे/i.test(title)||/^(today (you|we) will learn|in this (video|lesson),? (you|we) will learn|आज (आप|हम) सीखेंगे)/i.test(text.trim());
 const items=metadata.length?metadata:existing&&text?[text]:[String(project.project?.title||"Lesson")];
 return {existing,explicit:metadata.length>0,complete:metadata.length>0||existing&&!!text,items,title:"What you will learn in this video",hookIndex:project.scenes?.findIndex((s,i)=>i<3&&/hook|real.life|visual opening/i.test(s.title||""))??-1};
}
export function chooseLayout(s,p){
 if(s.branding)return "classroom";
 if(s.objectives||s.pythonLab)return s.speaking?"pip":"full";
 const selected=s.layout||p.director?.layout||"auto";
 if(selected!=="auto")return selected;
 if(s.speaking&&s.teachingView==="output"&&s.code)return "split";
 if(s.objectives||s.diagramStep||s.algorithm||s.focusView||s.material?.fullScreen||s.speaking&&s.teachingView)return s.speaking?"pip":"full";
 return "classroom";
}
// Logical time excludes pauses and is shared by animation and watchdogs.
export class PlaybackClock{
 constructor(now=()=>performance.now()){this.now=now;this.reset();}
 reset(){this.start=this.now();this.total=0;this.pausedAt=null;}
 get paused(){return this.pausedAt!==null}
 get elapsed(){return (this.pausedAt??this.now())-this.start-this.total;}
 pause(){if(!this.paused)this.pausedAt=this.now();}
 resume(){if(this.paused){this.total+=this.now()-this.pausedAt;this.pausedAt=null;}}
}
export function cloneState(value,memo=new Map()){
 if(value===null||typeof value!=="object")return value;
 if(Object.getPrototypeOf(value)!==Object.prototype&&!Array.isArray(value))return value;
 if(memo.has(value))return memo.get(value);
 const out=Array.isArray(value)?[]:{};memo.set(value,out);
 for(const [k,v] of Object.entries(value))out[k]=cloneState(v,memo);
 return out;
}
export function estimateAction(a){
 if(a.parallel)return Math.max(0,...a.parallel.map(estimateAction));
 if(a.action==="pythonRun")return Math.max(1,a.hold??2)+(a.trace===false?0:Math.min(a.maxEvents??250,12)*(a.stepSeconds??1.1));
 if(a.action==="speak"){const segments=a.segments||[a];return Math.max(1,segments.reduce((sum,s)=>sum+String(s.text||"").trim().split(/\s+/).length/2.5+(Number(s.pauseAfter)||0),0)+.8);}
 return Math.max(.15,Number(a.duration??1))+(a.action==="run"?Math.max(1.5,a.hold??2):0);
}
export function timelinePlan(actions){
 let at=0;const rows=[];
 function add(a,start,index){if(a.parallel){a.parallel.forEach(b=>add(b,start,index));return;}const type=a.action,track=type==="speak"?/anita|female|अनीता|अनिता/i.test(a.speaker||a.actor||a.segments?.[0]?.speaker||"")?"Anita":"Champuter":type==="camera"?"Camera":/walk|enter|turn|gesture|face|namashkar/.test(type)?"Movement":"Visuals";rows.push({track,start,duration:estimateAction(a),index,label:type});}
 actions.forEach((a,i)=>{add(a,at,i);at+=estimateAction(a);});return {duration:at,rows};
}
export function actionSpeech(a){return a.action==="speak"?[a]:a.parallel?.flatMap(actionSpeech)|| (a.narration?actionSpeech(a.narration):[]);}
