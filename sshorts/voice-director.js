"use strict";
// Natural Voice Studio: offline rule-based direction, no external services.
window.VoiceDirector=(()=>{
 const defaults={style:"natural",smart:true,pitch:100,volume:92,speed:100,expression:40,variation:30,pauses:55,
 dictionary:"NumPy = num pie\nPyTorch = pie torch\nSQL = sequel\nJSON = jay son\nAPI = A P I"};
 const styles={natural:[1,1,1,1],warm:[.94,1.025,.97,1.15],energetic:[1.07,1.04,1.04,.8],calm:[.9,.98,.94,1.3]};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const config=()=>({...defaults,...(state.voiceStudio||{})});
 const clean=text=>String(text||"").replace(/<br\s*\/?>/gi," ").replace(/\s+/g," ").trim();
 const tag=/\[(?:\/?(?:normal|curious|question|excited|emphasis|serious|soft|slow|reset)|(?:pitch|volume|rate|pause)\s*=\s*\d+(?:\.\d+)?(?:\s+(?:pitch|volume|rate|pause)\s*=\s*\d+(?:\.\d+)?)*)\]/gi;
 const presets={normal:{},curious:{pitch:1.16,volume:.8,rate:.95},question:{pitch:1.2,volume:.85,rate:.9},excited:{pitch:1.18,volume:1,rate:1.08},emphasis:{pitch:1.08,volume:1,rate:.85},serious:{pitch:.9,volume:.9,rate:.85},soft:{pitch:.95,volume:.6,rate:.9},slow:{pitch:1,volume:.85,rate:.75}};
 const plain=text=>clean(String(text||"").replace(tag," "));
 function marked(text){
   const out=[];let cursor=0,settings={},offset=0,pending=0;
   function add(raw){for(const p of clauses(raw)){if(out.length)offset++;out.push({...p,start:offset,settings:{...settings},before:pending});offset+=p.text.length;pending=0;}}
   for(const m of String(text||"").matchAll(tag)){
     add(String(text).slice(cursor,m.index));cursor=m.index+m[0].length;
     const key=m[0].slice(1,-1).toLowerCase().trim();
     if(key==="reset"||key==="normal"||key.startsWith("/"))settings={};
     else if(Object.hasOwn(presets,key))settings={...presets[key]};
     else for(const a of key.matchAll(/(pitch|volume|rate|pause)\s*=\s*(\d+(?:\.\d+)?)/g)){
       if(a[1]==="pause"){if(out.length)out[out.length-1].explicitPause=clamp(+a[2],0,10000);else pending=clamp(+a[2],0,10000);}
       else settings[a[1]]=+a[2];
     }
   }
   add(String(text||"").slice(cursor));return out;
 }
 function clauses(text){
   const source=clean(text),out=[],re=/[^.!?;:\n]+(?:[.!?;:\n]+|$)/g;let m;
   while((m=re.exec(source))){const value=m[0].trim();if(value)out.push({text:value,start:m.index+m[0].indexOf(value)});}
   return out.length?out:(source?[{text:source,start:0}]:[]);
 }
 function dictionary(text,entries){
   const mappings=String(entries||"").split(/\r?\n/).slice(0,100).map(line=>{
     const i=line.indexOf("=");return i>0?[line.slice(0,i).trim(),line.slice(i+1).trim()]:null;
   }).filter(x=>x&&x[0]&&x[1]&&x[0].length<=60&&x[1].length<=120).sort((a,b)=>b[0].length-a[0].length);
   let result=text;
   for(const [from,to] of mappings){
     const escaped=from.replace(/[-/\\^$*+?.()|[\]{}]/g,"\\$&");
     const left=/^\w/.test(from)?"\\b":"",right=/\w$/.test(from)?"\\b":"";
     result=result.replace(new RegExp(left+escaped+right,"gi"),()=>to);
   }
   return result;
 }
 function detect(text){
   if(/\?$/.test(text))return "question";
   if(/!$/.test(text)||/\b(congratulations|amazing|excellent|wow)\b/i.test(text))return "excited";
   if(/\b(warning|careful|avoid|never|don't|error|danger)\b/i.test(text))return "caution";
   if(/\b(remember|important|key|notice|note that|must)\b/i.test(text))return "emphasis";
   if(/\b(try|practice|your turn|can you)\b/i.test(text))return "invitation";
   return "explain";
 }
 function plan(text,slide,options={}){
   const cfg=config(),style=styles[cfg.style]||styles.natural;
   const override=slide?.voiceDirections||{};
   const baseRate=clamp(Number(options.rate||slide?.speechRate||document.getElementById("ttsNarrationRate")?.value||1),.6,1.5);
   return marked(text).map((piece,i)=>{
     const manual=override[i]||{};
     const mode=manual.mode&&manual.mode!=="auto"?manual.mode:(cfg.smart?detect(piece.text):"explain");
     const intent={explain:[0,0,0],question:[.065,.025,.04],excited:[.075,.06,.05],
      caution:[-.04,-.075,-.05],emphasis:[.055,-.045,.045],invitation:[.035,.015,.015]}[mode]||[0,0,0];
     const energy=clamp(Number(cfg.expression),0,100)/100;
     const variation=clamp(Number(cfg.variation),0,100)/100;
     const contour=Math.sin(i*1.618)*.045*variation;
     const pitch=clamp(Number(cfg.pitch)/100*style[1]+intent[0]*energy+contour,.65,1.4);
     const rate=clamp(baseRate*Number(cfg.speed)/100*style[0]*(1+intent[1]*energy-contour*.2),.6,1.5);
     const volume=clamp(Number(cfg.volume)/100*style[2]+intent[2]*energy+contour*.4,.35,1);
     const pause=clamp(Math.round((75+Number(cfg.pauses)*2.5)*style[3]+(/[.!?]$/.test(piece.text)?110:0)+Number(manual.pause||0)),0,1500);
     const value=(key,fallback,min,max)=>{const raw=piece.settings?.[key]??manual[key];return raw==null||raw===""||!Number.isFinite(Number(raw))?fallback:clamp(Number(raw),min,max);};
     return {...piece,index:i,mode,spoken:dictionary(piece.text,cfg.dictionary),pitch:value("pitch",pitch,.5,2),rate:value("rate",rate,.5,2),volume:value("volume",volume,0,1),pause:piece.explicitPause??pause};
   });
 }
 function render(){
   const box=document.getElementById("voiceDirectionRows");if(!box)return;
   const slide=current(),entries=slide?plan(slide.narrationText||slide.content||"",slide):[];
   box.replaceChildren();
   if(!entries.length){box.textContent="Enter narration to edit sentence direction.";return;}
   for(const entry of entries){
     const label=document.createElement("label");label.className="voice-direction-item";
     const summary=document.createElement("span");summary.textContent=(entry.index+1)+". "+entry.text;summary.style.display="block";
     const controls=document.createElement("div");controls.className="two";
     const sel=document.createElement("select");
     for(const [value,name] of [["auto","Auto-detect"],["explain","Explanation"],["question","Question"],["excited","Excited"],["caution","Caution"],["emphasis","Emphasize"],["invitation","Invitation"]]){
       const opt=document.createElement("option");opt.value=value;opt.textContent=name;sel.append(opt);
     }
     sel.value=slide?.voiceDirections?.[entry.index]?.mode||"auto";
     sel.setAttribute("aria-label","Sentence "+(entry.index+1)+" delivery");
     sel.onchange=()=>{const target=current();if(!target)return;target.voiceDirections||={};
       target.voiceDirections[entry.index]={...(target.voiceDirections[entry.index]||{}),mode:sel.value};saveLocal();};
     const pause=document.createElement("input");pause.type="number";pause.min="0";pause.max="1500";pause.step="50";
     pause.value=slide?.voiceDirections?.[entry.index]?.pause||0;
     pause.title="Additional pause after sentence (milliseconds)";
     pause.setAttribute("aria-label","Extra pause after sentence in milliseconds");
     pause.onchange=()=>{const target=current();if(!target)return;target.voiceDirections||={};
       target.voiceDirections[entry.index]={...(target.voiceDirections[entry.index]||{}),pause:clamp(Number(pause.value)||0,0,1500)};saveLocal();};
     controls.append(sel,pause);
     for(const [key,min,max] of [["pitch",.5,2],["volume",0,1],["rate",.5,2]]){
       const field=document.createElement("label");field.textContent=key+" (blank = auto)";
       const input=document.createElement("input");input.type="number";input.min=min;input.max=max;input.step=".01";
       input.placeholder=entry[key].toFixed(2);input.value=slide.voiceDirections?.[entry.index]?.[key]??"";
       input.onchange=()=>{slide.voiceDirections||={};const d=slide.voiceDirections[entry.index]||={};
         if(input.value==="")delete d[key];else d[key]=clamp(Number(input.value),min,max);
         if(slide.narrationKind==="synthesized"){slide.narrationAudio="";slide.narrationDuration=0;slide.narrationName="";slide.narrationKind="";}saveLocal();};
       field.append(input);controls.append(field);
     }
     label.append(summary,controls);box.append(label);
   }
 }
 function syncControls(){
   const cfg=config();
   for(const key of ["style","pitch","volume","speed","expression","variation","pauses","dictionary","smart"]){
     const el=document.getElementById(key==="style"?"speechStyle":"voice-"+key);if(!el)continue;
     if(el.type==="checkbox")el.checked=!!cfg[key];else el.value=cfg[key];
     const out=document.getElementById("voice-"+key+"-out");
     if(out)out.textContent=el.value+(["pitch","volume","speed"].includes(key)?"%":"");
   }
 }
 function initialize(){
   const cfg=config();
   for(const key of ["style","pitch","volume","speed","expression","variation","pauses","dictionary","smart"]){
     const el=document.getElementById(key==="style"?"speechStyle":"voice-"+key);if(!el)continue;
     if(el.type==="checkbox")el.checked=!!cfg[key];else el.value=cfg[key];
     const output=document.getElementById("voice-"+key+"-out");
     const show=()=>{if(output)output.textContent=el.value+(["pitch","volume","speed"].includes(key)?"%":"");};
     show();
     el.addEventListener("input",()=>{
       state.voiceStudio||={...defaults};
       state.voiceStudio[key]=el.type==="checkbox"?el.checked:el.type==="range"?Number(el.value):el.value;
       saveLocal();show();if(key==="smart")render();
     });
   }
   const original=loadEditor;
   loadEditor=function(){original();syncControls();render();};
   document.getElementById("narrationText")?.addEventListener("input",render);
   document.getElementById("voiceDirectionReset")?.addEventListener("click",()=>{
     const slide=current();if(!slide)return;slide.voiceDirections={};saveLocal();render();
   });
   render();
 }
 return {defaults,config,clauses,plain,plan,render,syncControls,initialize};
})();
window.VoiceDirector.initialize();
