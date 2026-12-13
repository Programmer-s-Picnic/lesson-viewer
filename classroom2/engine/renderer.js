import {drawPythonLab} from "./python-lab-renderer.js?v=23";
import {chooseLayout} from "./production-v22.js?v=23";
import {drawDiagramStep} from "./production-v2.js?v=2";
import {drawAlgorithm} from "./algorithm.js?v=preview36";
import {drawBrand} from "./branding.js?v=preview36";
import {writingGrip} from "./handwriting.js?v=preview36";
import {locate,strokePaths,partialPath,handReach,contentShot,speechEnvelope} from "./director.js?v=preview36";
import {solve,legPose,livingLeg,stanceMotion,safeFrame,solveWritingArm,forwardArm,downElbow} from "./rig.js?v=feet42";
import {mouthAt} from "./lipsync.js?v=preview36";
// Persistent classroom renderer. World coordinates are 1280 x 720.
const W=1280,H=720;
export const zones={center:640,whiteboard:540,computer:975,screen:735};
export function fresh(){return {x:-90,z:0,pose:"idle",facing:1,angle:0,gait:0,gaitWeight:0,turnWeight:0,mouth:0,speechClock:null,board:[],ink:[],strokes:[],highlight:null,pointAt:null,speechGesture:null,code:"",output:"",outputVisible:false,outputError:false,seated:false,message:"",material:null,boardMaterial:null,caption:"",speaking:false,camera:"wide",cameraRect:[0,0,W,H],time:0,progress:0,target:"",underline:false,runFlash:false,marker:null,markerLift:false,eraseTrail:[],branding:null};}
const views={writing:[0,55,850,478.125],wide:[0,0,W,H],board:[0,230,800,450],desk:[490,160,790,444],screen:[510,30,770,433],boardClose:contentShot("board"),screenClose:contentShot("screen"),teacher:[385,230,510,286.875]};
export function cameraRect(name,portrait=false){const r=views[name]||views.wide;if(!portrait||name==="boardClose"||name==="screenClose")return r.slice();const center=name==="board"?320:name==="desk"?985:name==="screen"?970:640;const h=name==="wide"?720:630;return [Math.max(0,Math.min(W-h*9/16,center-h*9/32)),name==="wide"?0:35,h*9/16,h];}
function rect(c,x,y,w,h,fill,r=0,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function line(c,x1,y1,x2,y2,color,width=3){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.stroke()}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function text(c,s,x,y,size=24,color="#20364a",font="system-ui",align="left"){c.font=size+"px "+font;c.fillStyle=color;c.textAlign=align;c.textBaseline="alphabetic";c.fillText(String(s),x,y);}
function wrap(c,s,width,size){c.font=size+"px system-ui";const out=[];for(const p of String(s).split("\n")){let row="";for(const w of p.split(/\s+/)){const next=row?row+" "+w:w;if(c.measureText(next).width>width&&row){out.push(row);row=w}else row=next}out.push(row)}return out;}
function clipped(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function room(c,s){
 const g=c.createLinearGradient(0,0,0,530);g.addColorStop(0,"#f0f6fa");g.addColorStop(1,"#c5d7e4");rect(c,0,0,W,530,g);
 const f=c.createLinearGradient(0,510,0,720);f.addColorStop(0,"#bba88e");f.addColorStop(1,"#e4d2b7");rect(c,0,510,W,210,f);
 for(let i=0;i<8;i++)line(c,0,530+i*28,W,530+i*28,"#b6a48d",1);for(let i=-3;i<12;i++)line(c,640+(i-4)*60,510,i*160,720,"#b6a48d",1);
 rect(c,0,0,W,44,"#075985");text(c,"LEARN WITH CHAMPAK  •  CLASSROOM STUDIO",640,29,20,"#fff","system-ui","center");
 rect(c,42,78,552,427,"#92a3af",10);rect(c,49,85,538,413,"#fff",5);rect(c,59,95,518,396,"#fcfdfd",3);text(c,"WHITEBOARD",68,121,17,"#64748b");rect(c,67,143,505,173,"#f0f6fa",5);text(c,"WORKING AREA",82,306,13,"#64748b");
 clipped(c,67,330,505,155,()=>{for(const item of s.board){if(!item.vector)text(c,item.text,82,item.y,27,"#155c92","Comic Sans MS, cursive");}for(const v of s.ink){const q=partialPath(v.path,v.progress);for(let i=1;i<q.length;i++)line(c,...q[i-1],...q[i],v.color||"#155c92",3);}});
 rect(c,76,496,482,9,"#718390",3);rect(c,92,490,50,6,"#155c92",3);rect(c,493,488,42,8,"#334155",3);
 rect(c,680,78,558,323,"#263747",12);rect(c,691,89,536,301,"#101a2b",6);text(c,"CODE  /  DEMONSTRATION",711,117,17,"#9db5c8");
 const codeMode=!s.material||s.material.kind==="code"||s.outputVisible;
 if(codeMode){
   const m=s.material?.kind==="code"?s.material:{kind:"code",title:"Code editor"};
   material(c,m,s,705,128,505,156,false);
   if(s.pose==="type"){const all=s.code.split("\n"),row=all.at(-1)||"";c.save();c.font="12px monospace";text(c,"TYPING",1194,143,11,"#fbbf24","system-ui","right");c.restore();}
 }else material(c,s.material,s,705,128,505,156,false);
 rect(c,710,294,495,89,"#1d3146",5);text(c,s.outputError?"ERROR":"OUTPUT",724,315,15,s.outputError?"#fca5a5":"#a9bdcc");
 const result=s.outputVisible?String(s.output):"—";
 clipped(c,720,320,475,59,()=>{let fs=23,rows;do{c.font=fs+"px monospace";const cap=Math.max(1,Math.floor(460/c.measureText("M").width));rows=result.split("\n").flatMap(line=>line.match(new RegExp(".{1,"+cap+"}","gu"))||[""]);if(rows.length*(fs+3)<=59)break;fs--;}while(fs>10);rows.slice(0,Math.max(1,Math.floor(59/(fs+3)))).forEach((row,i)=>text(c,row,724,322+fs+i*(fs+3),fs,s.outputError?"#fca5a5":s.outputVisible?"#86efac":"#72869a","monospace"));});
 rect(c,1015,103,190,23,s.runFlash?"#16a34a":"#276e54",4);text(c,"▶ RUN",1110,120,15,"#fff","system-ui","center");
 if(s.boardMaterial)material(c,s.boardMaterial,s,59,95,518,396,true);
 for(const v of s.strokes){const cmd=v.cmd;if(cmd.kind==="text"){const [x,y]=locate("board",cmd.x,cmd.y);text(c,Array.from(cmd.text||"").slice(0,Math.ceil(Array.from(cmd.text||"").length*v.progress)).join(""),x,y,cmd.size||19,"#155c92");}else{const paths=strokePaths(cmd);paths.forEach((path,i)=>{const q=partialPath(path,Math.max(0,Math.min(1,v.progress*paths.length-i)));for(let j=1;j<q.length;j++)line(c,...q[j-1],...q[j],"#155c92",3);});}}
 if((s.ink.length||s.board.length||s.strokes.length)&&!s.boardMaterial){clipped(c,67,143,505,173,()=>{c.translate(0,-177);for(const item of s.board){if(!item.vector)text(c,item.text,82,item.y,27,"#155c92","Comic Sans MS, cursive");}for(const v of s.ink){const q=partialPath(v.path,v.progress);for(let i=1;i<q.length;i++)line(c,...q[i-1],...q[i],v.color||"#155c92",3);}for(const v of s.strokes){const cmd=v.cmd;if(cmd.kind==="text"){const [x,y]=locate("board",cmd.x,cmd.y);text(c,cmd.text,x,y,cmd.size||19,"#155c92");}else for(const path of strokePaths(cmd)){const q=partialPath(path,v.progress);for(let i=1;i<q.length;i++)line(c,...q[i-1],...q[i],"#155c92",3);}}});}
 if(s.eraseTrail?.length&&!s.boardMaterial){for(const offset of [0,-177]){clipped(c,67,330+offset,505,155,()=>{for(const [x,y] of s.eraseTrail)rect(c,x-22,y-14+offset,44,28,offset?"#f0f6fa":"#fcfdfd",2);});}}
 if(s.highlight){const q=s.highlight;const [x,y]=locate(q.target,q.x,q.y),[x2,y2]=locate(q.target,q.x+q.w,q.y+q.h);rect(c,x,y,x2-x,y2-y,"#fbbf2428",4,"#f59e0b");}
 // desk and monitor
 ellipse(c,1020,645,200,21,"#00000018");rect(c,885,512,17,128,"#6d4c36",4);rect(c,1182,512,17,128,"#6d4c36",4);rect(c,859,492,366,25,"#805d45",5);rect(c,868,486,350,13,"#ba9270",4);
 rect(c,1014,403,158,76,"#34485a",5);rect(c,1020,409,146,61,"#d9ecf6",3);text(c,"Editor",1030,429,13,"#075985");clipped(c,1024,432,140,34,()=>s.code.split("\n").slice(-2).forEach((v,i)=>text(c,v,1027,445+i*13,10,"#183447","monospace")));
 rect(c,1088,479,10,9,"#34485a");rect(c,1065,487,55,5,"#34485a",2);rect(c,924,481,89,12,"#dbe4ec",3);for(let i=0;i<11;i++)line(c,930+i*7,483,930+i*7,490,"#8a9bab",1);ellipse(c,1027,487,12,6,s.runFlash?"#22c55e":"#34485a");
}
function drawMouth(c,s,x,y){
 const q=s.speaking?mouthAt(s.speechClock,performance.now()):{width:11,open:0};
 if(q.open>.7){ellipse(c,x,y,q.width,q.open,"#783d35");if(q.open>5&&q.width>8)line(c,x-q.width*.58,y-q.open*.46,x+q.width*.58,y-q.open*.46,"#fff3e5",2);}
 else{c.beginPath();c.moveTo(x-11,y);c.quadraticCurveTo(x,y+(s.speaking?1:5),x+11,y);c.strokeStyle="#874936";c.lineWidth=2.5;c.stroke()}
}
function teacher(c,s){
 const depth=Math.max(0,Math.min(1,s.z||0)),scale=1-.16*depth,foot=652-77.8*depth; c.save();c.translate(s.x,foot);c.scale(scale,scale);c.translate(-s.x,-652);const worldMarker=s.marker;const localMarker=worldMarker?[s.x+(worldMarker[0]-s.x)/scale,652+(worldMarker[1]-foot)/scale]:null;s={...s,marker:localMarker};
 const anita=s.actor==="anita",live=!!s.living,phase=(s.time||0)+(anita?1.7:0),idle=s.pose==="idle",talk=live&&idle&&s.speaking,listen=live&&idle&&s.listening;const sitting=!!s.seated,angle=s.angle||0,front=Math.cos(angle),sideView=Math.sin(angle),profile=Math.abs(sideView),back=front<-.83,bodyScale=1-.32*profile;const walking=s.pose==="walk",anchorX=s.x,stance=live&&!sitting&&idle?stanceMotion(s.time,anita,s.speaking):{shift:0,drop:0,weight:0},x=anchorX+stance.shift,stride=walking?Math.sin((s.gait||0)*Math.PI*2)*18*(s.gaitWeight||0):0,bob=walking?(live?2+1.5*Math.sin((s.walkPlan?.progress||0)*Math.PI*2):Math.abs(Math.sin((s.gait||0)*Math.PI*2))*4)*(s.gaitWeight||0):0,base=652+bob+(sitting?55:0)+stance.drop,headY=base-290+(s.pose==="namashkar"?12*Math.max(0,Math.min(1,(s.progress||0)*5,(1-(s.progress||0))*5)):0),shoulderY=base-215,hipY=base-112,skin="#d6a17e";
 ellipse(c,anchorX,654,live?49:58,8,"#00000020");
 const shoe=(leg,dir)=>{const ankle=leg.ankle,lift=leg.lift||0;c.save();c.translate(ankle.x,ankle.y);c.scale(dir,1);c.rotate(live?(leg.pitch||0)*dir:-Math.min(.28,lift/70));
  // Sole and rounded toe are a single continuous silhouette.
  c.beginPath();c.moveTo(-9,-9);c.quadraticCurveTo(0,-12,6,-5);c.lineTo(17,-2);c.quadraticCurveTo(25,0,25,5);c.quadraticCurveTo(23,8,17,8);c.lineTo(-9,8);c.quadraticCurveTo(-12,4,-9,-9);c.closePath();c.fillStyle=anita?"#7850b9":"#263547";c.fill();
  rect(c,-9,5,33,3,anita?"#ece9f7":"#17263b",1);line(c,1,-3,10,-1,anita?"#ddd2f2":"#64748b",1.4);c.restore();};
 const legs=[];
 if(sitting){rect(c,x-51,544,90,14,"#475569",5);line(c,x-36,556,x-36,644,"#475569",7);line(c,x+23,556,x+23,644,"#475569",7);for(const side of [-1,1]){const root={x:x+side*18,y:hipY-18},knee={x:x+side*18+46,y:hipY-3},ankle={x:x+side*18+39,y:644};legs.push({root,knee,ankle,side});}}
 else for(const side of [-1,1])legs.push(live?livingLeg({anchorX,bodyX:x,hipY,side,profile,anita,time:s.time,walking,walkPlan:s.walkPlan,weight:s.gaitWeight||0,direction:s.facing||1,shift:stance.shift}):{...legPose(x,hipY,side,(s.gait||0)*128,s.facing||1,s.gaitWeight||0,walking,profile),side});
 // Tapered, continuous shapes instead of overlapping cylinders at the knee.
 const tapered=(a,b,d,ra,rb,rd,color)=>{const normal=(p,q)=>{const dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy)||1;return {x:-dy/n,y:dx/n}};const n1=normal(a,b),n2=normal(b,d),nn=normal(a,d),pt=(p,n,k)=>[p.x+n.x*k,p.y+n.y*k];c.beginPath();c.moveTo(...pt(a,n1,ra));c.quadraticCurveTo(...pt(b,nn,rb),...pt(d,n2,rd));c.lineTo(...pt(d,n2,-rd));c.quadraticCurveTo(...pt(b,nn,-rb),...pt(a,n1,-ra));c.closePath();c.fillStyle=color;c.fill();};
 for(const leg of legs){const a=leg.root,b=leg.knee,d=leg.ankle,dir=sitting?1:profile>.6?Math.sign(sideView):leg.side;
  if(anita){tapered(a,b,d,14,10.5,8.5,"#326398");const seam=leg.side*3;line(c,a.x+seam,a.y+8,b.x+seam,b.y,"#4779a5",1.3);line(c,b.x+seam,b.y,d.x+seam,d.y-7,"#4779a5",1.3);}
  else{tapered(a,b,d,12,9,6.5,skin);const hem={x:a.x+(b.x-a.x)*.91,y:a.y+(b.y-a.y)*.91};line(c,a.x,a.y,hem.x,hem.y,"#334155",26);const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;line(c,hem.x-dy/n*11,hem.y+dx/n*11,hem.x+dy/n*11,hem.y-dx/n*11,"#475569",2);}
  shoe(leg,dir);
 }
 rect(c,x-(anita?31:34)*bodyScale,hipY-8,(anita?62:68)*bodyScale,24,anita?"#326398":"#334155",7);
 rect(c,x-44*bodyScale,shoulderY-12,88*bodyScale,112,anita?"#b69ae9":back?"#086b96":"#0879a8",18);
 if(back)line(c,x,shoulderY-7,x,shoulderY+9,"#075b80",2);
 // Keep the brand readable at every orientation, including the back.
 c.save();c.font="bold 11px system-ui";const label=anita?"Anita":"Champuter",tw=c.measureText(label).width,available=76*bodyScale;c.translate(x,shoulderY+44);c.scale(Math.min(1,available/tw),1);c.fillStyle="#fff";c.textAlign="center";c.textBaseline="alphabetic";c.fillText(label,0,0);c.restore();
 const gaze=s.marker?{x:Math.max(-2.5,Math.min(2.5,(s.marker[0]-x)/20)),y:Math.max(-2,Math.min(2,(s.marker[1]-headY)/30))}:live&&idle?{x:Math.max(-3,Math.min(3,(s.lookDirection||0)*2.1+Math.sin(phase*1.3))),y:Math.sin(phase*1.7)*.9}:{x:0,y:0};
 const forward=(side,pose="rest",amount=0)=>{const root={x:x+side*36*bodyScale,y:shoulderY+10},q=forwardArm(root,side,pose,amount,sideView);line(c,root.x,root.y,q.elbow.x,q.elbow.y,skin,15);line(c,q.elbow.x,q.elbow.y,q.wrist.x,q.wrist.y,skin,13);if(q.open){ellipse(c,q.wrist.x,q.wrist.y,10,6,"#e6b590");ellipse(c,q.wrist.x-side*5,q.wrist.y-3,4,3,skin);line(c,q.wrist.x-4,q.wrist.y+1,q.wrist.x+4,q.wrist.y+1,"#bd886b",1);}else ellipse(c,q.wrist.x,q.wrist.y,7,8,skin);return [q.wrist.x,q.wrist.y];};
 const arm=(side,tx,ty,lower=false)=>{const sx=x+side*36*bodyScale,sy=shoulderY+10;[tx,ty]=handReach(sx,sy,tx,ty);const q=lower?downElbow({x:sx,y:sy},{x:tx,y:ty}):solve({x:sx,y:sy},{x:tx,y:ty},62,60,-side);line(c,sx,sy,q.joint.x,q.joint.y,skin,15);line(c,q.joint.x,q.joint.y,q.end.x,q.end.y,skin,13);ellipse(c,q.end.x,q.end.y,7,7,skin);return [q.end.x,q.end.y]};
 if((s.pose==="write"||s.pose==="erase")&&s.marker){arm(1,x+48,shoulderY+126); /* writing arm rendered after head */}
 else if(s.pose==="type"||s.pose==="click"||s.seated&&s.pose==="idle"){const active=s.pose==="type",j=active?Math.sin(s.time*25)*2:0;for(const side of [-1,1]){const root={x:x+side*36*bodyScale,y:shoulderY+10},tx=side<0?950:s.pose==="click"?1027:987,ty=482+side*j;const elbow={x:root.x+side*4+8,y:root.y+27};line(c,root.x,root.y,elbow.x,elbow.y,skin,15);line(c,elbow.x,elbow.y,tx,ty,skin,12);ellipse(c,tx,ty,9,5,skin);}}
 else if(s.pose==="point"){const q=s.pointAt||[Math.min(1195,x+135),s.target==="output"?345:220];const side=q[0]<x?-1:1;const sx=x+side*36,sy=shoulderY+10,dx=q[0]-sx,dy=q[1]-sy,len=Math.max(1,Math.hypot(dx,dy)),k=Math.min(.75,95/len);const hand=arm(side,sx+dx*k,sy+dy*k,true);forward(-side,"rest");const ux=dx/len,uy=dy/len,tip=[hand[0]+ux*23,hand[1]+uy*23];line(c,hand[0]-ux*10,hand[1]-uy*10,...tip,"#334155",7);ellipse(c,...tip,3,3,"#ef4444");c.save();c.setLineDash([4,6]);line(c,...tip,...q,"#ef444499",1.3);c.restore();ellipse(c,...q,4,4,"#ef4444");}
 else if(s.pose==="namashkar"){const q=Math.min(1,(s.progress||0)*5,(1-(s.progress||0))*5);const k=Math.max(0,q);const y=shoulderY+26;arm(-1,x-55+49*k,shoulderY+88-62*k);arm(1,x+55-49*k,shoulderY+88-62*k);if(k>.85){rect(c,x-13,y-32,13,39,"#e6b590",5,"#936348");rect(c,x,y-32,13,39,"#e6b590",5,"#936348");line(c,x,y-28,x,y+4,"#936348",2)}}
 else if(s.pose==="wave"){arm(1,x+68,headY-25+Math.sin(s.time*9)*12);arm(-1,x-48,shoulderY+86)}
 else if(s.pose==="idle"&&s.speaking){const k=live?Math.min(1,.26+.46*Math.pow(Math.sin(phase*2.3),2)+.3*speechEnvelope(s.speechClock,performance.now())):speechEnvelope(s.speechClock,performance.now()),g=s.speechGesture;const lead=Math.floor(s.time/5)%2? -1:1;if(g==="question"||g==="invite"){forward(-1,"question",k);forward(1,"question",k);}else if(g==="emphasis"){forward(lead,"emphasis",k);forward(-lead,"support",k*.3);}else if(g==="explain"){forward(lead,"explain",k);forward(-lead,"support",k*.4);}else{forward(-1,"rest");forward(1,"rest");}}
 else if(listen&&!s.seated){forward(-1,"rest");forward(1,"support",.10+.13*Math.pow(Math.sin(phase*1.5),2));}else{arm(-1,x-48-stride*.6,shoulderY+126);arm(1,x+48+stride*.6,shoulderY+126)}

 // Head-only motion keeps limbs and writing targets anchored.
 c.save();if(live&&idle){const nod=listen?Math.pow(Math.max(0,Math.sin(phase*1.45)),12)*.055:talk?.025*Math.sin(phase*2.9):.012*Math.sin(phase);const tilt=(s.lookDirection||0)*.025+.034*Math.sin(phase*1.2);c.translate(x,headY+42);c.rotate(tilt+nod);c.scale(1-.022*Math.sin(phase*1.2),1);c.translate(-x,-headY-42);}
 if(anita){
 const hy=headY;ellipse(c,x,hy-4,48,57,"#24202b");rect(c,x-11,hy+36,22,28,skin,7);ellipse(c,x,hy+1,39,49,"#e6b590");
 c.beginPath();c.moveTo(x-39,hy-8);c.quadraticCurveTo(x-47,hy-56,x,hy-54);c.quadraticCurveTo(x+48,hy-55,x+39,hy-8);c.quadraticCurveTo(x+15,hy-25,x+1,hy-43);c.quadraticCurveTo(x-12,hy-22,x-39,hy-8);c.fillStyle="#24202b";c.fill();
 const blink=live?(phase%4.1<.13):Math.floor(s.time*2+3)%13===12;for(const side of [-1,1]){ellipse(c,x+side*15,hy,7,blink?1:8,"#fff5e9");ellipse(c,x+side*15+gaze.x,hy+1,4,blink?1:5,"#30202b");for(let j=0;j<7;j++)ellipse(c,x+side*(35+Math.sin(j)*3),hy+29+j*10,8,11,"#24202b");rect(c,x+side*35-5,hy+94,10,6,"#9b65ce",2);ellipse(c,x+side*35,hy+105,6,11,"#24202b");}
 ellipse(c,x,hy-13,2,2,"#54313a");drawMouth(c,s,x,hy+25);
 c.beginPath();c.arc(x,shoulderY-8,25,.1,Math.PI-.1);c.strokeStyle="#5e3299";c.lineWidth=7;c.stroke();rect(c,x-29,shoulderY-7,15,23,"#7444b1",6);rect(c,x+14,shoulderY-7,15,23,"#7444b1",6);
 // Small pixel-art motif, below the name.
 for(const [dx,dy] of [[-12,0],[12,0],[-8,4],[8,4],[-12,8],[-4,8],[4,8],[12,8],[-12,12],[0,12],[12,12],[-8,16],[8,16]])rect(c,x+dx-2,shoulderY+55+dy,5,5,"#65428a");
 }else if(front>.65){ rect(c,x-12,headY+39,24,27,skin,8);ellipse(c,x,headY,47,56,"#e6b590");ellipse(c,x-46,headY+3,7,11,skin);ellipse(c,x+46,headY+3,7,11,skin);
 c.beginPath();c.moveTo(x-45,headY-5);c.quadraticCurveTo(x-57,headY-64,x,headY-58);c.quadraticCurveTo(x+56,headY-62,x+45,headY-5);c.lineTo(x+23,headY-32);c.quadraticCurveTo(x-8,headY-20,x-31,headY-33);c.closePath();c.fillStyle="#353e49";c.fill();
 rect(c,x-39,headY-8,33,22,null,6,"#334155");rect(c,x+6,headY-8,33,22,null,6,"#334155");line(c,x-6,headY+1,x+6,headY+1,"#334155",3);const blink=live?(phase%4.7<.13):Math.floor(s.time*2)%13===12;ellipse(c,x-22+gaze.x,headY+3+gaze.y,4,blink?1:4,"#253344");ellipse(c,x+22+gaze.x,headY+3+gaze.y,4,blink?1:4,"#253344");line(c,x,headY+9,x-3,headY+20,"#b87e5e",2);
 if(s.speaking)drawMouth(c,s,x,headY+33);else{c.beginPath();c.moveTo(x-13,headY+30);c.quadraticCurveTo(x,headY+42,x+13,headY+30);c.strokeStyle="#874936";c.lineWidth=3;c.stroke()}}
 else{
 rect(c,x-12,headY+39,24,27,skin,8);
 const hw=47-13*profile;
 if(back){ellipse(c,x,headY,hw,56,"#e6b590");ellipse(c,x,headY-10,hw,46,"#353e49");rect(c,x-19,headY+29,38,15,"#353e49",7);ellipse(c,x-hw,headY+6,6,10,skin);ellipse(c,x+hw,headY+6,6,10,skin);}
 else{
 // Mirror a true sagittal silhouette for left and right. Nose and lips
 // extend beyond the facial outline instead of being drawn on an oval.
 const dir=sideView<0?-1:1;
 c.save();c.translate(x,headY);c.scale(dir,1);
 c.beginPath();c.moveTo(-32,-15);c.bezierCurveTo(-38,-52,-10,-62,14,-52);c.bezierCurveTo(31,-46,35,-29,32,-14);
 c.quadraticCurveTo(31,-5,40,7);c.quadraticCurveTo(43,12,35,14);c.lineTo(29,16);c.quadraticCurveTo(34,22,30,24);c.quadraticCurveTo(33,28,27,31);c.quadraticCurveTo(28,43,15,48);c.quadraticCurveTo(-2,52,-14,36);c.quadraticCurveTo(-32,25,-32,-15);c.closePath();c.fillStyle="#e6b590";c.fill();
 c.beginPath();c.moveTo(-32,15);c.bezierCurveTo(-45,-12,-35,-53,-10,-57);c.bezierCurveTo(12,-62,32,-49,34,-27);c.lineTo(31,-21);c.quadraticCurveTo(20,-34,8,-31);c.quadraticCurveTo(-3,-20,-15,-19);c.lineTo(-16,6);c.quadraticCurveTo(-22,16,-32,15);c.fillStyle="#353e49";c.fill();
 ellipse(c,-14,9,9,13,skin);c.beginPath();c.moveTo(-17,3);c.quadraticCurveTo(-8,0,-12,14);c.strokeStyle="#a76f54";c.lineWidth=1.6;c.stroke();
 line(c,-10,-1,12,-4,"#334155",2.5);rect(c,12,-11,19,20,null,5,"#334155");line(c,15,-17,27,-18,"#59453b",2);
 const blink=live?(phase%4.7<.13):Math.floor(s.time*2)%13===12;ellipse(c,23+gaze.x*dir*.5,0+gaze.y,3,blink?1:3.7,"#253344");
 if(s.speaking){const q=mouthAt(s.speechClock,performance.now());ellipse(c,29,25,Math.min(5,q.width*.4),Math.max(.8,q.open*.65),"#783d35");}else line(c,25,25,31,24,"#874936",1.8);
 c.restore();
 }
 }
 c.restore();
 if((s.pose==="write"||s.pose==="erase")&&s.marker){
 const root={x:x-36*bodyScale,y:shoulderY+10},tip={x:s.marker[0],y:s.marker[1]-(s.markerLift?5:0)},q=solveWritingArm(root,tip);
 line(c,root.x,root.y,q.joint.x,q.joint.y,skin,15);line(c,q.joint.x,q.joint.y,q.end.x,q.end.y,skin,13);
 if(s.pose==="erase"){rect(c,q.tip.x-22,q.tip.y-14,44,28,"#334155",5);rect(c,q.tip.x-20,q.tip.y-12,40,23,"#d6b88a",4);rect(c,q.tip.x-12,q.tip.y-7,24,12,"#536779",4);}
 else{line(c,q.end.x+5,q.end.y+4,q.tip.x,q.tip.y,"#155c92",5);ellipse(c,q.tip.x,q.tip.y,2,2,"#155c92");}
 ellipse(c,q.end.x,q.end.y,7,7,skin);line(c,q.end.x-4,q.end.y-3,q.end.x-1,q.end.y+1,"#b78669",1.3);
 }c.restore();

}
// Teaching panel is drawn in the same canvas so it is included in recording.
function material(c,m,s,x,y,w,h,board){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 rect(c,x,y,w,h,board?"#fcfdfd":"#101a2b",3);
 const header=29;let size=18;c.font=size+"px system-ui";while(size>10&&c.measureText(m.title||"").width>w-20){size--;c.font=size+"px system-ui";}
 text(c,m.title||"",x+10,y+20,size,board?"#155c92":"#d5f2ff");
 const bx=x+8,by=y+header,bw=w-16,bh=h-header-8;
 if(m.kind==="image"&&m.image){const im=m.image,scale=Math.min(bw/im.naturalWidth,bh/im.naturalHeight),iw=im.naturalWidth*scale,ih=im.naturalHeight*scale,ix=bx+(bw-iw)/2,iy=by+(bh-ih)/2;c.fillStyle="#fff";c.fillRect(bx,by,bw,bh);if(board){const q=m.progress??1;c.beginPath();c.rect(ix,iy,iw*q,ih);c.clip()}c.drawImage(im,ix,iy,iw,ih);}
 else if(m.kind==="code"){const all=String(s.code||m.text||"").split("\n"),offset=Math.max(0,Math.min(all.length-1,Number(m.lineStart||1)-1)),rows=all.slice(offset,offset+Math.max(1,Number(m.lineCount||14)));let fs=Math.max(9,Math.min(22,Math.floor((bh-6)/Math.max(1,rows.length)/1.25)));while(fs>8){c.font=fs+"px monospace";if(rows.every(v=>c.measureText(v).width<bw-28))break;fs--;}rows.forEach((v,i)=>{text(c,String(i+1+offset),bx+2,by+fs+i*fs*1.25,fs*.7,"#8396aa","monospace");text(c,v,bx+24,by+fs+i*fs*1.25,fs,"#d5f2ff","monospace")});}
 else {let fs=24,rows;do{rows=wrap(c,m.text||"",bw-10,fs);if(rows.length*(fs+5)<bh)break;fs--;}while(fs>10);rows.forEach((v,i)=>text(c,v,bx+5,by+fs+i*(fs+5),fs,board?"#155c92":"#d5f2ff"));}
 c.restore();
}

// Presentation mode draws directly into the exported canvas, not the classroom
// monitor. Captions occupy a separate strip; never obscure code or arrays.
function presentation(canvas,s,project){
 const c=canvas.getContext("2d"),W=1280,H=canvas.height/canvas.width*W,m=s.material;
 c.save();c.setTransform(canvas.width/W,0,0,canvas.width/W,0,0);
 const hasCaption=!!s.caption&&project.export?.captions!==false;
 let captionSize=26,rows=hasCaption?wrap(c,s.caption,W-64,captionSize):[];
 while(rows.length>3&&captionSize>18){captionSize--;rows=wrap(c,s.caption,W-64,captionSize);}
 const captionH=hasCaption?rows.length*(captionSize+6)+18:0,available=H-captionH;
 c.fillStyle=m.kind==="image"?"#eaf2f8":"#101a2b";c.fillRect(0,0,W,H);
 if(m.kind==="image"&&m.image){
  const im=m.image,k=Math.min(W/im.naturalWidth,available/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
  c.drawImage(im,(W-w)/2,(available-h)/2,w,h);
 }else if(m.kind==="code"){
  const title=m.title||"Python",all=String(s.code||"").split("\n"),offset=Math.max(0,Number(m.lineStart||1)-1),count=Math.max(1,Number(m.lineCount||8)),codeRows=all.slice(offset,offset+count);
  const outputH=s.outputVisible?Math.min(150,available*.26):0;
  const top=78,bottom=available-outputH-24,room=Math.max(50,bottom-top);
  let fs=Math.max(12,Math.min(48,Number(m.fontSize)||46,Math.floor(room/Math.max(1,count)/1.28)));
  c.font=fs+"px monospace";while(fs>12&&codeRows.some(v=>c.measureText(v).width>W-125)){fs--;c.font=fs+"px monospace";}
  rect(c,24,16,W-48,49,"#193850",8);text(c,title,43,49,25,"#d5f2ff");
  const lh=fs*1.28;
  codeRows.forEach((v,i)=>{const y=top+fs+i*lh;if(y>bottom)return;text(c,String(offset+i+1).padStart(2,"0"),38,y,fs*.76,"#809cb0","monospace");text(c,v,112,y,fs,"#e7f3ff","monospace");});
  if(s.outputVisible){const y=available-outputH;rect(c,24,y,W-48,outputH-12,"#203a46",10);text(c,s.outputError?"ERROR":"OUTPUT",44,y+29,20,"#91e5ba");let size=36,outputRows=wrap(c,s.output,W-96,size);while(outputRows.length*(size+4)>outputH-45&&size>16){size--;outputRows=wrap(c,s.output,W-96,size);}outputRows.forEach((v,i)=>text(c,v,44,y+50+size*.72+i*(size+4),size,s.outputError?"#ffb4b4":"#b5f8d3","monospace"));}
 }else{
  text(c,m.title||"",34,52,31,"#d5f2ff");let fs=33,lines=wrap(c,m.text||"",W-70,fs);while(fs>14&&lines.length*(fs+9)>available-100){fs--;lines=wrap(c,m.text||"",W-70,fs);}lines.forEach((v,i)=>{if(104+i*(fs+9)<available)text(c,v,35,104+i*(fs+9),fs,"#fff");});
 }
 if(hasCaption){c.fillStyle="#071625";c.fillRect(0,available,W,captionH);rows.forEach((v,i)=>text(c,v,W/2,available+captionSize+8+i*(captionSize+6),captionSize,"#fff","system-ui","center"));}
 c.restore();
}

function drawClassroom(canvas,s,project){if(s.algorithm&&!s.branding){drawAlgorithm(canvas,s,project);return;}if(s.branding){drawBrand(canvas,s.branding,project,(ctx,x,y,k,p)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-640,-652);teacher(ctx,{...fresh(),x:640,pose:"namashkar",progress:.3+.35*p,time:s.time});ctx.restore();});return;}if(s.material?.fullScreen&&["screenClose","desk"].includes(s.camera)){presentation(canvas,s,project);return;}const c=canvas.getContext("2d");const depth=s.z||0,k=1-.16*depth,foot=652-77.8*depth,portrait=canvas.height>canvas.width;let frame=s.cameraRect;if(project.teacher?.cameraSafety!==false&&!portrait&&!["boardClose","screenClose"].includes(s.camera)&&s.x>=0){const bounds=[Math.max(0,s.x-82*k),Math.max(0,foot-360*k),Math.min(1280,s.x+82*k),Math.min(720,foot+16)];frame=safeFrame(frame,bounds);if(s.camera==="writing"&&s.x<=655)frame=safeFrame([0,55,850,478.125],bounds);}const [x,y,w,h]=frame; c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.save();const fit=Math.min(canvas.width/w,canvas.height/h);c.fillStyle="#102d4c";c.fillRect(0,0,canvas.width,canvas.height);c.translate((canvas.width-w*fit)/2,(canvas.height-h*fit)/2);c.scale(fit,fit);c.translate(-x,-y);room(c,s);if(project.classroom?.anita){const other=s.otherActor||{x:810};let ox=other.x;if(Math.abs(ox-s.x)<150)ox=s.x>780?650:Math.min(810,s.x+165);teacher(c,{...fresh(),...other,x:ox,actor:s.actor==="anita"?"champuter":"anita",time:s.time,speaking:false,speechClock:null,marker:null,walkPlan:null,pose:"idle",living:project.classroom?.livingMotion!==false,listening:s.speaking,lookDirection:Math.sign(s.x-ox)});}teacher(c,{...s,living:project.classroom?.livingMotion!==false,lookDirection:project.classroom?.anita?Math.sign((s.otherActor?.x??810)-s.x):0});if(s.seated){rect(c,859,492,366,25,"#805d45",5);rect(c,868,486,350,13,"#ba9270",4);rect(c,924,481,89,12,"#dbe4ec",3);for(let i=0;i<11;i++)line(c,930+i*7,483,930+i*7,490,"#8a9bab",1);ellipse(c,1027,487,12,6,s.runFlash?"#22c55e":"#34485a");}c.restore();const scale=canvas.width/1280;c.save();c.scale(scale,scale);const ch=canvas.height/scale; if(s.message){rect(c,40,55,1200,64,"#075985ed",12);text(c,s.message,640,97,28,"#fff","system-ui","center")}if(s.caption&&project.export?.captions!==false){const size=canvas.height>canvas.width?35:27;const rows=wrap(c,s.caption,1130,size).slice(-4),bh=rows.length*(size+8)+24;rect(c,32,ch-bh-24,1216,bh,"#071625ed",10);rows.forEach((row,i)=>text(c,row,640,ch-bh-24+size+10+i*(size+8),size,"#fff","system-ui","center"))}if(s.message&&s.message.includes("Subscribe")&&!s.material)text(c,"www.learnwithchampak.live",640,ch-10,19,"#075985","system-ui","center");c.restore();}

