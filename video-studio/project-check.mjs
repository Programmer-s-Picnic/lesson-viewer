// Read-only structural preflight; each studio remains the authority for its full schema.
export function inspectProject(p){
 const errors=[],warnings=[],meta=[];let studio=null,scenes=[],duration=null,title="Untitled project";
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 if(!obj(p))return {studio,title,meta,errors:["JSON must contain one project object."],warnings};
 const project=obj(p.project)?p.project:{};
 title=typeof project.title==="string"&&project.title.trim()?project.title:typeof p.title==="string"?p.title:title;
 const formats={"lwc-classroom-project":"classroom2","lwc-classroom-exercise-project":"yoga","lwc-classroom-dance-project":"dance","lwc-singing-project":"singing","lwc-classroom-computer-project":"computer"};
 if(p.schema==="lwc-shorts-factory/1"){
  studio="shorts-factory";duration=p.duration;
  const versions=obj(p.versions)?Object.entries(p.versions):[];
  if(!versions.length)errors.push("Shorts project has no language versions.");
  for(const [lang,v] of versions){if(!["en","hi"].includes(lang))warnings.push("Unrecognized Shorts language key: "+lang);if(!Array.isArray(v?.scenes)||!v.scenes.length){errors.push(lang+": missing scenes.");continue;}timed(v.scenes,duration,lang+": ",false);meta.push(lang.toUpperCase()+": "+v.scenes.length+" scenes");}
  if(!Number.isFinite(duration)||duration<=0)errors.push("Invalid Shorts duration.");
 }else if(typeof p.format==="string"&&Object.hasOwn(formats,p.format)){
  studio=formats[p.format];
  if(p.version!==1)errors.push("Expected project version 1.");
  scenes=Array.isArray(p.scenes)?p.scenes:[];
  if(!scenes.length)errors.push("Project needs at least one scene.");
  meta.push(scenes.length+" scenes");duration=project.duration;
  if(studio==="classroom2"){
   const visit=(as)=>{for(const a of as){if(!obj(a))continue;if(a.action==="pythonRun")return true;if(Array.isArray(a.parallel)&&visit(a.parallel))return true;}return false;};
   for(const [i,s] of scenes.entries()){if(!obj(s)||!Array.isArray(s.actions))errors.push("Scene "+(i+1)+": missing actions array.");else if(!s.actions.length)warnings.push("Scene "+(i+1)+": no actions.");}
   if(!Array.isArray(project.learningObjectives)&&!Array.isArray(p.learningObjectives)&&!scenes.some(s=>/what you will learn|learning objectives|आज.*सीख/i.test(s?.title||"")))warnings.push("Check that the opening includes specific learning objectives.");
   if(scenes.some(s=>Array.isArray(s?.actions)&&visit(s.actions)))warnings.push("Contains executable Python. Review before approving execution inside Classroom2.");
  } else if(studio==="singing"){
   let total=0;for(const [i,s] of scenes.entries()){if(!obj(s)||!Number.isFinite(s.duration)||s.duration<=0||!Array.isArray(s.events)){errors.push("Scene "+(i+1)+": invalid duration/events.");continue;}total+=s.duration;}
   if(Number.isFinite(duration)&&total!==duration)errors.push("Singing scene total differs from project duration.");
  }else{
   if(studio==="yoga"&&/nidra|निद्रा/i.test(title))studio="nidra";
   if(studio==="nidra"&&duration!==1800)warnings.push("The dedicated Yoga Nidra studio expects 30 minutes; verify compatibility before loading.");
   timed(scenes,duration,"",true);
  }
 }else errors.push("Unrecognized project format. Open the intended studio manually; no format conversion is attempted.");
 if(Number.isFinite(duration)&&duration>0)meta.push(Math.floor(duration/60)+"m "+(duration%60)+"s planned");
 const lang=project.language||project.lang||p.speechProfile?.lang;if(typeof lang==="string")meta.push(lang);
 return {studio,title,meta,errors,warnings};
 function timed(list,total,prefix,cues){
  let cursor=0;
  for(const [i,s] of list.entries()){
   if(!obj(s)||!Number.isFinite(s.duration)||s.duration<=0){errors.push(prefix+"scene "+(i+1)+": invalid duration.");continue;}
   if(s.start!==cursor)errors.push(prefix+"scene "+(i+1)+": start should be "+cursor+"s.");
   cursor+=s.duration;
   if(cues){if(!Array.isArray(s.cues))errors.push(prefix+"scene "+(i+1)+": missing cues.");else if(s.cues.some((c,j)=>!obj(c)||!Number.isFinite(c.at)||c.at<0||c.at>=s.duration||typeof c.text!=="string"||(j>0&&c.at<=s.cues[j-1]?.at)))errors.push(prefix+"scene "+(i+1)+": invalid cue times or text.");}
  }
  if(!Number.isFinite(total)||total<=0)errors.push(prefix+"invalid declared duration.");
  else if(Math.abs(total-cursor)>1e-6)errors.push(prefix+"scene durations total "+cursor+"s, not "+total+"s.");
 }
}
