// Original, deterministic canvas motion graphics. No external assets required.
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>1-Math.pow(1-clamp(t),3);
function box(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function txt(c,v,x,y,size,color="#fff",weight=700,align="center"){c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(v,x,y);}
function fit(c,v,x,y,size,width,color="#fff",weight=700){c.font=weight+" "+size+"px system-ui, sans-serif";const w=c.measureText(v).width;txt(c,v,x,y,Math.min(size,size*width/Math.max(1,w)),color,weight);}
function line(c,points,color,width=3){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";c.stroke();}
function circle(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function symbol(c,name,x,y,size,color){c.save();c.translate(x,y);c.scale(size/40,size/40);c.lineWidth=2.7;c.strokeStyle=color;c.fillStyle=color;c.lineJoin="round";c.lineCap="round";
 if(name==="like"){c.beginPath();c.moveTo(-9,15);c.lineTo(-9,-1);c.lineTo(0,-14);c.quadraticCurveTo(7,-20,7,-10);c.lineTo(5,-3);c.lineTo(15,-3);c.quadraticCurveTo(19,-3,17,3);c.lineTo(13,14);c.quadraticCurveTo(12,17,8,17);c.lineTo(-9,15);c.stroke();box(c,-17,-2,6,19,2,color);}
 else if(name==="share"){line(c,[[-11,0],[10,-12]],color,3);line(c,[[-11,0],[10,12]],color,3);circle(c,-12,0,5,color);circle(c,12,-12,5,color);circle(c,12,12,5,color);}
 else if(name==="subscribe"){box(c,-17,-12,34,24,6,color);c.beginPath();c.moveTo(-4,-6);c.lineTo(7,0);c.lineTo(-4,6);c.closePath();c.fillStyle="#a51b35";c.fill();}
 else{c.beginPath();c.roundRect(-17,-13,34,25,7);c.stroke();line(c,[[-6,12],[-10,19],[2,12]],color,2.7);line(c,[[-8,-3],[8,-3]],color,2);line(c,[[-8,3],[4,3]],color,2);}
 c.restore();}
function reveal(c,t,start,length,fn){const k=ease((t-start)/length);if(k<=0)return;c.save();c.globalAlpha=k;c.translate(0,(1-k)*20);fn(k);c.restore();}
export function drawBrand(canvas,b,project,drawTeacher){const c=canvas.getContext("2d"),portrait=canvas.height>canvas.width,W=portrait?720:1280,H=portrait?1280:720;const t=clamp(b.progress),intro=b.kind==="intro";c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#061328");bg.addColorStop(.6,"#102a48");bg.addColorStop(1,"#10445b");c.fillStyle=bg;c.fillRect(0,0,W,H);
 c.save();c.globalAlpha=.16;for(let i=0;i<15;i++){const x=((i*137+t*65)%(W+140))-70;line(c,[[x,0],[x-200,H]],"#58c9f5",1);}c.restore();
 const cx=W/2;const accent="#5ce1e6",gold="#ffd166";const orbitY=intro?(portrait?250:140):(portrait?160:100);const rad=portrait?60:50;
 for(let i=0;i<3;i++){c.beginPath();c.arc(cx,orbitY,rad+13+i*13,t*2+i, t*2+i+Math.PI*(.5+i*.35));c.strokeStyle=["#5ce1e6","#ffd166","#4084b8"][i];c.lineWidth=3;c.stroke();}
 circle(c,cx,orbitY,rad,"#112e49");txt(c,"</>",cx,orbitY+1,portrait?44:36,accent,800);
 for(let i=0;i<22;i++){const a=i*2.39996+t*.65,r=rad+40+(i%5)*16;circle(c,cx+Math.cos(a)*r,orbitY+Math.sin(a)*r,1.5+i%2,i%3?accent:gold);}
 const lang=String(project.speechProfile?.lang||"").startsWith("hi"),topic=b.title||project.project?.title||"Learn something new";
 if(intro){
  const y=portrait?395:270;
  reveal(c,t,.08,.19,()=>fit(c,"LEARN WITH CHAMPAK",cx,y,portrait?55:75,W-64,"#fff",850));
  reveal(c,t,.18,.17,()=>txt(c,"A PROGRAMMER’S PICNIC",cx,y+55,portrait?25:27,accent,650));
  reveal(c,t,.29,.16,()=>{box(c,cx-(portrait?320:480),y+91,portrait?640:960,portrait?86:76,18,"#153f59","#2f7890");fit(c,topic,cx,y+(portrait?134:129),portrait?34:39,W-110,gold,750);});
  reveal(c,t,.45,.20,()=>{const k=portrait?1.14:.63,base=portrait?1030:651;drawTeacher(c,cx,base,k,clamp((t-.42)/.45));});
  reveal(c,t,.65,.13,()=>fit(c,lang?"सीखो • समझो • बनाओ":"LEARN • UNDERSTAND • BUILD",cx,portrait?1105:690,portrait?31:20,W-50,accent,700));
 }else{
  reveal(c,t,.06,.15,()=>fit(c,lang?"फिर मिलेंगे!":"KEEP LEARNING!",cx,portrait?285:190,portrait?65:70,W-60,"#fff",850));
  reveal(c,t,.15,.16,()=>fit(c,lang?"आज कुछ नया सीखा?":"LEARNED SOMETHING NEW?",cx,portrait?350:245,portrait?30:26,W-50,accent,650));
  const labels=["LIKE","SHARE","SUBSCRIBE","COMMENT"],names=["like","share","subscribe","comment"],colors=["#124966","#125569","#b42343","#284b6e"];
  labels.forEach((v,i)=>{const cols=portrait?2:4,cell=portrait?298:266,row=Math.floor(i/cols),col=i%cols,x=portrait?50+col*322:90+col*278,y=(portrait?430:300)+row*180;
  reveal(c,t,.23+i*.105,.16,k=>{const pulse=1+Math.sin(Math.PI*clamp((t-.30-i*.105)/.12))*.05;c.save();c.translate(x+cell/2,y+64);c.scale(pulse,pulse);box(c,-cell/2,-64,cell,128,18,colors[i],"#ffffff35");symbol(c,names[i],0,-20,43,"#fff");txt(c,v,0,35,portrait?26:25,"#fff",800);c.restore();});});
  reveal(c,t,.65,.15,()=>{const yy=portrait?865:500;fit(c,b.challenge||(lang?"अपना सवाल कमेंट में लिखिए":"ASK YOUR QUESTION IN THE COMMENTS"),cx,yy,portrait?31:29,W-65,gold,700);fit(c,"www.learnwithchampak.live",cx,yy+47,portrait?27:26,W-65,"#fff",650);});
  reveal(c,t,.74,.14,()=>{const k=portrait?.86:.47;drawTeacher(c,portrait?cx:1120,portrait?1190:707,k,clamp((t-.72)/.28));});
 }
 // Brief cinematic reveal at the start, final card holds until the next scene.
 if(t<.065){c.fillStyle="rgba(5,15,31,"+(1-t/.065)+")";c.fillRect(0,0,W,H);}
 c.restore();}