const focusCanvases=new WeakMap();
function focusCanvas(canvas){
 let c=focusCanvases.get(canvas);if(!c){c=document.createElement("canvas");focusCanvases.set(canvas,c);}
 if(c.width!==canvas.width||c.height!==canvas.height){c.width=canvas.width;c.height=canvas.height;}
 return c;
}
function focusedContent(canvas,s,project,target){
 if(target==="board"&&!s.boardMaterial){
  const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  // Crop only the written working region, rather than enlarging the teacher.
  const [x,y,bw,bh]=[67,330,505,155],fit=Math.min(w*.94/bw,h*.82/bh);
  c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle="#f4f8fb";c.fillRect(0,0,w,h);
  c.fillStyle="#155c92";c.font="bold "+Math.round(w*.026)+"px system-ui";c.textAlign="center";c.fillText("WHITEBOARD",w/2,h*.075);
  c.translate((w-bw*fit)/2,(h-bh*fit)/2);c.scale(fit,fit);c.beginPath();c.rect(0,0,bw,bh);c.clip();c.translate(-x,-y);room(c,s);c.restore();return;
 }
 let m=target==="board"?s.boardMaterial:target==="screen"?s.material:null;
 if(target==="output"){
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height;let fs=Math.max(12,Math.round(w*.036));const rows=String(s.output||"(No output)").split("\n"),top=h*.17;
 c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle="#101a2b";c.fillRect(0,0,w,h);c.fillStyle=s.outputError?"#ffb4b4":"#91e5ba";c.font="bold "+Math.round(w*.026)+"px system-ui";c.textAlign="left";c.fillText(s.outputError?"PROGRAM ERROR":"PROGRAM OUTPUT",w*.045,h*.10);
 while(fs>12){c.font=fs+"px monospace";if(rows.length*fs*1.24<=h*.77&&rows.every(line=>c.measureText(line).width<=w*.90))break;fs--;}
 c.font=fs+"px monospace";c.textBaseline="top";c.beginPath();c.rect(w*.045,top,w*.91,h*.78);c.clip();rows.forEach((line,i)=>c.fillText(line,w*.045,top+i*fs*1.24));c.restore();return;
 }
 if(!m||target==="code"){const lines=String(s.code||"").split("\n");m={...(s.material?.kind==="code"?s.material:{}),kind:"code",title:s.material?.title||"Code editor",lineCount:s.material?.lineCount||Math.min(14,Math.max(1,lines.length-(s.focusView?.page||0)*14)),lineStart:s.material?.lineStart||1+(s.focusView?.page||0)*14};}
 presentation(canvas,{...s,material:m},project);
}
function objectivePanel(canvas,opening){
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height,u=Math.min(w/1280,h/720),pad=w*.07;
 c.setTransform(1,0,0,1,0,0);const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#10263d");bg.addColorStop(1,"#234e70");c.fillStyle=bg;c.fillRect(0,0,w,h);
 text(c,"LEARN WITH CHAMPAK",pad,h*.10,Math.max(14,22*u),"#f2d28b");const head=wrap(c,opening.title,w-pad*2,Math.max(24,48*u));head.forEach((v,i)=>text(c,v,pad,h*.21+i*52*u,Math.max(24,48*u),"#fff"));
 const start=h*.28+(head.length-1)*52*u,available=h-start-h*.10;let fs=Math.max(16,34*u),rows=[];
 const fit=()=>opening.items.flatMap((item,i)=>wrap(c,(opening.items.length>1?(i+1)+". ":"")+item,w-pad*2,fs));
 while(fs>13){rows=fit();if(rows.length*fs*1.45<=available)break;fs--;}rows=fit();const limit=Math.max(1,Math.floor(available/(fs*1.45)));if(rows.length>limit){rows=rows.slice(0,limit);rows[limit-1]+=" …";}
 rows.forEach((v,i)=>text(c,v,pad,start+fs+i*fs*1.45,fs,"#e1eef8"));
 line(c,pad,h*.92,w-pad,h*.92,"#547998",Math.max(1,u));text(c,"UNDERSTAND  /  VISUALIZE  /  IMPLEMENT",pad,h*.97,Math.max(10,15*u),"#b4cbdc");
}
function materialTarget(s){return s.focusView?.target||s.teachingView||(s.material?"screen":s.outputVisible?"output":s.code?"code":s.boardMaterial||s.board.length||s.strokes.length?"board":null);}
function drawTeaching(canvas,s,p,layout){
 const clean={...s,caption:""};
 if(s.objectives){objectivePanel(canvas,s.objectives);return true;}
 if(s.pythonLab){drawPythonLab(canvas,s.pythonLab);return true;}
 if(s.diagramStep){drawDiagramStep(canvas,s.diagramStep,"");return true;}
 if(s.algorithm){drawAlgorithm(canvas,clean,p);return true;}
 if(layout==="split"&&s.code&&s.outputVisible){
  const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height,portrait=h>w,b=document.createElement("canvas");b.width=portrait?w:Math.round(w*.62);b.height=portrait?Math.round(h*.62):h;
  focusedContent(b,clean,p,"code");c.setTransform(1,0,0,1,0,0);c.fillStyle="#11263a";c.fillRect(0,0,w,h);c.drawImage(b,0,0);const bx=portrait?0:b.width,by=portrait?b.height:0;b.width=portrait?w:w-bx;b.height=portrait?h-by:h;focusedContent(b,clean,p,"output");c.drawImage(b,bx,by);return true;
 }
 const target=materialTarget(s);if(!target)return false;focusedContent(canvas,clean,p,target);return true;
}
const panelCanvases=new WeakMap();
function panelCanvas(canvas,w,h){let b=panelCanvases.get(canvas);if(!b){b=document.createElement("canvas");panelCanvases.set(canvas,b);}w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(b.width!==w)b.width=w;if(b.height!==h)b.height=h;return b;}
function drawSpeakerPanel(c,s,x,y,w,h){
 c.save();c.beginPath();c.roundRect(x,y,w,h,12);c.clip();c.fillStyle="#dbeaf5";c.fillRect(x,y,w,h);
 const k=Math.min(w/195,h/250);c.translate(x+w/2,y+h*.12);c.scale(k,k);c.translate(-640,-300);teacher(c,{...fresh(),actor:s.actor||"champuter",x:640,z:0,pose:"idle",angle:0,speaking:s.speaking,speechClock:s.speechClock,speechGesture:s.speechGesture,time:s.time,living:true});c.restore();
 c.fillStyle="#173953";c.fillRect(x,y+h-Math.max(24,h*.12),w,Math.max(24,h*.12));text(c,s.actor==="anita"?"Anita":"Champuter",x+w/2,y+h-Math.max(7,h*.028),Math.max(12,Math.min(22,w*.10)),"#fff","system-ui","center");
}
export function draw(canvas,s,project){
 const layout=chooseLayout(s,project);if(s.branding||layout==="classroom"){drawClassroom(canvas,layout==="classroom"&&!s.branding?{...s,algorithm:null,diagramStep:null,material:s.material?{...s.material,fullScreen:false}:null}:s,project);return;}
 // Reserve the caption and speaker regions before drawing teaching material.
 // Unlike an overlay, this cannot cover code or diagram nodes.
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height,portrait=h>w,scale=w/1280,fs=Math.max(16,Math.round(27*scale)),caption=project.export?.captions===false?"":s.caption||"",rows=caption?wrap(c,caption,w*.91,fs).slice(-4):[],ch=rows.length?rows.length*(fs+7)+20:0,available=h-ch;
 const pip=(layout==="pip"||layout==="split"&&s.speaking)&&!s.branding;
 const pad=Math.max(8,Math.round(w*.012)),side=pip&&!portrait?Math.round(w*.19):0,stack=pip&&portrait?Math.round(available*.22):0;
 const mw=w-side-(side?pad:0),mh=available-stack-(stack?pad:0);
 const buffer=panelCanvas(canvas,mw,mh);
 if(!drawTeaching(buffer,s,project,layout)){drawClassroom(canvas,s,project);return;}
 c.setTransform(1,0,0,1,0,0);c.fillStyle="#102139";c.fillRect(0,0,w,h);c.drawImage(buffer,0,0,mw,mh);
 if(pip){if(portrait){const pw=Math.min(w*.48,stack*.95);drawSpeakerPanel(c,s,(w-pw)/2,mh+pad,pw,stack);}else{const ph=Math.min(available*.77,side*1.35);drawSpeakerPanel(c,s,mw+pad,(available-ph)/2,side,ph);}}
 if(ch){c.fillStyle="#071625";c.fillRect(0,available,w,ch);rows.forEach((v,i)=>text(c,v,w/2,available+fs+8+i*(fs+7),fs,"#fff","system-ui","center"));}
}
