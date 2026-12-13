// Director V2: helpers for existing project format v1.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function focusTarget(a,next){
 if(!a||a.fullScreen===false||a.autoFocus===false||a.keepWriting)return null;
 if(["write","underline","drawDiagram"].includes(a.action))return ["write","underline","drawDiagram","erase"].includes(next?.action)?null:"board";
 if(a.action==="showMaterial")return a.kind==="code"&&next?.action==="type"?null:a.target==="whiteboard"?"board":"screen";
 if(a.action==="type")return "code";
 if(a.action==="run")return "output";
 return null;
}
export function readingSeconds(a,s,p){
 const override=a.focusHold??p.director?.focusHold;
 if(Number.isFinite(override))return clamp(override,0,60);
 const value=a.action==="run"?s.output:a.action==="type"?s.code:a.action==="drawDiagram"?a.commands?.map(c=>c.text||"").join(" "):a.action==="write"||a.action==="underline"?s.board?.map(x=>x.text).join(" "):a.text||a.title||"";
 return clamp(2.4+String(value||"").length/65,2.4,11);
}
export function speakerFrame(x,portrait=false){
 const w=portrait?405:720,h=portrait?720:405;
 return [clamp((Number.isFinite(x)?x:640)-w/2,0,1280-w),portrait?0:280,w,h];
}
export function expressive(q,a,s){
 const style=s.style||a.style||(/[?？]\s*$/.test(s.text||"")?"question":"explain");
 const map={question:[.93,.10],emphasis:[.91,.12],conclusion:[.92,-.03],invitation:[1.01,.06],excited:[1.06,.14],curious:[.95,.08],calm:[.90,-.06],explain:[1,.015]};
 const [rate,pitch]=map[style]||map.explain;
 return {...q,rate:s.rate!=null||a.rate!=null?q.rate:clamp(q.rate*rate,.6,1.5),pitch:s.pitch!=null||a.pitch!=null?q.pitch:clamp(q.pitch+pitch,0,2)};
}
export function pronunciation(text,lang,dictionary={}){
 let out=String(text);
 if(/^hi(?:-|$)/i.test(lang))dictionary={bade:"बड़े",gin:"गिन",dus:"दस",...dictionary};
 for(const [word,value] of Object.entries(dictionary||{})){
  if(!word||typeof value!=="string")continue;
  const pattern=word.replace(/[.*+?^{}$()|[\]\\]/g,"\\$&");
  out=out.replace(new RegExp("(^|[^\\p{L}\\p{N}_])("+pattern+")(?=$|[^\\p{L}\\p{N}_])","giu"),(_,prefix)=>prefix+value);
 }
 return out;
}
export class BackgroundMusic{
 constructor(){this.context=null;this.source=null;this.gain=null;}
 async start(config){
  if(config===false||config?.enabled===false)return;
  const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;
  this.context??=new AC();const ctx=this.context;await ctx.resume();this.stop();
  const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,16*rate,rate),data=buffer.getChannelData(0),chords=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
  for(let i=0;i<data.length;i++){const t=i/rate,bar=Math.floor(t/4),env=Math.sin(Math.PI*(t%4)/4)**2;let v=0;for(const f of chords[bar])v+=Math.sin(2*Math.PI*f*t)*.12+Math.sin(2*Math.PI*f*2*t)*.015;data[i]=v*env;}
  this.level=clamp(Number.isFinite(config?.volume)?config.volume:.10,0,.4);this.duckLevel=clamp(Number.isFinite(config?.duck)?config.duck:.06,0,1);
  const g=ctx.createGain(),src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;g.gain.value=this.level;src.connect(g);g.connect(ctx.destination);src.start();this.source=src;this.gain=g;
 }
 duck(on){if(!this.gain)return;const t=this.context.currentTime,g=this.gain.gain;g.cancelScheduledValues(t);g.setTargetAtTime(this.level*(on?this.duckLevel:1),t,on?.055:.3);}
 stop(){if(this.source){try{this.source.stop()}catch{}this.source.disconnect();this.gain?.disconnect();}this.source=null;this.gain=null;}
}
export function validateDiagram(a){
 if(!Array.isArray(a.nodes)||!a.nodes.length||a.nodes.length>20)throw Error("diagramStep needs 1–20 nodes");
 const ids=new Set();for(const n of a.nodes){if(!n||typeof n.id!=="string"||ids.has(n.id)||typeof n.label!=="string"||n.label.length>80||!Number.isFinite(n.x)||!Number.isFinite(n.y)||n.x<0||n.x>1||n.y<0||n.y>1)throw Error("Invalid diagram node");ids.add(n.id);}
 if(a.edges!=null&&!Array.isArray(a.edges))throw Error("Invalid diagram edges");
 for(const e of a.edges||[])if(!e||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)throw Error("Invalid diagram edge");
 if(a.focus!=null&&(!Array.isArray(a.focus)||a.focus.some(id=>!ids.has(id))))throw Error("Invalid diagram focus");
}
export function drawDiagramStep(canvas,d,caption=""){
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height,u=Math.min(w/1280,h/720),pad=42*u,top=105*u,bottom=caption?125*u:40*u,ww=w-2*pad,hh=h-top-bottom,focus=new Set(d.focus||[]),progress=d.progress??1;
 c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle="#102139";c.fillRect(0,0,w,h);
 c.font="bold "+Math.round(34*u)+"px system-ui";c.fillStyle="#e8f2ff";c.textAlign="center";c.fillText(d.title||"Diagram",w/2,55*u,w-2*pad);
 const nodes=d.nodes.map(n=>({...n,px:pad+ww*(.12+.76*n.x),py:top+hh*(.10+.8*n.y)})),map=new Map(nodes.map(n=>[n.id,n])),bw=Math.min(160*u,ww/Math.max(2,Math.min(5,nodes.length))),bh=54*u;
 for(const e of d.edges||[]){const a=map.get(e.from),b=map.get(e.to),dx=b.px-a.px,dy=b.py-a.py,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,dist=Math.min(len*.35,Math.min(bw/2/Math.max(.001,Math.abs(ux)),bh/2/Math.max(.001,Math.abs(uy)))),x=a.px+ux*dist,y=a.py+uy*dist,tx=b.px-ux*dist,ty=b.py-uy*dist,k=clamp(progress*2,0,1),ex=x+(tx-x)*k,ey=y+(ty-y)*k;c.strokeStyle=e.active?"#fbbf24":"#7e9cba";c.lineWidth=3*u;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();if(e.directed!==false&&k>.99){c.beginPath();c.moveTo(tx-12*u*ux+6*u*uy,ty-12*u*uy-6*u*ux);c.lineTo(tx,ty);c.lineTo(tx-12*u*ux-6*u*uy,ty-12*u*uy+6*u*ux);c.stroke();}}
 nodes.forEach((n,i)=>{c.globalAlpha=clamp(progress*nodes.length-i+.5,0,1);c.fillStyle=focus.has(n.id)?"#fcd77a":"#d9eafa";c.beginPath();c.roundRect(n.px-bw/2,n.py-bh/2,bw,bh,9*u);c.fill();c.fillStyle="#18324a";c.font="bold "+Math.round(23*u)+"px system-ui";c.textBaseline="middle";c.fillText(n.label,n.px,n.py,bw-14*u);});c.globalAlpha=1;
 if(caption){c.fillStyle="#071625";c.fillRect(0,h-bottom,w,bottom);c.fillStyle="#fff";c.font=Math.round(24*u)+"px system-ui";const lines=[];let line="";for(const word of caption.split(/\s+/)){const v=line?line+" "+word:word;if(line&&c.measureText(v).width>w-2*pad){lines.push(line);line=word}else line=v;}if(line)lines.push(line);lines.slice(-3).forEach((v,i)=>c.fillText(v,w/2,h-bottom+28*u+i*30*u,w-2*pad));}
 c.restore();
}
