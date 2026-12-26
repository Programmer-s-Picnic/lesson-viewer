// Classroom2 Auto Shorts — deterministic, source-grounded generation.
import {estimateAction,actionSpeech} from "./production-v22.js?v=23";
import {focusTarget} from "./production-v2.js?v=2";
import {directScene} from "./director.js?v=voices37";
export const categories=["Concept","Analogy","Challenge","Mistake","Predict output"];
const visual=new Set(["showMaterial","write","drawDiagram","diagramStep","algorithmStep","type","run","pythonRun","playClip"]);
const clone=x=>structuredClone(x);
const flatten=a=>a.parallel?a.parallel.flatMap(flatten):[a];
const words=a=>actionSpeech(a).flatMap(s=>(s.segments||[s]).map(x=>String(x.text||""))).join(" ");
const lang=p=>String(p.project?.language||p.speechProfile?.lang||"en-IN").toLowerCase().startsWith("hi")?"hi":"en";
const titleOf=(s,i)=>String(s.title||s.type||"Scene "+(i+1));
const clean=s=>String(s).replace(/\s+/g," ").trim();
const cut=(s,n)=>s.length<=n?s:s.slice(0,n-1).trimEnd()+"…";
export const slug=s=>String(s).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"short";
const tag=(s,text,acts)=>{
 const t=s.toLowerCase(),all=(s+" "+text).toLowerCase();
 if(/predict|output|dry run|trace|आउटपुट|अनुमान/.test(t)&&acts.some(a=>["type","run","algorithmStep","pythonRun"].includes(a.action)))return "Predict output";
 if(/mistake|error|bug|infinite|गलती|भूल/.test(t))return "Mistake";
 if(/challenge|practice|quiz|exercise|try|सवाल|अभ्यास|चुनौती/.test(t))return "Challenge";
 if(/hook|analogy|real.life|mango|shop|hostel|market|railway|scenario|उदाहरण|आम|दुकान/.test(t)||/imagine|suppose|कल्पना/.test(all))return "Analogy";
 return "Concept";
};
const opening=/what (you|we) will learn|learning objectives|lesson objectives|^introduction$|^intro$|^outro$|^credits$|क्या सीखेंगे/i;
const contextual=/^(then|next|now|as we saw|as before|previous|iteration [2-9]|step [2-9]|अब |फिर )|dry run.*iteration [2-9]/i;
// Reject scenes whose code/material relies on another scene. Never invent missing output.
function independent(actions){
 let code=false,board=false,material=false;const runs=new Set();
 for(const a of actions.flatMap(flatten)){
  if(a.action==="type"){if(a.append&&!code)return false;code=true;}
  if(a.action==="showMaterial"){material=true;if(a.kind==="code"&&!a.keepCode)code=false;if(a.target==="whiteboard")board=true;}
  if(a.action==="write"||a.action==="drawDiagram")board=true;
  if(a.action==="clearMaterial"){material=false;board=false;}
  if(a.action==="run"&&!code)return false;
  if(a.action==="underline"&&!board)return false;
  if(a.action==="highlight"&&!code&&!board&&!material)return false;
  if(a.action==="pythonRun")runs.add(a.id);
  if(a.action==="pythonView"&&!runs.has(a.runId))return false;
 }
 return true;
}
function tuned(a,mode){
 if(a.parallel)return {...a,parallel:a.parallel.map(x=>tuned(x,mode))};
 const b=clone(a);
 if(mode!=="extract"){
  if(["wait","camera","walk","turn"].includes(b.action)&&Number.isFinite(b.duration))b.duration=Math.min(b.duration,b.action==="wait"?3:1);
  if(focusTarget(b))b.focusHold=Math.min(b.focusHold??3,3);
 }
 return b;
}
export function estimateShort(p){
 let sec=0;
 for(const s of p.scenes){
  const seq=directScene(s,p);
  for(let i=0;i<seq.length;i++){
   const a=seq[i];sec+=estimateAction(a);
   if(a.action==="playClip")sec+=Math.max(0,estimateAction(a.narration||{duration:0})-Number(a.duration||0));
   if(a.action==="speak")sec+=.5*((a.segments||[a]).length);
   if(a.action==="type")sec+=1.2;
   const target=focusTarget(a,seq[i+1]);
   if(target&&p.director?.autoFocus!==false&&s.autoFocus!==false&&a.focusHold!==0){
    const pages=a.action==="type"?Math.max(1,Math.ceil(String(a.text||"").split("\n").length/14)):1;
    sec+=.65+Math.max(pages*2.4,a.focusHold??p.director?.focusHold??4);
   }
  }
 }
 return Math.ceil(sec);
}
const material=(title,text)=>({action:"showMaterial",target:"screen",kind:"text",title,text,fullScreen:true,duration:.25,focusHold:0});
const speak=(speaker,text,style="question")=>({action:"speak",speaker,text,style});
function challenge(actions,language){
 // Only a complete authored code + output pair, without changing the program.
 if(actions.some(a=>a.parallel))return null;
 const pieces=actions.flatMap(flatten),types=pieces.filter(a=>a.action==="type"),runs=pieces.filter(a=>a.action==="run");
 if(types.length!==1||runs.length!==1||types[0].append||pieces.indexOf(types[0])>pieces.indexOf(runs[0]))return null;
 const code=types[0],run=runs[0];
 if(typeof code.text!=="string"||!(typeof run.output==="string"||typeof run.error==="string"))return null;
 const hi=language==="hi";
 return [{...clone(code),duration:Math.min(3,code.duration??3),focusHold:3},
 speak("anita",hi?"इस प्रोग्राम का आउटपुट क्या होगा? सोचिए।":"Can you predict the output of this program?"),
 {action:"wait",duration:3},{...clone(run),duration:.5,hold:1.5,focusHold:3},
 speak("champuter",hi?"स्क्रीन पर दिया गया परिणाम देखिए। अपने जवाब से मिलाइए।":"Compare your answer with the result on screen.","conclusion")];
}
export function generateShorts(source,opts={}){
 if(!source||source.format!=="lwc-classroom-project"||source.version!==1||!Array.isArray(source.scenes)||!source.scenes.length)throw Error("Open a Classroom2 version 1 lesson.");
 const duration=[30,60,90].includes(Number(opts.duration))?Number(opts.duration):60;
 const count=Math.max(1,Math.min(10,Number(opts.count)||5));
 const mode=["extract","reimagine","challenge"].includes(opts.mode)?opts.mode:"reimagine";
 const language=lang(source),hi=language==="hi",wanted=new Set(opts.categories??categories);
 const lesson=clean(source.project?.title||"Classroom lesson"),url=opts.url||"";
 const candidates=[],skipped=[];
 for(let i=0;i<source.scenes.length;i++){
  const s=source.scenes[i],t=titleOf(s,i);
  if(opening.test(t)||!Array.isArray(s.actions)||!s.actions.length)continue;
  const original=s.actions.filter(a=>!["intro","outro"].includes(a.action));
  if(!original.length)continue;
  const acts=original.flatMap(flatten),text=original.map(words).filter(Boolean).join(" ");
  if(!text&&!acts.some(a=>visual.has(a.action)))continue;
  if(!independent(original)){skipped.push(t+" — depends on earlier scene");continue;}
  if(mode!=="challenge"&&contextual.test(t)&&!acts.some(a=>["type","showMaterial","write"].includes(a.action))){skipped.push(t+" — needs surrounding explanation");continue;}
  const category=mode==="challenge"?"Predict output":tag(t,text,acts);
  if(!wanted.has(category))continue;
  let body=mode==="challenge"?challenge(original,language):original.map(a=>tuned(a,mode));
  if(!body){skipped.push(t+" — no complete authored code/output pair");continue;}
  const name=mode==="challenge"?(hi?"आउटपुट बताइए: ":"Predict the output: ")+t:t;
  const p=clone(source);p.project={...p.project,title:name,language:hi?"hi-IN":"en-IN",learningObjectives:[],sourceLesson:lesson};
  p.director={...p.director,autoFocus:true,speakerFocus:true,learningObjectives:false,layout:"auto"};
  p.branding={...p.branding,enabled:false};p.export={...p.export,captions:true,orientation:"portrait",width:1080,height:1920};
  p.classroom={...p.classroom,backgroundMusic:false};
  p.voiceStudio={...p.voiceStudio,mode:language};
  const scene={...clone(s),title:name,actions:body};
  // Keep authored picture when it is the opening action. Otherwise add a compact visual hook.
  if(mode==="reimagine"&&!(body[0]?.action==="showMaterial"&&body[0]?.kind==="image")){
   scene.actions=[material(lesson,name),{action:"wait",duration:1.5},...body];
  }
  if(mode==="reimagine"||mode==="challenge"){
   scene.actions.push(material(lesson,hi?"पूरा पाठ देखें • Learn With Champak":"Watch the full lesson • Learn With Champak"),{action:"wait",duration:1.5});
  }
  p.scenes=[scene];
  const seconds=estimateShort(p);
  if(seconds>duration){skipped.push(t+" — estimated "+seconds+" s exceeds "+duration+" s target");continue;}
  // Favor a narrated, visual, self-contained idea. No promise of virality.
  const score=(text?20:0)+acts.filter(a=>visual.has(a.action)).length*3+
   (category!=="Concept"?9:0)+(acts.some(a=>a.kind==="image")?10:0)+
   Math.min(seconds/duration,1)*10-(/summary/i.test(t)?4:0);
  const stem=language+"-"+String(i+1).padStart(2,"0")+"-"+slug(name);
  const listing=metadata(name,lesson,category,language,url,text);
  p.autoShort={version:1,mode,category,sourceScene:i+1,sourceTitle:t,sourceLesson:lesson,sourceUrl:url,estimatedSeconds:seconds,targetSeconds:duration,language,metadata:listing};
  candidates.push({id:stem,title:name,category,language,seconds,score,sourceIndex:i,project:p,metadata:listing,excerpt:cut(clean(text),260)});
 }
 candidates.sort((a,b)=>b.score-a.score||a.sourceIndex-b.sourceIndex);
 // Prefer category diversity, then fill remaining slots with highest scores.
 const chosen=[],seen=new Set();
 for(const c of candidates)if(!seen.has(c.category)&&chosen.length<count){chosen.push(c);seen.add(c.category);}
 for(const c of candidates)if(!chosen.includes(c)&&chosen.length<count)chosen.push(c);
 return {shorts:chosen,skipped,eligible:candidates.length,language};
}
export function metadata(title,lesson,category,language,url,excerpt=""){
 const hi=language==="hi",tags=[lesson.replace(/\s*\((English|Hinglish)\)/i,""),category,"Learn With Champak","Programming","Education","Shorts"];
 const label=cut(title,85)+" | #Shorts";
 const description=(hi?"इस शॉर्ट में: ":"In this Short: ")+title+".\n"+(excerpt?cut(clean(excerpt),350)+"\n":"")+(hi?"पूरा पाठ: ":"Full lesson: ")+lesson+(url?"\n"+url:"")+"\n\n#LearnWithChampak #Programming #Shorts";
 return {title:label,description,tags,hashtags:["#LearnWithChampak","#Programming","#Shorts"],thumbnail:cut(title,75),social:(hi?"क्या आप इसे समझ पाए? ":"Can you explain it? ")+title+" — Learn With Champak."+(url?"\n"+url:"")};
}
