// V0.1.32: deterministic, canvas-native semantic algorithm visualization.
// All arrays are snapshots after the current statement, with optional
// before-value and a transfer animation. No Python execution in this module.
export function validateAlgorithmStep(a){
 const fail=()=>{throw Error("Invalid algorithmStep: "+(a.title||a.phase||"untitled"))};
 if(!Array.isArray(a.code)||!a.code.length||a.code.length>200||a.code.some(v=>typeof v!=="string")||!Number.isInteger(a.line)||a.line<1||a.line>a.code.length)fail();
 if(!Array.isArray(a.arrays)||!a.arrays.length||a.arrays.length>3)fail();
 const map=new Map();for(const row of a.arrays){if(!row||typeof row.id!=="string"||map.has(row.id)||!Array.isArray(row.values)||!row.values.length||row.values.length>16||row.values.some(v=>v!==null&&!(typeof v==="string"||Number.isFinite(v)))||(row.tags&&(!Array.isArray(row.tags)||row.tags.length!==row.values.length)))fail();map.set(row.id,row);}
 const valid=q=>q&&map.has(q.array)&&Number.isInteger(q.index)&&q.index>=0&&q.index<map.get(q.array).values.length;
 if(a.focus&&!Array.isArray(a.focus))fail();for(const q of a.focus||[])if(!valid(q))fail();
 if(a.move&&(!valid(a.move.from)||!valid(a.move.to)))fail();
 if(a.change&&(!valid(a.change)||!Object.hasOwn(a.change,"before")))fail();
 if(a.expressions&&(!Array.isArray(a.expressions)||a.expressions.length>5||a.expressions.some(v=>typeof v!=="string")))fail();
 return a;
}
const P={bg:"#0b1728",panel:"#14263b",line:"#29465e",text:"#e6f1ff",muted:"#a9bfd2",yellow:"#fde68a",blue:"#bfdbfe",orange:"#fed7aa",green:"#bbf7d0",ink:"#142438"};
const clamp=v=>Math.max(0,Math.min(1,v));
function box(c,x,y,w,h,fill,stroke,r=8){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke();}}
function text(c,v,x,y,size=24,color=P.text,align="left",font="system-ui",weight=600,maxWidth=Infinity){c.font=weight+" "+size+"px "+font;c.textBaseline="middle";c.textAlign=align;c.fillStyle=color;let s=String(v);const w=c.measureText(s).width;if(w>maxWidth)c.font=weight+" "+Math.max(12,Math.floor(size*maxWidth/w))+"px "+font;c.fillText(s,x,y);}
function wrap(c,v,w,fs){c.font=fs+"px system-ui";const out=[];let l="";for(const word of String(v).split(/\s+/)){const q=l?l+" "+word:word;if(l&&c.measureText(q).width>w){out.push(l);l=word;}else l=q;}if(l)out.push(l);return out;}
function arrow(c,x1,y1,x2,y2,color){const a=Math.atan2(y2-y1,x2-x1);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x2-12*Math.cos(a-.5),y2-12*Math.sin(a-.5));c.moveTo(x2,y2);c.lineTo(x2-12*Math.cos(a+.5),y2-12*Math.sin(a+.5));c.strokeStyle=color;c.lineWidth=3;c.lineCap="round";c.stroke();}
export function drawAlgorithm(canvas,state,project){
 const a=state.algorithm;if(!a)return;const c=canvas.getContext("2d"),portrait=canvas.height>canvas.width,W=portrait?720:1280,H=canvas.height/canvas.width*W,t=clamp(a.progress??1);
 c.save();c.setTransform(canvas.width/W,0,0,canvas.width/W,0,0);c.fillStyle=P.bg;c.fillRect(0,0,W,H);
 const pad=24,gap=18,header=70,foot=portrait?122:82,bodyBottom=H-foot-14,codeW=portrait?W-2*pad:510,arrX=portrait?pad:pad+codeW+gap,arrW=W-arrX-pad,codeY=header,codeH=portrait?286:324,arrY=portrait?codeY+codeH+16:header,exprY=portrait?arrY+420:codeY+codeH+12,exprW=portrait?W-2*pad:codeW;
 text(c,a.title||"Algorithm visualizer",pad,24,30,P.text,"left","system-ui",800,W-2*pad-12);text(c,a.phase||"",pad,51,19,P.muted,"left","system-ui",600,W-2*pad);
 box(c,pad,codeY,codeW,codeH,P.panel,P.line);
 text(c,"PYTHON  /  LINE "+a.line,pad+16,codeY+24,16,P.muted);
 const windowSize=portrait?6:7,start=Math.max(0,Math.min(a.code.length-windowSize,a.line-1-Math.floor(windowSize/2))),lines=a.code.slice(start,start+windowSize),lh=(codeH-48)/windowSize;
 let fs=portrait?25:24;c.font=fs+"px monospace";while(fs>14&&lines.some(v=>c.measureText(v).width>codeW-75)){fs--;c.font=fs+"px monospace";}
 lines.forEach((line,i)=>{const y=codeY+44+i*lh,active=start+i+1===a.line;if(active)box(c,pad+8,y-3,codeW-16,lh-3,P.yellow,null,5);text(c,String(start+i+1).padStart(2,"0"),pad+18,y+lh/2-4,fs*.72,active?P.ink:P.muted,"left","monospace");text(c,line,pad+61,y+lh/2-4,fs,active?P.ink:P.text,"left","monospace",500);});
 const centers=new Map(),rowH=portrait?134:129,cellH=portrait?63:63;
 a.arrays.forEach((row,j)=>{const y=arrY+j*rowH;box(c,arrX,y,arrW,rowH-9,P.panel,P.line);
 text(c,row.label||row.id,arrX+14,y+18,19,P.text,"left","system-ui",700,arrW-28);
 const cw=(arrW-28)/row.values.length,inner=Math.min(cw-5,72);
 row.values.forEach((value,i)=>{const cx=arrX+14+(i+.5)*cw,cy=y+73;centers.set(row.id+":"+i,{x:cx,y:cy});
 const focus=(a.focus||[]).find(q=>q.array===row.id&&q.index===i),color=focus?({input:P.blue,counter:P.orange,output:P.green,success:P.green}[focus.role]||P.yellow):"#213a50";
 const changing=a.change?.array===row.id&&a.change?.index===i,shown=changing&&t<.68?a.change.before:value;
 const active=!!focus,fg=active?P.ink:P.text;
 text(c,i,cx,cy-cellH/2-9,14,P.muted,"center","monospace",500);box(c,cx-inner/2,cy-cellH/2,inner,cellH,color,active?color:P.line,6);
 if(a.exp&&row.id==="input"&&typeof shown==="number"){
 const digits=String(shown).padStart(a.digits||3,"0"),ix=digits.length-1-Math.round(Math.log10(a.exp)),dW=Math.min(17,(inner-7)/digits.length);
 digits.split("").forEach((d,k)=>{const dx=cx+(k-(digits.length-1)/2)*dW;if(k===ix)box(c,dx-dW/2,cy-14,dW,28,P.yellow,null,3);text(c,d,dx,cy,Math.min(24,dW*1.35),k===ix?P.ink:fg,"center","monospace",800);});
 }else text(c,shown===null?"—":shown,cx,cy,Math.min(31,inner*.53),fg,"center","monospace",750,inner-4);
 if(row.tags?.[i])text(c,row.tags[i],cx,cy+cellH/2+10,13,P.muted,"center","monospace",500,inner+4);
 });});
 if(a.move){const from=centers.get(a.move.from.array+":"+a.move.from.index),to=centers.get(a.move.to.array+":"+a.move.to.index);if(from&&to){
 const k=clamp((t-.12)/.62),q=k*k*(3-2*k);c.save();c.setLineDash([6,6]);arrow(c,from.x,from.y,to.x,to.y,P.yellow);c.restore();
 if(t>.08&&t<.82){const x=from.x+(to.x-from.x)*q,y=from.y+(to.y-from.y)*q-36*Math.sin(Math.PI*q);box(c,x-27,y-18,54,36,P.yellow,P.bg,9);text(c,a.move.value,x,y,21,P.ink,"center","monospace",800,49);}
 }}
 const exprH=Math.max(110,bodyBottom-exprY);box(c,pad,exprY,exprW,exprH,P.panel,P.line);
 text(c,"WHY THIS STEP?",pad+16,exprY+21,16,P.muted);
 const expressions=a.expressions||[],n=expressions.length,stepH=Math.min(32,(exprH-45)/Math.max(1,n));expressions.forEach((v,i)=>{const visible=t>=i/Math.max(1,n)*.72;if(!visible)return;const y=exprY+44+i*stepH;text(c,v,pad+16,y,Math.min(25,stepH*.84),i===n-1?P.green:P.text,"left","monospace",650,exprW-32);});
 if(!portrait){const y=arrY+a.arrays.length*rowH+13;let x=arrX;for(const [name,color] of [["Input",P.blue],["Counter",P.orange],["Placed",P.green],["Code",P.yellow]]){box(c,x,y,15,15,color,null,3);text(c,name,x+21,y+8,15,P.muted);x+=arrW/4;}}
 const caption=project.export?.captions===false?"":state.caption||"";c.fillStyle="#07111e";c.fillRect(0,H-foot,W,foot);let fsCap=portrait?24:23,rs=wrap(c,caption,W-48,fsCap);while(rs.length*(fsCap+5)>foot-14&&fsCap>15){fsCap--;rs=wrap(c,caption,W-48,fsCap);}rs.slice(0,4).forEach((r,i)=>text(c,r,W/2,H-foot+19+i*(fsCap+5),fsCap,P.text,"center","system-ui",500,W-40));
 if(!caption)text(c,"LEARN WITH CHAMPAK  •  SEE THE LOGIC, NOT JUST THE CODE",W/2,H-foot/2,portrait?16:18,P.muted,"center","system-ui",650,W-40);
 c.restore();
}
