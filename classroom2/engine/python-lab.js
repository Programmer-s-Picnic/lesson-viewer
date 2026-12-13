// Classroom2 V2.3 adapter for the existing Python Web Editor worker.
// Explicitly trusted teacher-authored code only; same-origin worker is NOT a security sandbox.
export const supportedPackages=["numpy","pandas","matplotlib","scikit-learn","scipy","sympy","pillow"];
const validName=/^[a-zA-Z][a-zA-Z0-9_.-]{0,63}$/;
const enc=s=>new TextEncoder().encode(s).length;
export function validatePythonAction(a,p={}){
 if(a.action==="pythonView"){
  if(typeof a.runId!=="string"||!["trace","output","table","plot"].includes(a.view)||a.index!=null&&(!Number.isInteger(a.index)||a.index<0||a.index>249))throw Error("Invalid pythonView");
  return;
 }
 if(typeof a.id!=="string"||!/^[a-zA-Z0-9_-]{1,50}$/.test(a.id))throw Error("pythonRun needs a unique id");
 if(typeof a.source!=="string"||!a.source.trim()||enc(a.source)>16384)throw Error("Python source must be 1–16 KiB");
 if(a.stdin!=null&&(!Array.isArray(a.stdin)||a.stdin.length>100||a.stdin.some(x=>typeof x!=="string"||enc(x)>1024)))throw Error("Invalid Python stdin");
 const packages=a.packages??p.pythonProject?.packages??[];
 if(!Array.isArray(packages)||packages.length>7||packages.some(x=>!supportedPackages.includes(x)))throw Error("Unsupported Python package; choose "+supportedPackages.join(", "));
 const files={...(p.pythonProject?.files||{}),...(a.files||{})};
 if(Object.keys(files).length>20||Object.entries(files).some(([n,v])=>!validName.test(n)||n.includes("..")||n==="main.py"||typeof v!=="string")||Object.values(files).reduce((n,s)=>n+enc(s),0)>65536)throw Error("Invalid Python project files (20 files, 64 KiB total, no main.py)");
 for(const [key,min,max] of [["timeoutMs",500,30000],["maxEvents",1,250],["stepSeconds",.2,10]])if(a[key]!=null&&(!Number.isFinite(a[key])||a[key]<min||a[key]>max||key!=="stepSeconds"&&!Number.isInteger(a[key])))throw Error("Invalid "+key);
 if(a.expectedOutput!=null&&(typeof a.expectedOutput!=="string"||enc(a.expectedOutput)>16384))throw Error("Invalid expected output");
 if(a.expectedStatus!=null&&!["ok","error","limit"].includes(a.expectedStatus))throw Error("Invalid expected status");
}
export function pythonRuns(p){
 const runs=[],seen=new Set();
 function scan(a){
  if(a.parallel){if(a.parallel.some(b=>["pythonRun","pythonView"].includes(b.action)||b.parallel)) {for(const b of a.parallel)if(hasPython(b))throw Error("Python actions must be sequential");}return;}
  if(a.action==="pythonRun"){validatePythonAction(a,p);if(seen.has(a.id))throw Error("Duplicate pythonRun id: "+a.id);seen.add(a.id);runs.push(a);}
  if(a.action==="pythonView"){validatePythonAction(a,p);if(!seen.has(a.runId))throw Error("pythonView must follow its pythonRun: "+a.runId);}
 }
 for(const scene of p.scenes||[])for(const a of scene.actions||[])scan(a);
 return runs;
}
function hasPython(a){return ["pythonRun","pythonView"].includes(a.action)||a.parallel?.some(hasPython);}
export function runSignature(a,p){return JSON.stringify([a.source,a.stdin||[],a.packages??p.pythonProject?.packages??[],{...(p.pythonProject?.files||{}),...(a.files||{})},a.trace!==false,a.maxEvents??250,a.timeoutMs??3000,a.expectedOutput??null,a.expectedStatus??"ok"]);}
export function checkResult(a,r){
 if(!r||!["ok","error","limit"].includes(r.status)||typeof r.stdout!=="string"||!Array.isArray(r.trace))throw Error("Invalid Python worker result");
 if(r.status!==(a.expectedStatus??"ok"))throw Error(a.id+": "+r.status+" — "+(r.error||r.stderr||"Unexpected Python result"));
 if(a.expectedOutput!=null&&r.stdout!==a.expectedOutput)throw Error(a.id+": actual stdout differs from expectedOutput");
 return r;
}
let serial=0;
export function executePython(a,p,signal,onStatus=()=>{},WorkerType=globalThis.Worker){
 validatePythonAction(a,p);
 if(signal?.aborted)return Promise.reject(new DOMException("Stopped","AbortError"));
 return new Promise((resolve,reject)=>{
  const id=++serial;let worker,timer,settled=false,phase="init";
  const clean=()=>{clearTimeout(timer);signal?.removeEventListener("abort",abort);worker?.terminate();};
  const finish=(error,value)=>{if(settled)return;settled=true;clean();error?reject(error):resolve(value);};
  const abort=()=>finish(new DOMException("Stopped","AbortError"));
  const watchdog=(ms,msg)=>{clearTimeout(timer);timer=setTimeout(()=>finish(Error(a.id+": "+msg)),ms);};
  try{
   worker=new WorkerType(new URL("../../python-starter/editor/super/judge-worker.js?v=classroom23-agg1",import.meta.url));
   signal?.addEventListener("abort",abort,{once:true});
   worker.onerror=e=>finish(Error(a.id+": Python worker failed — "+(e.message||"runtime unavailable")));
   worker.onmessage=e=>{
    const m=e.data||{};if(m.type==="ERR"){finish(Error(a.id+": "+m.message));return;}if(m.id!==id)return;
    try{
     if(m.type==="CLASSROOM_READY"&&phase==="init"){phase="packages";onStatus("Preparing imports for "+a.id);watchdog(120000,"package preparation timed out");worker.postMessage({type:"CLASSROOM_RUN",id,source:a.source,stdin:a.stdin||[],packages:a.packages??p.pythonProject?.packages??[],files:{...(p.pythonProject?.files||{}),...(a.files||{})},maxEvents:a.maxEvents??250,trace:a.trace!==false});}
     else if(m.type==="CLASSROOM_EXECUTING"&&phase==="packages"){phase="run";onStatus("Executing "+a.id);watchdog(a.timeoutMs??3000,"execution timed out; worker terminated");}
     else if(m.type==="CLASSROOM_RESULT"&&phase==="run"){finish(null,checkResult(a,m.result));}
    }catch(err){finish(err);}
   };
   onStatus("Loading Python runtime for "+a.id);watchdog(90000,"Python startup timed out");worker.postMessage({type:"CLASSROOM_INIT",id});
  }catch(e){finish(e);}
 });
}
export async function preparePython(p,cache,signal,onStatus=()=>{},executor=executePython){
 for(const a of pythonRuns(p)){
  if(signal?.aborted)throw new DOMException("Stopped","AbortError");
  const signature=runSignature(a,p);
  if(cache.get(a.id)?.signature===signature)continue;
  const result=await executor(a,p,signal,onStatus);
  const images=await Promise.all((result.plots||[]).map(src=>new Promise((resolve,reject)=>{if(!/^data:image\/png;base64,/.test(src))return reject(Error("Invalid plot image"));const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Plot could not be decoded"));im.src=src;})));
  if(signal?.aborted)throw new DOMException("Stopped","AbortError");
  cache.set(a.id,{signature,source:a.source,files:{...(p.pythonProject?.files||{}),...(a.files||{})},result,images});
 }
 return cache;
}
