import {inspectProject} from "./project-check.mjs?v=2";
const $=id=>document.getElementById(id);
const rows=[
["classroom2","Teaching","Classroom2","V2.4","../classroom2/","Animated bilingual teaching, intelligent camera, full-screen materials and scene preview."],
["screenplay","Teaching","Screenplay Studio","Classroom2","../classroom2/#screenplayPanel","Write, validate and play a plain-text screenplay."],
["syntax","Teaching","Screenplay syntax","Reference","../classroom2/screenplay-syntax.html","Narration commands, scenes, actions and worked examples."],
["python","Teaching","Python Super Editor","Browser editor","../python-starter/editor/super/","Run and demonstrate Python programs."],
["shorts-factory","Shorts & reels","Shorts Factory","V2.0","../classroom2/shorts-factory.html","Build, preview and record bilingual educational Shorts."],
["auto-shorts","Shorts & reels","Auto Shorts","Classroom2","../classroom2/auto-shorts.html","Turn complete classroom lessons into portrait short projects."],
["reelmaker","Shorts & reels","Reel Maker","Multimedia","../reelmaker/","Create multimedia reels with text, pictures and narration."],
["edushort","Shorts & reels","EduShorts Maker","Slides","../shorts/","Quick code, question and answer slides."],
["enhanced","Shorts & reels","EduShorts Enhanced","Photo reels","../sshorts/","Photo animation, narration and captions."],
["yoga","Wellness & performance","Morning Exercise / Pranayama","V0.1.70 · current","../classroom1/yoga.html","Latest animated mobility and breathing engine, single or mirror view."],
["nidra","Wellness & performance","Yoga Nidra","V0.1.39 · current","../classroom1/nidra.html","Dedicated 30-minute guided relaxation studio."],
["dance","Wellness & performance","Dance Studio","V0.1.2","../classroom1/dance.html","Beginner choreography and beat-based movement."],
["singing","Wellness & performance","Singing Studio","V1.0","../classroom1/singing.html","Pitch practice, guided vocal exercises and recording."],
["computer","Wellness & performance","Healthy Living / Computer Use","Classroom2","../classroom2/computer.html","Posture and computer-use awareness scenes."],
["voice","Production tools","Voice Studio","Local setup","https://github.com/Programmer-s-Picnic/voice-studio","Separate voice engine and setup instructions."],
["voice-recorder","Production tools","Speech-to-text Recorder","Audio","../sound%20and%20video/voice-recorder/","Capture voice and transcribe speech."],
["composer","Production tools","Music Composer","Audio","../recorder/singer/","Record your own audio using microphone and instruments."],
["tabla","Production tools","Tabla Player","Audio","../recorder/tabla/","Create rhythmic patterns."],
["sitar","Production tools","Sitar Player","Audio","../recorder/sitar/","Create note sequences."],
["image","Production tools","Image Generator","Assets","../sound%20and%20video/imagecreate.html","Create visual teaching assets."],
["classroom1","Classic","Classroom1","Classic","../classroom1/","Earlier teaching engine for existing lessons."],
["local","Classic","Classroom Local","Local setup","https://github.com/Programmer-s-Picnic/lesson-viewer/tree/main/classroom-local","Offline-oriented classroom snapshot and Windows launch instructions."],
["shorts1","Classic","EduShorts Maker 1","Classic","../sshorts1/","Earlier enhanced Shorts editor."],
["yoga41","Classic","Yoga Studio (earlier)","V0.1.41","../classroom2/yoga.html","Earlier exercise studio retained for compatibility."],
["nidra37","Classic","Yoga Nidra (earlier)","V0.1.37","../classroom2/nidra.html","Earlier relaxation studio retained for compatibility."],
["computer1","Classic","Computer Use (earlier)","Classic","../classroom1/computer.html","Earlier healthy living studio."]
];
const studios=rows.map(([id,category,name,version,url,desc])=>({id,category,name,version,url,desc}));const byId=id=>studios.find(s=>s.id===id);
function read(key,fallback){try{return JSON.parse(localStorage.getItem("lwc.studios."+key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem("lwc.studios."+key,JSON.stringify(value))}catch{}}
function list(key){const v=read(key,[]);return Array.isArray(v)?v.filter(x=>typeof x==="string"&&byId(x)):[]}
let favorites=list("favorites"),recent=list("recent");
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function launchLink(s,label,cls){const a=el("a",label,cls);a.href=s.url;a.dataset.launch=s.id;return a;}
document.addEventListener("click",e=>{const a=e.target.closest?.("a[data-launch]");if(!a)return;const id=a.dataset.launch;if(!byId(id))return;recent=[id,...recent.filter(x=>x!==id)].slice(0,5);write("recent",recent);renderRecent();});
function renderRecent(){const h=$("recent");h.replaceChildren();h.hidden=!recent.length;if(h.hidden)return;h.append(el("h3","Recently opened"));const g=el("div",undefined,"recent-links");for(const id of recent)g.append(launchLink(byId(id),byId(id).name));h.append(g)}
function render(){const q=$("q").value.trim().toLowerCase(),cat=$("category").value,only=$("favoriteOnly").checked,filtered=studios.filter(s=>(cat==="all"||s.category===cat)&&(!only||favorites.includes(s.id))&&(!q||[s.name,s.desc,s.version,s.category].join(" ").toLowerCase().includes(q)));const host=$("studioGroups");host.replaceChildren();for(const category of [...new Set(filtered.map(s=>s.category))]){const section=el("section",undefined,"group"),grid=el("div",undefined,"grid");section.append(el("h3",category==="Classic"?"Classic & local":category),grid);for(const s of filtered.filter(x=>x.category===category)){const card=el("article",undefined,"tool"),top=el("div",undefined,"tool-top"),star=el("button",favorites.includes(s.id)?"★":"☆","favorite");star.type="button";star.setAttribute("aria-label","Favorite "+s.name);star.setAttribute("aria-pressed",String(favorites.includes(s.id)));star.onclick=()=>{favorites=favorites.includes(s.id)?favorites.filter(x=>x!==s.id):[...favorites,s.id];write("favorites",favorites);render();[...document.querySelectorAll(".favorite")].find(x=>x.getAttribute("aria-label")===star.getAttribute("aria-label"))?.focus();};top.append(el("h4",s.name),star);card.append(top,el("span",s.version,"version"),el("p",s.desc),launchLink(s,s.url.startsWith("https://github")?"View setup ↗":"Open studio ↗"));grid.append(card);}host.append(section)}$("count").textContent=filtered.length+" studios";$("empty").hidden=filtered.length!==0;}
for(const id of ["q","category","favoriteOnly"])$(id).addEventListener(id==="q"?"input":"change",render);
$("clear").onclick=()=>{$("q").value="";$("category").value="all";$("favoriteOnly").checked=false;render();$("q").focus()};
function checklist(){const raw=read("checklist",{});const state=raw&&typeof raw==="object"?raw:{};for(const c of document.querySelectorAll("[data-check]")){c.checked=state[c.dataset.check]===true;c.onchange=()=>{state[c.dataset.check]=c.checked;write("checklist",state)}}}
$("resetChecklist").onclick=()=>{write("checklist",{});checklist()};
let request=0;
$("projectFile").addEventListener("change",async e=>{const file=e.target.files?.[0],id=++request;if(!file)return;const h=$("projectResult");h.replaceChildren(el("p","Checking "+file.name+"…"));try{if(file.size>100*1024*1024)throw Error("File exceeds the 100 MB preflight limit. Open it directly in its intended studio.");const project=JSON.parse((await file.text()).replace(/^\uFEFF/,""));if(id!==request)return;const report=inspectProject(project);h.replaceChildren(el("div",report.title,"result-title"),el("p",file.name));const meta=el("div",undefined,"result-meta");for(const m of report.meta)meta.append(el("span",m));h.append(meta,el("strong",report.errors.length?"Structural problems found":"Basic structure check passed",report.errors.length?"error":"ok"));if(report.errors.length||report.warnings.length){const list=el("ul",undefined,"result-list");for(const v of report.errors)list.append(el("li",v,"error"));for(const v of report.warnings)list.append(el("li",v,"warn"));h.append(list)}if(report.studio){const s=byId(report.studio);h.append(el("p","Recommended: "+s.name+". Open your original JSON using the studio’s file picker. The studio performs its own full validation."),launchLink(s,"Open "+s.name+" ↗","primary"));}}catch(err){if(id===request)h.replaceChildren(el("p","Could not inspect project: "+err.message,"error"));}finally{if(id===request)e.target.value="";}});
function brand(){const host=$("brandPreview"),select=$("brandQR"),api=globalThis.LWCBranding;if(!api){select.disabled=true;$("brandStatus").textContent="Branding module unavailable. Reload to retry.";return;}host.replaceChildren();select.value=api.getQRMode();api.attachDOM(host);$("brandStatus").textContent="Preference saved for studios opened on this browser.";}
$("brandQR").onchange=()=>{globalThis.LWCBranding?.setQRMode($("brandQR").value);brand()};
function readiness(){const host=$("readiness");host.replaceChildren();const checks=[["Speech synthesis",!!globalThis.speechSynthesis],["Canvas recording",typeof HTMLCanvasElement.prototype.captureStream==="function"],["MediaRecorder",!!globalThis.MediaRecorder],["Display/audio sharing",!!navigator.mediaDevices?.getDisplayMedia]];for(const [name,ok] of checks){const li=el("li");li.append(el("span",name),el("strong",ok?"Available":"Unavailable",ok?"ok":"warn"));host.append(li)}const voices=globalThis.speechSynthesis?.getVoices()||[];for(const [name,pattern] of [["Madhur",/madhur|मधुर/i],["Swara",/swara|स्वरा/i],["Ravi",/\bravi\b|रवि/i],["Neerja",/neerja|नीरजा/i]]){const available=voices.some(v=>pattern.test(v.name));const li=el("li");li.append(el("span",name),el("strong",available?"Detected":voices.length?"Not detected":"Voice list empty",available?"ok":"warn"));host.append(li)}}
$("refresh").onclick=readiness;globalThis.speechSynthesis?.addEventListener("voiceschanged",readiness);checklist();renderRecent();render();brand();readiness();
