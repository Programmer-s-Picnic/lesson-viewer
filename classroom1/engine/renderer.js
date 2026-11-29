// Persistent classroom renderer. World coordinates are 1280 x 720.
const W=1280,H=720;
export const zones={center:640,whiteboard:540,computer:975,screen:735};
export function fresh(){return {x:-90,pose:"idle",facing:1,angle:0,gait:0,gaitWeight:0,turnWeight:0,mouth:0,speechClock:null,board:[],code:"",output:"",message:"",caption:"",speaking:false,camera:"wide",cameraRect:[0,0,W,H],time:0,progress:0,target:"",underline:false,runFlash:false,marker:null};}
const views={wide:[0,0,W,H],board:[0,55,800,450],desk:[490,160,790,444],screen:[510,30,770,433]};
export function cameraRect(name,portrait=false){const r=views[name]||views.wide;if(!portrait)return r.slice();const center=name==="board"?320:name==="desk"?985:name==="screen"?970:640;const h=name==="wide"?720:630;return [Math.max(0,Math.min(W-h*9/16,center-h*9/32)),name==="wide"?0:35,h*9/16,h];}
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
 rect(c,42,78,552,322,"#92a3af",10);rect(c,49,85,538,308,"#fff",5);rect(c,59,95,518,288,"#fcfdfd",3);text(c,"WHITEBOARD",68,121,15,"#64748b");
 clipped(c,67,133,505,244,()=>{let y=172;for(const item of s.board){text(c,item.text,82,y,34,"#155c92","Comic Sans MS, cursive");if(item.underlined){c.font="34px Comic Sans MS, cursive";line(c,82,y+8,82+c.measureText(item.text).width,y+8,"#e35b45",4)}y+=58}});
 rect(c,76,391,482,11,"#718390",3);rect(c,92,384,50,7,"#155c92",3);rect(c,493,381,42,12,"#334155",3);
 rect(c,680,78,558,323,"#263747",12);rect(c,691,89,536,301,"#101a2b",6);text(c,"PYTHON  /  LIVE DEMONSTRATION",711,117,17,"#9db5c8");
 rect(c,710,130,495,153,"#17263b",5);clipped(c,717,137,480,140,()=>{s.code.split("\n").forEach((v,i)=>{text(c,String(i+1),723,167+i*31,17,"#8396aa","monospace");text(c,v,755,167+i*31,25,"#b9e5ff","monospace")});if(s.pose==="type"){const rows=s.code.split("\n"),last=rows.at(-1);c.font="25px monospace";if(Math.floor(s.time*3)%2)rect(c,755+c.measureText(last).width,146+(rows.length-1)*31,3,25,"#fbbf24")}});
 rect(c,710,294,495,79,"#1d3146",5);text(c,"OUTPUT",724,315,15,"#a9bdcc");text(c,s.output||"—",724,354,34,s.output?"#86efac":"#72869a","monospace");
 rect(c,1015,103,190,23,s.runFlash?"#16a34a":"#276e54",4);text(c,"▶ RUN",1110,120,15,"#fff","system-ui","center");
 // desk and monitor
 ellipse(c,1020,645,200,21,"#00000018");rect(c,885,512,17,128,"#6d4c36",4);rect(c,1182,512,17,128,"#6d4c36",4);rect(c,859,492,366,25,"#805d45",5);rect(c,868,486,350,13,"#ba9270",4);
 rect(c,1014,403,158,76,"#34485a",5);rect(c,1020,409,146,61,"#d9ecf6",3);text(c,"Python",1030,429,13,"#075985");clipped(c,1024,432,140,34,()=>s.code.split("\n").slice(-2).forEach((v,i)=>text(c,v,1027,445+i*13,10,"#183447","monospace")));
 rect(c,1088,479,10,9,"#34485a");rect(c,1065,487,55,5,"#34485a",2);rect(c,924,481,89,12,"#dbe4ec",3);for(let i=0;i<11;i++)line(c,930+i*7,483,930+i*7,490,"#8a9bab",1);ellipse(c,1191,487,12,6,"#34485a");
}
function drawMouth(c,s,x,y){
 const v=s.speechClock;let shape="rest",open=0;
 if(s.speaking&&v){const age=Math.max(0,(performance.now()-v.at)/1000),rate=v.rate||1;const chars=Array.from(v.text||"");const index=Math.floor(age*11*rate);const ch=(chars[Math.min(chars.length-1,index)]||"").toLowerCase();const pulse=Math.max(0,Math.sin(age*22*rate));
 if(/[bmp\s.,!?।]/u.test(ch)){shape="closed";open=0}else if(/[ouowोौुू]/u.test(ch)){shape="round";open=4+5*pulse}else if(/[aeiouअआइईउऊएऐओऔािीेै]/u.test(ch)){shape="wide";open=4+7*pulse}else{shape="wide";open=2+4*pulse}}
 if(open>0){ellipse(c,x,y,shape==="round"?6:12,open,"#783d35");if(open>6&&shape==="wide")line(c,x-7,y-open*.45,x+7,y-open*.45,"#fff3e5",2)}else{c.beginPath();c.moveTo(x-11,y);c.quadraticCurveTo(x,y+(s.speaking?1:5),x+11,y);c.strokeStyle="#874936";c.lineWidth=2.5;c.stroke()}
}
function teacher(c,s){
 const angle=s.angle||0,back=Math.cos(angle)<-.55,side=Math.abs(Math.sin(angle)),dir=Math.sin(angle)>=0?1:-1,bodyWidth=Math.max(.48,Math.abs(Math.cos(angle))),faceWidth=Math.max(.45,Math.abs(Math.cos(angle))),gait=s.gait||0,weight=s.gaitWeight||0;
 const x=s.x,walking=s.pose==="walk",stride=walking?Math.sin(gait*Math.PI*2)*28*weight:0,bob=walking?Math.sin(gait*Math.PI*4)*2.5*weight:0,base=652-bob,headY=base-290+(s.pose==="namashkar"?12*Math.max(0,Math.min(1,(s.progress||0)*5,(1-(s.progress||0))*5)):0),shoulderY=base-215,hipY=base-112,skin="#d6a17e";
 ellipse(c,x,654,50,9,"#00000025");
 const leg=(i)=>{const phase=((gait+i*.5)%1+1)%1;const swing=phase>=.56;const u=swing?(phase-.56)/.44:phase/.56;const offset=(swing?(-1+2*(u*u*(3-2*u))):(1-2*u))*36*weight*dir;const lift=swing?Math.sin(Math.PI*u)*24*weight:0;const hx=x+(i?1:-1)*20*bodyWidth;const fx=hx+offset,fy=644-lift;const ky=hipY+57-lift*.36,kx=hx+(fx-hx)*.45+dir*lift*.45;line(c,hx,hipY,kx,ky,"#334155",30);line(c,kx,ky,fx,fy-5,skin,16);line(c,fx-dir*5,fy,fx+dir*15,fy,"#263547",14);};
 if(walking){leg(0);leg(1)}else{for(const i of [-1,1]){const hx=x+i*20*bodyWidth;const shift=(s.turnWeight||0)*i*7;line(c,hx,hipY,hx+shift,hipY+60,"#334155",30);line(c,hx+shift,hipY+60,hx+shift,644,skin,16);line(c,hx+shift-7,644,hx+shift+10,644,"#263547",14)}}
 rect(c,x-38*bodyWidth,hipY-8,76*bodyWidth,35,"#334155",8);rect(c,x-44*bodyWidth,shoulderY-12,88*bodyWidth,112,"#111111",18);
 if(!back){c.save();c.translate(x,0);c.scale(Math.max(.22,1-side*.72),1);c.translate(-x,0);text(c,"CHAMPUTER",x,shoulderY+18,11,"#ed514e","system-ui","center");
 rect(c,x-28,shoulderY+26,56,48,"#b8c9d1",1);rect(c,x-25,shoulderY+29,50,42,"#94acb8",1);ellipse(c,x-8,shoulderY+42,7,9,"#43576a");rect(c,x-17,shoulderY+49,20,19,"#243444",4);rect(c,x+5,shoulderY+37,18,26,"#263747",2);line(c,x-9,shoulderY+59,x+9,shoulderY+61,"#c49b80",5);c.restore();}else{line(c,x-25,shoulderY+10,x+25,shoulderY+10,"#292929",2);}
 const arm=(side,tx,ty)=>{const sx=x+side*36*bodyWidth,sy=shoulderY+10;const ex=(sx+tx)/2+side*10,ey=(sy+ty)/2+13;line(c,sx,sy,ex,ey,skin,15);line(c,ex,ey,tx,ty,skin,13);ellipse(c,tx,ty,7,7,skin)};
 if(s.pose==="write"&&s.marker){arm(-1,s.marker[0],s.marker[1]);line(c,s.marker[0],s.marker[1],s.marker[0]-10,s.marker[1]-3,"#155c92",5);arm(1,x+49,shoulderY+88)}
 else if(s.pose==="type"||s.pose==="click"){const j=Math.sin(s.time*25)*4;arm(-1,962,480+j);arm(1,s.pose==="click"?1191:984,480-j)}
 else if(s.pose==="point"){arm(1,Math.min(1195,x+135),s.target==="output"?345:220);arm(-1,x-48,shoulderY+80)}
 else if(s.pose==="namashkar"){const q=Math.min(1,(s.progress||0)*5,(1-(s.progress||0))*5);const k=Math.max(0,q);const y=shoulderY+26;arm(-1,x-55+49*k,shoulderY+88-62*k);arm(1,x+55-49*k,shoulderY+88-62*k);if(k>.85){rect(c,x-13,y-32,13,39,"#e6b590",5,"#936348");rect(c,x,y-32,13,39,"#e6b590",5,"#936348");line(c,x,y-28,x,y+4,"#936348",2)}}
 else if(s.pose==="wave"){arm(1,x+68,headY-25+Math.sin(s.time*9)*12);arm(-1,x-48,shoulderY+86)}
 else{const reach=walking?stride*dir*.9:0;arm(-1,x-48*bodyWidth-reach,shoulderY+88-Math.abs(reach)*.25);arm(1,x+48*bodyWidth+reach,shoulderY+88-Math.abs(reach)*.25)}
 rect(c,x-12,headY+39,24,27,skin,8);c.save();c.translate(x,headY);c.scale(faceWidth,1);c.translate(-x,-headY);ellipse(c,x,headY,47,56,"#e6b590");ellipse(c,x-46,headY+3,7,11,skin);ellipse(c,x+46,headY+3,7,11,skin);
 c.beginPath();c.moveTo(x-45,headY-5);c.quadraticCurveTo(x-57,headY-64,x,headY-58);c.quadraticCurveTo(x+56,headY-62,x+45,headY-5);c.lineTo(x+23,headY-32);c.quadraticCurveTo(x-8,headY-20,x-31,headY-33);c.closePath();c.fillStyle="#353e49";c.fill();
 if(back){ellipse(c,x,headY-9,45,48,"#353e49");line(c,x-26,headY+25,x+26,headY+25,"#525963",2);c.restore();return;}
 if(side>.65){const sx=x+dir*19;ellipse(c,x-dir*30,headY+7,8,12,skin);rect(c,sx-15,headY-8,30,22,null,5,"#334155");ellipse(c,sx+dir*4,headY+3,4,4,"#253344");line(c,x-dir*24,headY-1,sx-dir*15,headY-1,"#334155",2);line(c,sx+dir*8,headY+8,sx+dir*20,headY+19,"#b87e5e",3);line(c,sx+dir*5,headY+24,sx+dir*15,headY+25,"#34302e",4);drawMouth(c,s,sx+dir*9,headY+34);c.restore();return;}
 rect(c,x-39,headY-8,33,22,null,6,"#334155");rect(c,x+6,headY-8,33,22,null,6,"#334155");line(c,x-6,headY+1,x+6,headY+1,"#334155",3);const blink=Math.floor(s.time*2)%13===12;ellipse(c,x-22,headY+3,4,blink?1:4,"#253344");ellipse(c,x+22,headY+3,4,blink?1:4,"#253344");line(c,x,headY+9,x-3,headY+20,"#b87e5e",2);
 c.beginPath();c.moveTo(x-15,headY+25);c.quadraticCurveTo(x-7,headY+18,x,headY+23);c.quadraticCurveTo(x+7,headY+18,x+15,headY+25);c.strokeStyle="#37312e";c.lineWidth=4;c.lineCap="round";c.stroke();drawMouth(c,s,x,headY+35);c.restore();
}
export function draw(canvas,s,project){const c=canvas.getContext("2d");const [x,y,w,h]=s.cameraRect; c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(canvas.width/w,canvas.height/h);c.translate(-x,-y);room(c,s);teacher(c,s);c.restore();const scale=canvas.width/1280;c.save();c.scale(scale,scale);const ch=canvas.height/scale; if(s.message){rect(c,40,55,1200,64,"#075985ed",12);text(c,s.message,640,97,28,"#fff","system-ui","center")}if(s.caption&&project.export?.captions!==false){const size=canvas.height>canvas.width?35:27;const rows=wrap(c,s.caption,1130,size).slice(-4),bh=rows.length*(size+8)+24;rect(c,32,ch-bh-24,1216,bh,"#071625ed",10);rows.forEach((row,i)=>text(c,row,640,ch-bh-24+size+10+i*(size+8),size,"#fff","system-ui","center"))}if(s.message&&s.message.includes("Subscribe"))text(c,"www.learnwithchampak.live",640,ch-10,19,"#075985","system-ui","center");c.restore();}
