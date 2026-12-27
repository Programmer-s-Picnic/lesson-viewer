import {validate,actions} from "./engine/player.js?v=23.1";
export const sample = "TITLE: Why binary search is fast\nLANGUAGE: en-IN\nOBJECTIVE: Explain how binary search halves the search space.\nOBJECTIVE: Predict the next comparison.\n\nSCENE: Visual hook\nMATERIAL: text | Guess the number | 1  2  3  4  5  6  7  8\nChamputer: Can you guess my number in three questions?\nAnita: Only three? Let me try!\nWAIT: 2\n\nSCENE: The method\nCLEAR\nWALK: Champuter whiteboard 1.4\nWRITE: Divide the search space into two halves.\nChamputer: We eliminate half of the remaining candidates each time.\nAnita: So sorting makes this possible!\nCODE:\n    mid = (low + high) // 2\nEND\nWAIT: 3";
export function compile(source){
 const p={format:"lwc-classroom-project",version:1,project:{title:"",channel:"Learn With Champak",website:"https://www.learnwithchampak.live/",language:"en-IN",learningObjectives:[],cast:["champuter","anita"]},classroom:{audience:false,anita:true,livingMotion:true,backgroundMusic:{enabled:true,volume:.10}},teacher:{character:"champuter",initialPosition:"whiteboard"},director:{enabled:true,autoFocus:true,speakerFocus:true,learningObjectives:true},voiceStudio:{mode:"auto"},assets:{},scenes:[]};
 let scene=null;const lines=source.replace(/\r/g,"").split("\n");
 const fail=(n,m)=>{throw Error("Line "+(n+1)+": "+m)};
 const duration=(s,n)=>{const v=Number(s);if(!s||!Number.isFinite(v)||v<0||v>600)fail(n,"Duration must be 0–600 seconds");return v};
 const actor=(s,n)=>{s=s?.toLowerCase();if(!["champuter","anita"].includes(s))fail(n,"Use Champuter or Anita");return s};
 for(let i=0;i<lines.length;i++){const n=i,l=lines[i].trim();if(!l||l.startsWith("#"))continue;
 const m=/^([a-z]+)\s*:\s*(.*)$/i.exec(l), k=m?.[1].toUpperCase()||l.toUpperCase(),v=m?.[2]||"";
 const need=()=>{if(!v.trim())fail(n,"Missing value for "+k);return v};
 if(["TITLE","LANGUAGE","OBJECTIVE","ASSET"].includes(k)){if(scene)fail(n,"Metadata must precede scenes");need();if(k==="TITLE")p.project.title=v;else if(k==="LANGUAGE"){if(!["en-IN","hi-IN"].includes(v))fail(n,"Use en-IN or hi-IN");p.project.language=v;}else if(k==="OBJECTIVE")p.project.learningObjectives.push(v);else {const j=v.indexOf(" ");if(j<1||!/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(v.slice(j+1)))fail(n,"ASSET: name embedded image data URI");p.assets[v.slice(0,j)]=v.slice(j+1);}continue;}
 if(k==="SCENE"){scene={id:"scene-"+(p.scenes.length+1),title:need(),type:"lesson",actions:[]};p.scenes.push(scene);continue;}
 if(!scene)fail(n,"Start a SCENE first");
 let a;const words=v.split(/\s+/);
 if(k==="CHAMPUTER"||k==="ANITA"){const who=actor(k,n);a={action:"speak",speaker:who,segments:[{speaker:who,text:need(),style:who==="anita"?"friendly":"explain",gesture:"explain"}]};}
 else if(k==="WAIT")a={action:"wait",duration:duration(v,n)};
 else if(k==="CLEAR")a={action:"clearMaterial"};
 else if(k==="ERASE")a={action:"erase",actor:"champuter",duration:2};
 else if(k==="WRITE")a={action:"write",actor:"champuter",text:need(),duration:3};
 else if(k==="CAMERA"){if(!["wide","board","desk","screen","boardClose","screenClose"].includes(words[0]))fail(n,"Unknown camera target");a={action:"camera",target:words[0],duration:duration(words[1]||".5",n)};}
 else if(k==="WALK"||k==="TURN"||k==="GESTURE"){const who=actor(words[0],n),target=words[1];const allowed=k==="WALK"?["center","whiteboard","computer","screen"]:k==="TURN"?["camera","whiteboard","computer","screen","left","right"]:["wave","point","namashkar"];if(!allowed.includes(target))fail(n,"Unknown "+k+" target");a={action:k.toLowerCase(),actor:who,[k==="GESTURE"?"name":"target"]:target,duration:duration(words[2]||"2",n)};}
 else if(k==="MATERIAL"){const [kind,title,...rest]=v.split("|").map(s=>s.trim());if(!["text","code","image"].includes(kind)||!title||!rest.length)fail(n,"Use kind | title | text or asset name");a={action:"showMaterial",kind,title,fullScreen:true,duration:1};if(kind==="image"){a.asset=rest.join("|");if(!Object.hasOwn(p.assets,a.asset))fail(n,"Unknown image asset");}else a.text=rest.join(" | ");}
 else if(k==="CODE"||k==="TYPE"){const block=[];while(++i<lines.length&&lines[i].trim()!=="END")block.push(lines[i]);if(i===lines.length)fail(n,"Missing END");if(!block.length)fail(n,"Empty code block");const t=block.join("\n");a=k==="CODE"?{action:"showMaterial",kind:"code",title:v||"Code",text:t,fullScreen:true,duration:1}:{action:"type",actor:actor(v||"Anita",n),text:t,duration:3};}
 else if(k==="RUN")a={action:"run",actor:"anita",output:need(),duration:.6,hold:2};
 else if(k==="ACTION"){try{a=JSON.parse(need());}catch(e){fail(n,"Invalid action JSON: "+e.message);}if(!a||Array.isArray(a)||typeof a!=="object"||(!a.parallel&&!actions.has(a.action)))fail(n,"Unknown native action");}
 else fail(n,"Unknown command: "+k);
 scene.actions.push(a);
 }
 if(!p.project.title)throw Error("TITLE is required");if(!p.project.learningObjectives.length)throw Error("At least one OBJECTIVE is required");if(p.scenes.some(s=>!s.actions.length))throw Error("Every scene needs an action");return validate(p);
}
function mount(){
 const panel=document.getElementById("screenplayPanel");if(!panel)return;
 const q=id=>document.getElementById(id), editor=q("screenplayText"), status=q("screenplayStatus");
 try{editor.value=localStorage.getItem("lwc-classroom2-screenplay-v1")??sample;}catch{editor.value=sample;}
 editor.addEventListener("input",()=>{try{localStorage.setItem("lwc-classroom2-screenplay-v1",editor.value)}catch{}});
 function apply(play){try{if(q("apply").disabled)throw Error("Stop playback or recording first.");const p=compile(editor.value);q("json").value=JSON.stringify(p,null,2);q("apply").click();if(!q("status").textContent.startsWith("Ready:"))throw Error(q("status").textContent||"Lesson could not be applied.");status.textContent="Compiled "+p.scenes.length+" scenes. "+(play?"Starting playback.":"Lesson loaded.");if(play)q("play").click();}catch(e){status.textContent=e.message;}}
 q("screenplayValidate").onclick=()=>{try{const p=compile(editor.value);status.textContent="Valid screenplay: "+p.scenes.length+" scenes.";}catch(e){status.textContent=e.message;}};
 q("screenplayApply").onclick=()=>apply(false);q("screenplayPlay").onclick=()=>apply(true);
 q("screenplaySample").onclick=()=>{if(confirm("Replace screenplay draft with sample?")){editor.value=sample;editor.dispatchEvent(new Event("input"));}};
 q("screenplaySave").onclick=()=>{const u=URL.createObjectURL(new Blob([editor.value],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="lesson.screenplay.txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 q("screenplayOpen").onchange=async e=>{const f=e.target.files[0];if(f&&confirm("Replace screenplay draft with this file?")){editor.value=await f.text();editor.dispatchEvent(new Event("input"));}e.target.value="";};
}
mount();

