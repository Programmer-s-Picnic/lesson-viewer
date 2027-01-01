/* Standalone dance renderer, reusing current Champuter drawing primitives. */
(function(){
const skin="#d6a17e",face="#e6b590",shirt="#0879a8",shorts="#b9a17a",hair="#353e49";
const mix=(a,b,k)=>a+(b-a)*k, wave=(t,p=6)=>(1-Math.cos(t/p*Math.PI*2))/2, ease=x=>x*x*(3-2*x);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function line(c,a,b,col,w){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=w;c.strokeStyle=col;c.lineCap="round";c.stroke()}
function ellipse(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
function rect(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function txt(c,t,x,y,size,color="#234334",weight="normal",align="center"){c.font=weight+" "+size+"px system-ui,sans-serif";c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y)}
function drawHead(c,p,angle,mode,t,speaking,yaw=0,pitch=0){c.save();c.translate(...p);c.rotate(angle);rect(c,-12,39,24,27,8,skin);ellipse(c,0,0,47,56,face);ellipse(c,-46,3,7,11,skin);ellipse(c,46,3,7,11,skin);
c.beginPath();c.moveTo(-45,-5);c.quadraticCurveTo(-57,-64,0,-58);c.quadraticCurveTo(56,-62,45,-5);c.lineTo(23,-32);c.quadraticCurveTo(-8,-20,-31,-33);c.closePath();c.fillStyle=hair;c.fill();
c.translate(yaw*23,pitch*24);c.scale(1-Math.abs(yaw)*.45,1-Math.abs(pitch)*.22);rect(c,-39,-8,33,22,6,null,"#334155");rect(c,6,-8,33,22,6,null,"#334155");line(c,[-6,1],[6,1],"#334155",3);let blink=mode==="rest"||mode==="hum"||Math.floor(t*2)%13===12;ellipse(c,-22,3,4,blink?1:4,"#253344");ellipse(c,22,3,4,blink?1:4,"#253344");line(c,[0,9],[-3,20],"#b87e5e",2);
if(mode==="laugh"&&t%12<8||speaking){ellipse(c,0,33,11,4+Math.abs(Math.sin(t*13))*8,"#783d35");line(c,[-6,28],[6,28],"#fff3e5",2)}else if(mode==="hum"){ellipse(c,0,32,4,2,"#874936")}else{c.beginPath();c.moveTo(-13,30);c.quadraticCurveTo(0,42,13,30);c.strokeStyle="#874936";c.lineWidth=3;c.stroke()}c.restore()}

const handAngle=(from,to)=>Math.atan2(from[0]-to[0],to[1]-from[1]);
const handModes=["relaxed","open","prayer","floor","wall","curl","ear","nasal"];
function handGeometry(mode,thumbSide=1,flex=0){
 const thumb=thumbSide,open=mode==="open"||mode==="floor"||mode==="ear",nasal=mode==="nasal";
 const fingers=[-7.2,-2.4,2.4,7.2].map((x,i)=>{
  const length=[14,18,19,15][i],splay=open?(i-1.5)*2.6:mode==="prayer"?0:(i-1.5)*.65;
  // Index/middle fold in Vishnu mudra. Ring/little remain extended.
  const thumbIndex=thumb>0?3:0,innerIndex=thumb>0?2:1;
  const bend=nasal&&(i===thumbIndex||i===innerIndex)?.9:mode==="curl"?.85:mode==="relaxed"?.38:clamp(flex,0,1)*.75;
  const a=[x,17],b=[x+splay*.45,17+length*.60*(1-bend*.35)],d=[x+splay,17+length*(1-bend*.9)];
  if(bend>.65)d[0]+=thumb*3;
  return [a,b,d];
 });
 const thumbPoints=[[thumb*7,5],[thumb*(mode==="prayer"?9:13),11],[thumb*(mode==="ear"?18:mode==="prayer"?10:mode==="nasal"?15:17),mode==="prayer"?22:mode==="nasal"?17:12]];
 return {fingers,thumb:thumbPoints};
}
function localToWorld(pt,w,angle){const co=Math.cos(angle),si=Math.sin(angle);return [w[0]+pt[0]*co-pt[1]*si,w[1]+pt[0]*si+pt[1]*co]}
function handAtContact(target,angle,mode,thumbSide,which){
 const g=handGeometry(mode,thumbSide),ringIndex=thumbSide>0?1:2;
 const local=which==="thumb"?g.thumb[2]:g.fingers[ringIndex][2],delta=localToWorld(local,[0,0],angle);
 return [target[0]-delta[0],target[1]-delta[1]];
}
function drawHand(c,w,angle,mode,thumbSide,col=skin,flex=0,scale=1){
 const g=handGeometry(mode,thumbSide,flex),outline=col==="#b78568"?"#80553f":"#a66e53",shade=col==="#b78568"?"#c69a7c":face;
 c.save();c.translate(...w);c.rotate(angle);c.scale(scale,scale);
 // Visible narrower wrist and a widening palm (rather than a circular cap).
 c.beginPath();c.moveTo(-4.7,-5);c.lineTo(4.7,-5);c.lineTo(5.2,2);c.quadraticCurveTo(10,7,9,14);c.quadraticCurveTo(7,19,0,19);c.quadraticCurveTo(-8,19,-9,14);c.quadraticCurveTo(-10,7,-5.2,2);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=outline;c.lineWidth=1;c.stroke();
 function digit(points,width){for(let i=1;i<points.length;i++)line(c,points[i-1],points[i],outline,width+1.5);for(let i=1;i<points.length;i++)line(c,points[i-1],points[i],col,width);let a=points[1],b=points[2];line(c,[a[0]-.9,a[1]],[a[0]+.9,a[1]],outline,.7);ellipse(c,b[0],b[1],width*.29,width*.38,shade)}
 digit(g.thumb,5.6);for(const pts of g.fingers)digit(pts,4.1);
 c.beginPath();c.moveTo(-4,4);c.quadraticCurveTo(0,2,4,4);c.moveTo(-4,10);c.quadraticCurveTo(0,13,4,10);c.strokeStyle=outline;c.lineWidth=.8;c.stroke();c.restore();
}
function profileHead(c,p,angle,mode,t,speaking){
 c.save();c.translate(...p);c.rotate(angle);rect(c,-10,36,20,25,8,skin);
 c.beginPath();c.moveTo(-32,-15);c.bezierCurveTo(-38,-52,-10,-62,14,-52);c.bezierCurveTo(31,-46,35,-29,32,-14);c.quadraticCurveTo(31,-5,40,7);c.quadraticCurveTo(43,12,35,14);c.lineTo(29,16);c.quadraticCurveTo(34,22,30,24);c.quadraticCurveTo(33,28,27,31);c.quadraticCurveTo(28,43,15,48);c.quadraticCurveTo(-2,52,-14,36);c.quadraticCurveTo(-32,25,-32,-15);c.closePath();c.fillStyle=face;c.fill();
 c.beginPath();c.moveTo(-32,15);c.bezierCurveTo(-45,-12,-35,-53,-10,-57);c.bezierCurveTo(12,-62,32,-49,34,-27);c.lineTo(31,-21);c.quadraticCurveTo(20,-34,8,-31);c.quadraticCurveTo(-3,-20,-15,-19);c.lineTo(-16,6);c.quadraticCurveTo(-22,16,-32,15);c.fillStyle=hair;c.fill();
 ellipse(c,-14,9,9,13,skin);line(c,[-10,-1],[12,-4],"#334155",2.5);rect(c,12,-11,19,20,5,null,"#334155");ellipse(c,23,0,3,Math.floor(t*2)%13===12?1:3.7,"#253344");
 if(speaking)ellipse(c,29,25,5,1+Math.abs(Math.sin(t*12))*4,"#783d35");else line(c,[25,25],[31,24],"#874936",1.8);c.restore()
}
function skinGradient(c,x,y,w,h){let g=c.createLinearGradient(x-w,y-h,x+w,y+h);g.addColorStop(0,"#f2c5a1");g.addColorStop(.48,"#dca781");g.addColorStop(1,"#b77c5e");return g}
function taperedLimb(c,a,b,wa,wb,col,edge="#ad795d"){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,n=[-dy/d,dx/d];c.beginPath();c.moveTo(a[0]+n[0]*wa,a[1]+n[1]*wa);c.quadraticCurveTo((a[0]+b[0])/2+n[0]*(wa+wb)*.54,(a[1]+b[1])/2+n[1]*(wa+wb)*.54,b[0]+n[0]*wb,b[1]+n[1]*wb);c.quadraticCurveTo(b[0]+dx/d*wb,b[1]+dy/d*wb,b[0]-n[0]*wb,b[1]-n[1]*wb);c.quadraticCurveTo((a[0]+b[0])/2-n[0]*(wa+wb)*.54,(a[1]+b[1])/2-n[1]*(wa+wb)*.54,a[0]-n[0]*wa,a[1]-n[1]*wa);c.quadraticCurveTo(a[0]-dx/d*wa,a[1]-dy/d*wa,a[0]+n[0]*wa,a[1]+n[1]*wa);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=1.15;c.stroke()}

const TAU=2*Math.PI,H=[[-32,0,0],[32,0,0]],lerp=(a,b,q)=>a.map((x,i)=>mix(x,b[i],q));
const names={stand:"सुनें",weight:"भार बदलें",clapEvery:"हर बीट पर ताली",armsOnly:"हाथ और ताली",sideTouch:"साइड स्टेप टच",sideTouchClap:"स्टेप टच और ताली",clap:"ताली",tap:"पैर टैप",march:"मार्च",side:"साइड स्टेप",forward:"आगे–पीछे",heel:"एड़ी–पंजा",v:"वी स्टेप",cross:"क्रॉस स्टेप",swing:"हाथ स्विंग",clapSide:"स्टेप और ताली",shoulder:"कंधे",wrist:"कलाई",bhangra:"भांगड़ा",quarter:"चौथाई मोड़",half:"आधा मोड़",turn:"पूरा चक्कर",bollywood:"बॉलीवुड",garba:"गरबा",disco:"डिस्को",cool:"विश्राम"};
const routine=["clapSide","forward","heel","v","bhangra","garba","turn","disco"];
const sideSteps=[[0,-88,0],[1,-24,0],[0,-32,0],[1,32,0],[1,88,0],[0,24,0],[1,32,0],[0,-32,0]];
const touchSteps=[[0,-80,0],[1,-48,0],[1,16,0],[0,-16,0],[0,-80,0],[1,-48,0],[1,16,0],[0,-16,0]];
const patterns={sideTouch:touchSteps,sideTouchClap:touchSteps,side:sideSteps,forward:[[0,-32,55],[1,32,55],[0,-32,0],[1,32,0],[1,32,-55],[0,-32,-55],[1,32,0],[0,-32,0]],heel:[[0,-32,44],[0,-32,0],[0,-32,-32],[0,-32,0],[1,32,44],[1,32,0],[1,32,-32],[1,32,0]],v:[[0,-75,47],[1,75,47],[0,-32,0],[1,32,0],[1,75,47],[0,-75,47],[1,32,0],[0,-32,0]],cross:[[0,-82,0],[1,-100,-26],[0,-116,0],[1,-52,0],[1,3,0],[0,20,-26],[1,32,0],[0,-32,0]],garba:[[0,-71,25],[1,-15,42],[0,-75,4],[1,-14,4],[1,56,24],[0,-10,42],[1,32,0],[0,-32,0]]};
function planFor(kind,block){let seq=kind==="beginnerRoutine"?["march","weight","sideTouch","sideTouchClap"]:kind==="routine"?routine:kind==="routineA"?routine.slice(0,4):kind==="routineB"?routine.slice(4):null;return seq?seq[block%seq.length]:kind}
function framePlan(kind,cycle){
 let turn=["quarter","half","turn"].includes(kind),dir=cycle%2?-1:1,angle=kind==="quarter"?Math.PI/2:kind==="half"?Math.PI:TAU,angles=kind==="turn"?[1/6,2/6,3/6,4/6,5/6,1,1,1]:[.25,.5,.75,1,.75,.5,.25,0],targets;
 if(turn)targets=angles.map((q,i)=>{let j=i%2,theta=dir*angle*q,a=(j===0?-1:1)*32;return [j,a*Math.cos(theta),-a*Math.sin(theta),theta]});
 else if(["stand","weight","clapEvery","armsOnly","clap","cool","tap","march","bhangra"].includes(kind))targets=Array.from({length:8},(_,i)=>[i%2,...H[i%2]]);
 else targets=patterns[kind]||sideSteps;
 let frames=[{feet:(["sideTouch","sideTouchClap"].includes(kind)?[[-16,0,0],[16,0,0]]:H).map(a=>a.slice()),theta:0}];
 for(let i=0;i<8;i++){let prev=frames[i],feet=prev.feet.map(a=>a.slice()),a=targets[i],j=a[0],theta=turn?a[3]:0;feet[j]=[a[1],a[2],theta];
 if(turn&&i>=6){j=i===6?0:1;feet=prev.feet.map(a=>a.slice());feet[j]=[H[j][0],0,kind==="turn"?theta:0];}
 frames.push({feet,theta,moving:j});}
 return frames;
}
const add3=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),norm=a=>Math.hypot(...a),unit=a=>mul(a,1/(norm(a)||1));
function ik3(root,target,L,bend){
 let vec=sub(target,root),raw=norm(vec),u=raw>1e-8?mul(vec,1/raw):[0,0,-1],d=clamp(raw,.01,2*L-.01),end=add3(root,mul(u,d)),per=sub(bend,mul(u,dot(bend,u)));
 if(norm(per)<.01)per=sub([1,0,0],mul(u,u[0]));if(norm(per)<.01)per=[0,1,0];
 return {joint:add3(add3(root,mul(u,d/2)),mul(unit(per),Math.sqrt(L*L-d*d/4))),end};
}
function armTargets(kind,b){
 let a=TAU*b/4,s=Math.sin(a),v=Math.cos(a),clap=(1+Math.cos(Math.PI*b))/2,targets=[];
 for(let side of [-1,1]){
 let x=side*(67+23*v),z=25+side*35*s,h=183+side*28*s;
 if(kind==="clap"||kind==="clapSide"||kind==="garba"){let k=kind==="clap"?Math.pow((1+Math.cos(Math.PI*b/2))/2,8):Math.pow(clap,4);x=side*mix(82,8,k);z=mix(18,66,k);h=mix(202,242+(kind==="clapSide"?45*Math.pow((1+Math.sin(Math.PI*b/4))/2,2):0),k);}
 else if(kind==="bhangra"){x=side*(70+14*s);z=12+16*v;h=309+24*side*s;}
 else if(kind==="disco"){let k=(1+side*s)/2;x=side*mix(52,100,k);z=20;h=mix(172,347,k);}
 else if(kind==="bollywood"||kind==="wrist"){x=side*(70+28*s);z=40+20*side*v;h=242+40*side*s;}
 else if(kind==="shoulder"){x=side*78;z=30;h=218+14*side*s;}
 else if(kind==="cool"){x=side*55;z=10;h=156+22*Math.sin(Math.PI*b/4);}
 if(["stand","weight","sideTouch"].includes(kind)){x=side*(kind==="stand"?55:62);z=12;h=165;}
 else if(["clapEvery","armsOnly","sideTouchClap"].includes(kind)){let k=Math.pow((1+Math.cos(kind==="clapEvery"?TAU*b:Math.PI*(b-1)))/2,4);x=side*mix(78,8,k);z=mix(20,66,k);h=mix(205,242,k);}
 targets.push([x,z,h]);}return targets;
}
function state(scene,time,mirror=false){
 let beat=clamp((time-scene.start)*scene.bpm/60,0,scene.duration*scene.bpm/60-1e-7),block=Math.floor(beat/8),local=beat%8,i=Math.floor(local),f=local-i,q=ease(f),kind=planFor(scene.step,block),frames=framePlan(kind,block),a=frames[i],b=frames[i+1],theta=mix(a.theta,b.theta,q),moving=b.moving;
 const feet=a.feet.map((pt,j)=>{let dest=b.feet[j],moved=j===moving&&(Math.hypot(dest[0]-pt[0],dest[1]-pt[1])>.01||Math.abs(dest[2]-pt[2])>.01),lift=moved?(kind==="heel"?9:kind==="bhangra"?19:15)*Math.sin(Math.PI*q):0;if(j===moving&&["march","tap","bhangra"].includes(kind))lift=Math.max(lift,(kind==="tap"?9:18)*Math.sin(Math.PI*q));return {x:mix(pt[0],dest[0],q),z:mix(pt[1],dest[1],q),yaw:mix(pt[2],dest[2],q),h:lift,moving:j===moving&&!["stand","weight","clapEvery","armsOnly"].includes(kind)};});
 let support=feet[1-moving],mid=[(feet[0].x+feet[1].x)/2,(feet[0].z+feet[1].z)/2],weight=.58*Math.sin(Math.PI*q),x=mix(mid[0],support.x,weight),z=mix(mid[1],support.z,weight),bob=(1-Math.cos(TAU*local))/2,height=128-(kind==="bhangra"?11:6)*bob;
 if(kind==="stand"||kind==="clapEvery"||kind==="armsOnly"){x=0;z=0;height=128;}
 if(kind==="weight"){x=-22*Math.cos(Math.PI*local);z=0;height=126;}
 const local3=(dx,dz,h)=>[x+Math.cos(theta)*dx+Math.sin(theta)*dz,z-Math.sin(theta)*dx+Math.cos(theta)*dz,h];
 for(let j=0;j<2;j++){let root=local3(j?23:-23,0,height),foot=feet[j],d=Math.hypot(root[0]-foot.x,root[1]-foot.z);height=Math.min(height,foot.h+4+Math.sqrt(Math.max(400,143.9*143.9-d*d))-.1);}
 let arms=armTargets(kind,local),previous=block?planFor(scene.step,block-1):kind;if(local<1&&previous!==kind)arms=arms.map((v,j)=>lerp(armTargets(previous,8)[j],v,ease(local)));
 let limbs=[];
 for(let j=0;j<2;j++){let side=j?1:-1,root=local3(side*23,0,height),foot=feet[j],ank=[foot.x,foot.z,foot.h+4],leg=ik3(root,ank,72,[Math.sin(theta),Math.cos(theta),0]),shoulder=local3(side*38,0,height+134),w=arms[j],target=local3(w[0],w[1],height+w[2]-128),arm=ik3(shoulder,target,65,[side*Math.cos(theta),-side*Math.sin(theta),-.45]);limbs.push({side,root,knee:leg.joint,ank:leg.end,shoulder,elbow:arm.joint,hand:arm.end,foot});}
 return {beat,block,local,i,f,kind,theta,x,z,height,feet,limbs,mirror,phase:scene.mode==="performance"?"performance":scene.mode==="hook"?"hook":scene.mode==="cool"?"cool":beat<16?"demo":beat<32?"count":"music"};
}
function render(c,scene,time,opts={}){
 let m=state(scene,time,opts.mirror),flip=opts.mirror?-1:1,scale=1.05,cx=442,base=580;
 let g=c.createLinearGradient(0,0,1280,720);g.addColorStop(0,"#16233d");g.addColorStop(.6,"#263b54");g.addColorStop(1,"#101e31");c.fillStyle=g;c.fillRect(0,0,1280,720);
 for(let j=0;j<6;j++){let x=70+j*150;c.fillStyle=["#bb85e40b","#55d8e80c","#f2b56b0c"][j%3];c.beginPath();c.moveTo(x,120);c.lineTo(x-150,590);c.lineTo(x+150,590);c.closePath();c.fill();}
 rect(c,32,140,820,473,18,"#263b503a","#52657c");for(let i=0;i<8;i++)line(c,[45,590-i*11],[838,590-i*11],"#7792ab28",1);
 c.save();c.beginPath();c.rect(33,141,818,471);c.clip();
 let P=([x,z,h])=>[cx+flip*x*scale,base+z*.32-h*scale];
 const ll=m.limbs.slice().sort((a,b)=>a.root[1]-b.root[1]);
 for(let l of ll){let f=l.foot,p=P([f.x,f.z,0]);ellipse(c,p[0],p[1]+4,19,6,"#0a132b88");}
 function leg(l,far){let a=P(l.root),b=P(l.knee),d=P(l.ank),col=far?"#b78568":skin,end=lerp(a,b,.78);taperedLimb(c,a,end,17,13,far?"#8d795b":shorts,"#756249");taperedLimb(c,end,b,12,10,col);taperedLimb(c,b,d,10,6,col);let f=l.foot,toe=P([f.x+Math.sin(f.yaw)*22,f.z+Math.cos(f.yaw)*22,f.h+3]);line(c,d,toe,"#27384a",14);line(c,[d[0],d[1]+5],[toe[0],toe[1]+5],"#93b5bc",3);}
 function arm(l,far){let a=P(l.shoulder),b=P(l.elbow),d=P(l.hand),col=far?"#b78568":skin,grad=skinGradient(c,b[0],b[1],25,40);taperedLimb(c,a,b,11,8,far?col:grad);taperedLimb(c,b,d,8,5,far?col:grad);drawHand(c,d,handAngle(b,d)+(m.kind==="wrist"?.25*Math.sin(TAU*m.local):0),"open",l.side*flip,col,.12,.80);}
 leg(ll[0],true);leg(ll[1],false);arm(ll[0],true);
 let sh=P([m.x,m.z,m.height+134]),hip=P([m.x,m.z,m.height]),co=Math.cos(m.theta),si=Math.sin(m.theta),wide=(50+36*Math.abs(co))*scale;
 let sg=c.createLinearGradient(sh[0]-wide/2,sh[1],sh[0]+wide/2,hip[1]);sg.addColorStop(0,"#075d87");sg.addColorStop(.5,"#259ac2");sg.addColorStop(1,"#08638e");rect(c,sh[0]-wide/2,sh[1]-9,wide,hip[1]-sh[1]+17,16,sg,"#0a5b7e");if(co>.25)txt(c,"Champuter",sh[0],sh[1]+54,12,"white","bold");
 let hp=P([m.x,m.z,m.height+190]);c.save();c.translate(...hp);c.scale(.90*scale,.90*scale);
 let front=ease(clamp((co+.12)/.55,0,1)),back=ease(clamp((-co+.12)/.55,0,1)),profile=1-Math.max(front,back);
 if(back>0){c.save();c.globalAlpha=back;ellipse(c,0,0,46,55,face);ellipse(c,0,-6,45,49,hair);c.restore();}
 if(profile>0){c.save();c.globalAlpha=profile;c.scale(si*flip>=0?1:-1,1);profileHead(c,[0,0],0,"",time,!!opts.speaking);c.restore();}
 if(front>0){c.save();c.globalAlpha=front;drawHead(c,[0,0],.04*Math.sin(TAU*m.local/4),"",time,!!opts.speaking,si*flip*.65,0);c.restore();}
 c.restore();arm(ll[1],false);c.restore();
 // Synchronized dual view: draw the very same solved legs again, without
 // advancing the animation or changing the full-body camera.
 txt(c,"पूरा डांस",115,169,18,"#d2e6f1","bold");
 rect(c,874,140,374,473,18,"#f4f5f2");
 txt(c,"पैरों की क्लोज़अप",1061,173,24,"#213b4d","bold");
 rect(c,888,188,346,274,12,"#263b54");
 c.save();c.beginPath();c.rect(889,189,344,272);c.clip();
 for(let j=0;j<5;j++)line(c,[890,451-j*13],[1232,451-j*13],"#7792ab40",1);
 const projected=m.feet.map(f=>P([f.x,f.z,0]));
 const center=(projected[0][0]+projected[1][0])/2;
 const floor=(projected[0][1]+projected[1][1])/2;
 const zoom=Math.min(1.85,280/(Math.abs(projected[0][0]-projected[1][0])+75));
 c.translate(1061,415);c.scale(zoom,zoom);c.translate(-center,-floor);
 for(let j=0;j<2;j++){let f=m.feet[j],p=projected[j];ellipse(c,p[0],p[1]+5,22,7,f.moving?"#f6b75cbb":"#0a132b88");}
 leg(ll[0],true);leg(ll[1],false);
 // Highlight movement under the actual animated shoe, synchronized with the map.
 for(let j=0;j<2;j++){let f=m.feet[j],p=projected[j];txt(c,["R","L"][j],p[0],p[1]+23,13,f.moving?"#ffd181":"#d6e8ef","bold");}
 c.restore();
 txt(c,"कदमों का नक्शा",1061,486,16,"#213b4d","bold");
 const gx=1061,gy=544,k=.73;
 for(let j=-2;j<=2;j++){line(c,[gx+j*45,499],[gx+j*45,590],"#cbd8d7",1);line(c,[940,gy+j*22],[1182,gy+j*22],"#cbd8d7",1);}
 for(let j=0;j<2;j++){let f=m.feet[j],x=gx+flip*f.x*k,y=gy-f.z*k;c.save();c.translate(x,y);c.rotate(-flip*f.yaw);ellipse(c,0,0,9,13,f.moving?"#d68d43":"#198da8");c.restore();txt(c,["R","L"][j],x,y+3,10,"white","bold");}
 txt(c,"नारंगी = चलने वाला पैर",1061,605,14,"#4b6671");
 txt(c,scene.title,640,45,32,"#f4f4ed","bold");txt(c,"CHAMPUTER  ·  DANCE STUDIO",640,76,14,"#a7c9d9","bold");
 let phase={demo:"देखकर सीखें",count:"गिनती के साथ",music:"संगीत के साथ",performance:"डांस करें!",hook:"चलिए नाचें!",cool:"आराम से समाप्त करें"}[m.phase];
 txt(c,phase,430,112,22,"#f4d49a","bold");txt(c,String(Math.round(scene.bpm*(opts.speed||1)))+" BPM",1060,111,18,"#c2d6df");
 for(let j=0;j<8;j++){let x=330+j*76;rect(c,x,637,61,48,11,j===m.i?"#f1bc66":"#364c63");txt(c,String(j+1),x+30,669,25,j===m.i?"#182c3c":"#e4edf0","bold");}
 let rem=Math.ceil(Math.max(0,(opts.totalDuration||1800)-time));txt(c,String(Math.floor(rem/60)).padStart(2,"0")+":"+String(rem%60).padStart(2,"0"),105,667,29,"#e7f0f5","bold");txt(c,"Phrase "+String(m.block+1),1143,667,18,"#c2d6df");
 return m;
}
window.ChamputerDance={state,render,names,planFor,framePlan};
})();