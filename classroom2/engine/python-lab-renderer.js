// Actual Python results rendered directly into Classroom2's recorded canvas.
export function drawPythonLab(canvas,lab){
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height,u=Math.min(w/1280,h/720),pad=24*u,portrait=h>w;
 const {entry,view="trace",index=0,final=false}=lab,r=entry.result,events=r.trace||[],ev=events[index],done=final||view!=="trace",file=done?"main.py":ev?.file||"main.py";
 const source=file==="main.py"?entry.source:entry.files[file]||"",code=source.split("\n"),vars=done?r.variables||[]:ev?.variables||[],out=done?r.stdout||"":ev?.stdout||"",line=done?0:ev?.line||0;
 const rect=(x,y,ww,hh,color)=>{c.fillStyle=color;c.fillRect(x,y,ww,hh);};
 const txt=(v,x,y,size,color="#e2edf8",mono=false,max=undefined)=>{c.font=Math.max(10,size*u)+"px "+(mono?"monospace":"system-ui");c.fillStyle=color;c.textAlign="left";c.textBaseline="top";if(max===undefined)c.fillText(String(v),x,y);else c.fillText(String(v),x,y,max);};
 const clipped=(x,y,ww,hh,fn)=>{c.save();c.beginPath();c.rect(x,y,ww,hh);c.clip();fn();c.restore();};
 c.setTransform(1,0,0,1,0,0);rect(0,0,w,h,"#101e31");txt("PYTHON LAB  /  ACTUAL EXECUTION",pad,pad,25,"#93c7e9");txt(done?"Result: "+r.status.toUpperCase(): "Trace "+(index+1)+" / "+events.length+" · "+(ev?.event||"line")+" · before line execution",pad,60*u,21,r.status==="ok"?"#9fe6bc":"#f4b1a7",false,w-2*pad);
 const top=100*u,area=h-top-pad;
 if(view==="plot"||view==="table"){
  if(view==="plot"){const im=entry.images[index];if(im){const k=Math.min((w-2*pad)/im.naturalWidth,area/im.naturalHeight);rect(pad,top,w-2*pad,area,"#fff");c.drawImage(im,(w-im.naturalWidth*k)/2,top+(area-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k);}else txt("No plot returned",pad,top,28);return;}
  const t=r.tables?.[index];if(!t){txt("No DataFrame returned",pad,top,28);return;}
  txt(t.name+" — "+t.rows+" rows × "+t.cols+" columns",pad,top,27);
  const headers=(t.columns||[]).map(x=>typeof x==="string"?x:x.name),count=Math.max(1,Math.min(headers.length,8)),cw=(w-2*pad)/count,rh=Math.min(45*u,(area-60*u)/Math.max(2,Math.min(10,t.preview?.length||0)+1));
  [headers,...(t.preview||[]).slice(0,10)].forEach((row,i)=>{for(let j=0;j<count;j++){const x=pad+j*cw,y=top+48*u+i*rh;rect(x,y,cw-1,rh-1,i===0?"#355779":i%2?"#1d354c":"#263f57");txt(row[j]??"",x+6*u,y+6*u,20,"#e4effa",false,cw-12*u);}});
  return;
 }
 const codeW=portrait?w-2*pad:(w-3*pad)*.59,codeH=portrait?area*.48:area,rx=portrait?pad:pad+codeW+pad,ry=portrait?top+codeH+pad:top,rw=portrait?w-2*pad:w-rx-pad,rh=portrait?area-codeH-pad:area;
 rect(pad,top,codeW,codeH,"#172b41");txt(file,pad+12*u,top+10*u,22,"#9dc9e6");
 const lh=Math.max(17*u,29*u),n=Math.max(1,Math.floor((codeH-54*u)/lh)),offset=Math.max(0,Math.min(code.length-n,line?line-1-Math.floor(n/2):0));
 clipped(pad,top,codeW,codeH,()=>{code.slice(offset,offset+n).forEach((v,i)=>{const row=offset+i+1,y=top+48*u+i*lh;if(row===line)rect(pad+3*u,y-2*u,codeW-6*u,lh,"#5c502d");txt(row,pad+12*u,y,19,"#9db3c9",true);txt(v,pad+61*u,y,21,row===line?"#ffe08a":"#e3eff8",true,codeW-70*u);});});
 const vh=rh*.48;rect(rx,ry,rw,vh,"#1e374e");txt("VARIABLES",rx+12*u,ry+10*u,21,"#a9d2ed");
 const shown=Math.max(0,Math.floor((vh-48*u)/(27*u)));clipped(rx,ry,rw,vh,()=>vars.slice(0,shown).forEach((v,i)=>txt(v.name+" = "+(Array.isArray(v.items)?JSON.stringify(v.items):v.text),rx+12*u,ry+44*u+i*27*u,21,"#ffe0a0",true,rw-24*u)));
 if(vars.length>shown)txt("+"+(vars.length-shown)+" more",rx+rw*.65,ry+10*u,15,"#a9d2ed");
 const oy=ry+vh+pad,oh=Math.max(1,rh-vh-pad);rect(rx,oy,rw,oh,"#17372e");txt(done&&r.status!=="ok"?"ERROR / LIMIT":"STDOUT",rx+12*u,oy+10*u,21,done&&r.status!=="ok"?"#ffc1b7":"#a9edbf");
 const lines=(done&&r.status!=="ok"?r.error:out||"(empty)").split("\n"),max=Math.max(1,Math.floor((oh-48*u)/(25*u)));
 clipped(rx,oy,rw,oh,()=>lines.slice(-max).forEach((v,i)=>txt(v,rx+12*u,oy+43*u+i*25*u,19,done&&r.status!=="ok"?"#ffc1b7":"#b8f2cb",true,rw-24*u)));
}
