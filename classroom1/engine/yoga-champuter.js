/* Yoga-specific rig, styled from Classroom1's Champuter renderer.
   Coordinates are joint targets in a 1280x720 canvas; no teaching engine changes. */
(function(){
const skin="#d6a17e",face="#e6b590",shirt="#0879a8",shorts="#334155",hair="#353e49";
const mix=(a,b,k)=>a+(b-a)*k, wave=(t,p=6)=>(1-Math.cos(t/p*Math.PI*2))/2, ease=x=>x*x*(3-2*x);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function line(c,a,b,col,w){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=w;c.strokeStyle=col;c.lineCap="round";c.stroke()}
function ellipse(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
function rect(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function txt(c,t,x,y,size,color="#234334",weight="normal",align="center"){c.font=weight+" "+size+"px system-ui,sans-serif";c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y)}
// Joint layout: neck, pelvis, left elbow/wrist, right elbow/wrist, left knee/ankle, right knee/ankle.
const pose=(n,h,le,lw,re,rw,lk,la,rk,ra,head=0)=>({n,h,le,lw,re,rw,lk,la,rk,ra,head});
const stand=pose([0,-280],[0,-128],[-63,-218],[-62,-158],[63,-218],[62,-158],[-34,-65],[-35,0],[34,-65],[35,0]);
const prayer=pose([0,-280],[0,-128],[-75,-205],[-4,-240],[75,-205],[4,-240],[-34,-65],[-35,0],[34,-65],[35,0]);
const up=pose([0,-280],[0,-128],[-72,-340],[-63,-409],[72,-340],[63,-409],[-34,-65],[-35,0],[34,-65],[35,0]);
const side=pose([-40,-275],[0,-128],[-100,-224],[-116,-164],[-20,-349],[-94,-402],[-34,-65],[-35,0],[34,-65],[35,0],-.2);
const twist=pose([0,-280],[0,-128],[-70,-243],[-116,-242],[48,-222],[-17,-215],[-34,-65],[-35,0],[34,-65],[35,0]);
const march=pose([0,-280],[0,-128],[-54,-215],[-17,-252],[65,-221],[78,-166],[-70,-120],[-39,-54],[34,-65],[35,0]);
const lunge=pose([0,-255],[0,-112],[-70,-315],[-60,-382],[70,-315],[60,-382],[-94,-100],[-110,0],[77,-64],[124,0]);
const bend=pose([-112,-132],[0,-128],[-138,-65],[-138,-4],[-89,-66],[-89,-4],[-20,-63],[-27,0],[24,-62],[30,0],-1.4);
const lowLunge=pose([-100,-128],[12,-70],[-127,-66],[-128,0],[-83,-60],[-83,0],[-77,-76],[-116,0],[108,-30],[151,0],-.6);
const plank=pose([-130,-124],[10,-70],[-130,-61],[-130,0],[-97,-63],[-97,0],[86,-40],[151,0],[94,-39],[163,0],-1.05);
const knees=pose([-112,-82],[3,-40],[-130,-38],[-130,0],[-92,-36],[-92,0],[68,0],[122,0],[78,0],[134,0],-1.2);
const cobra=pose([-119,-135],[3,-28],[-144,-64],[-138,0],[-107,-58],[-101,0],[91,-18],[160,-10],[99,-17],[168,-10],-.28);
const down=pose([-112,-119],[0,-231],[-146,-60],[-180,0],[-113,-56],[-151,0],[77,-115],[113,0],[93,-112],[132,0],-2.1);
const cat=pose([-115,-137],[0,-128],[-119,-72],[-120,0],[-88,-68],[-88,0],[2,-1],[83,0],[36,-1],[110,0],-.85);
const catUp=pose([-112,-118],[0,-128],[-119,-59],[-120,0],[-88,-61],[-88,0],[2,-1],[83,0],[36,-1],[110,0],-.65);
const seated=pose([0,-177],[0,-35],[-60,-118],[-75,-43],[60,-118],[75,-43],[-102,-22],[-22,0],[102,-22],[22,0]);
const chair=pose([0,-211],[0,-66],[-72,-143],[-78,-90],[72,-143],[78,-90],[-72,-62],[-46,0],[72,-62],[46,0]);
const butterfly=pose([0,-177],[0,-35],[-60,-104],[-20,-13],[60,-104],[20,-13],[-106,-22],[-12,0],[106,-22],[12,0]);
const hum=pose([0,-177],[0,-35],[-85,-137],[-39,-235],[85,-137],[39,-235],[-102,-22],[-22,0],[102,-22],[22,0]);
const rightBreath=pose([0,-177],[0,-35],[-60,-118],[-75,-43],[76,-150],[9,-203],[-102,-22],[-22,0],[102,-22],[22,0]);
const leftBreath=pose([0,-177],[0,-35],[-76,-150],[-9,-203],[60,-118],[75,-43],[-102,-22],[-22,0],[102,-22],[22,0]);
const laugh=pose([0,-280],[0,-128],[-91,-242],[-111,-308],[91,-242],[111,-308],[-34,-65],[-35,0],[34,-65],[35,0]);
const wall=pose([-30,-275],[0,-128],[-76,-251],[-143,-256],[-47,-224],[-143,-228],[-10,-65],[38,0],[27,-65],[67,0],-.1);
const wallNear=pose([-65,-270],[0,-128],[-102,-228],[-143,-256],[-77,-200],[-143,-228],[-10,-65],[38,0],[27,-65],[67,0],-.15);
const rest=pose([-115,-29],[36,-29],[-79,-4],[-12,8],[-75,-51],[-8,-58],[114,-29],[192,-29],[114,-41],[192,-41],-Math.PI/2);
function blend(a,b,k){let o={};for(const key in a)o[key]=key==="head"?mix(a[key],b[key],k):a[key].map((v,i)=>mix(v,b[key][i],k));return o}
function mirror(p){let o={};for(const k in p)o[k]=k==="head"?-p[k]:[-p[k][0],p[k][1]];for(const [a,b] of [["le","re"],["lw","rw"],["lk","rk"],["la","ra"]]){let t=o[a];o[a]=o[b];o[b]=t}return o}

// Sagittal exercise rig. Positive X is always forward. The left and right
// anatomical limbs retain their identity; changing the lead leg never mirrors
// the head or reverses the direction of the body.
const RAD=Math.PI/180, LEG=72, ARM=65, TORSO=136;
const add=(p,x,y)=>[p[0]+x,p[1]+y];
function ik(root,target,L1,L2,bend){
 const dx=target[0]-root[0],dy=target[1]-root[1],raw=Math.hypot(dx,dy);
 const ux=raw>1e-8?dx/raw:0,uy=raw>1e-8?dy/raw:1;
 const d=clamp(raw,Math.abs(L1-L2)+.01,L1+L2-.01);
 const a=(L1*L1-L2*L2+d*d)/(2*d),b=Math.sqrt(Math.max(0,L1*L1-a*a));
 return {joint:add(root,ux*a+uy*b*bend,uy*a-ux*b*bend),end:add(root,ux*d,uy*d)};
}
function fromAngle(p,len,a){return add(p,len*Math.sin(a*RAD),len*Math.cos(a*RAD))}
function neckAt(h,lean){return add(h,TORSO*Math.sin(lean*RAD),-TORSO*Math.cos(lean*RAD))}
function profileRoots(n,h){return {shL:add(n,-5,2),shR:add(n,5,2),rootL:add(h,-5,0),rootR:add(h,5,0)}}
function sideRig(h,lean,feet,hands,head=lean,elbow=[-1,-1],name=""){
 const n=neckAt(h,lean),r=profileRoots(n,h);
 const L=ik(r.rootL,feet[0],LEG,LEG,1),R=ik(r.rootR,feet[1],LEG,LEG,1);
 const A=ik(r.shL,hands[0],ARM,ARM,elbow[0]),B=ik(r.shR,hands[1],ARM,ARM,elbow[1]);
 return {...pose(n,h,A.joint,A.end,B.joint,B.end,L.joint,L.end,R.joint,R.end,head*RAD),view:"profile",facing:1,rigName:name};
}
function upright(kind){
 const h=[0,-140],n=neckAt(h,0);
 let hands=kind==="up"?[add(n,-18,-122),add(n,-8,-124)]:[add(n,35,22),add(n,39,22)];
 return {h,lean:kind==="up"?-8:0,feet:[[-4,0],[5,0]],hands,head:kind==="up"?-8:0,elbow:kind==="up"?[1,1]:[-1,-1]};
}
// Keyframes share a direction and fixed torso/limb dimensions. A lead-leg
// exchange swaps only ankle targets (and not the entire body).
const sunTargets=[
 upright("prayer"),upright("up"),
 {h:[-20,-140],lean:115,feet:[[-24,0],[-14,0]],hands:[[100,0],[110,0]],head:112,elbow:[-1,-1]},
 {h:[-38,-72],lean:70,feet:[[-161,0],[43,0]],hands:[[113,0],[124,0]],head:20,elbow:[-1,-1]},
 {h:[-65,-74],lean:78,feet:[[-190,0],[-180,0]],hands:[[64,0],[75,0]],head:65,elbow:[-1,-1]},
 {h:[-65,-42],lean:83,feet:[[-196,0],[-186,0]],hands:[[56,0],[67,0]],head:65,elbow:[-1,-1]},
 {h:[-70,-19],lean:49,feet:[[-207,-8],[-197,-8]],hands:[[24,0],[34,0]],head:12,elbow:[-1,-1]},
 {h:[-30,-136],lean:115,feet:[[-84,0],[-74,0]],hands:[[115,0],[126,0]],head:110,elbow:[-1,-1]},
 {h:[-38,-72],lean:70,feet:[[43,0],[-161,0]],hands:[[113,0],[124,0]],head:20,elbow:[-1,-1]},
 {h:[-20,-140],lean:115,feet:[[-24,0],[-14,0]],hands:[[100,0],[110,0]],head:112,elbow:[-1,-1]},
 upright("up"),upright("prayer")
];
function sunFrame(index,previous,k,swap){
 const a=sunTargets[previous],b=sunTargets[index],lerp=(x,y)=>x.map((v,i)=>mix(v,y[i],k));
 const feet=[lerp(a.feet[0],b.feet[0]),lerp(a.feet[1],b.feet[1])];if(swap)feet.reverse();
 return sideRig(lerp(a.h,b.h),mix(a.lean,b.lean,k),feet,[lerp(a.hands[0],b.hands[0]),lerp(a.hands[1],b.hands[1])],mix(a.head,b.head,k),b.elbow,"sun");
}
function walkFrame(t,fast=false){
 const period=fast?1.05:1.45,phase=t/period%1;
 // Stance travels smoothly rearward on the ground; swing travels forward
 // with toe clearance. Left and right are half a cycle apart.
 function foot(q){q=(q+1)%1;let stride=43;if(q<.6)return [mix(stride,-stride,q/.6),0];let u=(q-.6)/.4;return [mix(-stride,stride,ease(u)),-27*Math.sin(Math.PI*u)]}
 const lf=foot(phase),rf=foot(phase+.5),h=[0,-134+2*Math.cos(phase*4*Math.PI)],n=neckAt(h,3);
 function hand(opp){let angle=clamp(opp[0]/43,-1,1)*24;let e=fromAngle(n,ARM,angle),w=fromAngle(e,ARM,angle+18);return w}
 const p=sideRig(h,3,[add(lf,-5,0),add(rf,5,0)],[hand(rf),hand(lf)],0,[-1,-1],"walk");return p;
}

function select(s,t){let r=t-s.start,title=s.title;
if(s.start===300||title.includes("सूर्य नमस्कार")){let cycle=r%100,swap=Math.floor(r/100)%2===1;if(cycle>=88)return [sunFrame(11,11,1,swap),"विश्राम · सहज श्वास"];let names=["प्रणामासन","हस्त उत्तानासन","पादहस्तासन","अश्व संचालनासन","दण्डासन","अष्टांग नमस्कार","भुजंगासन","पर्वतासन","अश्व संचालनासन","पादहस्तासन","हस्त उत्तानासन","प्रणामासन"],q=cycle/(88/12),i=Math.min(11,Math.floor(q));return [sunFrame(i,Math.max(0,i-1),ease(clamp((q-i)*3,0,1)),swap),names[i]]}
if(title.includes("शवासन"))return [rest,"शरीर को विश्राम दें"];
if(title.includes("भ्रामरी"))return [blend(seated,hum,ease(clamp(r/4,0,1))),r%10<4?"श्वास लें":"कोमल गूंज"];
if(title.includes("अनुलोम")){let p=title.includes("बायां")?leftBreath:rightBreath,hand=title.includes("बायां")?"lw":"rw",phase=Math.floor(r/4)%4;let q=blend(seated,p,ease(clamp(r/4,0,1)));q[hand]=[p[hand][0]+(phase===0||phase===3?-9:9),p[hand][1]];return [q,["बाएं से श्वास लें","दाएं से छोड़ें","दाएं से श्वास लें","बाएं से छोड़ें"][phase]]}
if(title.includes("हास्य"))return [blend(stand,laugh,wave(r,2.6)*(r%12<8?1:.1)),"हंसें · फिर सहज श्वास"];
if(title.includes("तिर्यक"))return [blend(up,Math.floor(r/8)%2?mirror(side):side,wave(r,8)),"दाएं और बाएं"];
if(title.includes("ताड़ासन"))return [blend(stand,up,wave(r,10)),"सहज खिंचाव"];
if(title.includes("कटि"))return [blend(Math.floor(r/6)%2?mirror(twist):twist,stand,wave(r,6)),"धीरे घुमाएं"];
if(title.includes("वीरभद्र"))return [blend(stand,Math.floor(r/20)%2?mirror(lunge):lunge,clamp(wave(r,20)*2,0,1)),"स्थिर और सहज"];
if(title.includes("मार्जारी"))return [blend(cat,catUp,wave(r,6)),"पीठ की हल्की गति"];
if(title.includes("भुजंग"))return [blend(knees,cobra,wave(r,10)),"छाती को हल्का उठाएं"];
if(title.includes("बद्ध"))return [butterfly,"आराम से बैठें"];
if(title.includes("दीवार"))return [blend(wall,wallNear,wave(r,4)),"दीवार पुश अप"];
if(title.includes("बैठना"))return [blend(chair,stand,wave(r,6)),"धीरे उठें और बैठें"];
if(title.includes("एड़ि")||title.includes("टखने")){let q=blend(stand,stand,0),k=wave(r,4)*12;for(let key in q)if(key!=="head")q[key][1]-=k;return [q,"एड़ी उठाएं और नीचे रखें"]}
if(title.includes("चाल")||title.includes("मार्चिंग"))return [walkFrame(r,title.includes("तेज")),"सहज कदम · विपरीत हाथ और पैर"];
if(title.includes("संतुलन")){let q=blend(stand,stand,0),k=Math.sin(r/3)*22;for(let key of ["n","h","le","lw","re","rw"])q[key][0]+=k;return [q,"धीरे भार बदलें"]}
if(title.includes("कलाई")){let q=blend(stand,twist,.65);q.lw[1]+=Math.sin(r*3)*14;q.rw[1]+=Math.cos(r*3)*14;return [q,"कलाइयों को चलाएं"]}
if(title.includes("कंध"))return [blend(stand,up,wave(r,5)*.55),"कंधे ढीले रखें"];
if(title.includes("स्वागत"))return [blend(prayer,stand,wave(r,12)*.5),"सुप्रभात"];
return [seated,"सहज विश्राम"]}
function drawHead(c,p,angle,mode,t,speaking){c.save();c.translate(...p);c.rotate(angle);rect(c,-12,39,24,27,8,skin);ellipse(c,0,0,47,56,face);ellipse(c,-46,3,7,11,skin);ellipse(c,46,3,7,11,skin);
c.beginPath();c.moveTo(-45,-5);c.quadraticCurveTo(-57,-64,0,-58);c.quadraticCurveTo(56,-62,45,-5);c.lineTo(23,-32);c.quadraticCurveTo(-8,-20,-31,-33);c.closePath();c.fillStyle=hair;c.fill();
rect(c,-39,-8,33,22,6,null,"#334155");rect(c,6,-8,33,22,6,null,"#334155");line(c,[-6,1],[6,1],"#334155",3);let blink=mode==="rest"||mode==="hum"||Math.floor(t*2)%13===12;ellipse(c,-22,3,4,blink?1:4,"#253344");ellipse(c,22,3,4,blink?1:4,"#253344");line(c,[0,9],[-3,20],"#b87e5e",2);
if(mode==="laugh"&&t%12<8||speaking){ellipse(c,0,33,11,4+Math.abs(Math.sin(t*13))*8,"#783d35");line(c,[-6,28],[6,28],"#fff3e5",2)}else if(mode==="hum"){ellipse(c,0,32,4,2,"#874936")}else{c.beginPath();c.moveTo(-13,30);c.quadraticCurveTo(0,42,13,30);c.strokeStyle="#874936";c.lineWidth=3;c.stroke()}c.restore()}
function profileHead(c,p,angle,mode,t,speaking){
 c.save();c.translate(...p);c.rotate(angle);rect(c,-10,36,20,25,8,skin);
 c.beginPath();c.moveTo(-32,-15);c.bezierCurveTo(-38,-52,-10,-62,14,-52);c.bezierCurveTo(31,-46,35,-29,32,-14);c.quadraticCurveTo(31,-5,40,7);c.quadraticCurveTo(43,12,35,14);c.lineTo(29,16);c.quadraticCurveTo(34,22,30,24);c.quadraticCurveTo(33,28,27,31);c.quadraticCurveTo(28,43,15,48);c.quadraticCurveTo(-2,52,-14,36);c.quadraticCurveTo(-32,25,-32,-15);c.closePath();c.fillStyle=face;c.fill();
 c.beginPath();c.moveTo(-32,15);c.bezierCurveTo(-45,-12,-35,-53,-10,-57);c.bezierCurveTo(12,-62,32,-49,34,-27);c.lineTo(31,-21);c.quadraticCurveTo(20,-34,8,-31);c.quadraticCurveTo(-3,-20,-15,-19);c.lineTo(-16,6);c.quadraticCurveTo(-22,16,-32,15);c.fillStyle=hair;c.fill();
 ellipse(c,-14,9,9,13,skin);line(c,[-10,-1],[12,-4],"#334155",2.5);rect(c,12,-11,19,20,5,null,"#334155");ellipse(c,23,0,3,Math.floor(t*2)%13===12?1:3.7,"#253344");
 if(speaking)ellipse(c,29,25,5,1+Math.abs(Math.sin(t*12))*4,"#783d35");else line(c,[25,25],[31,24],"#874936",1.8);c.restore()
}
function profileFigure(c,p,s,t,speaking){
 let {n,h}=p,r=profileRoots(n,h),dx=h[0]-n[0],dy=h[1]-n[1],len=Math.hypot(dx,dy);
 function leg(root,knee,ank,far){let col=far?"#b78568":skin;line(c,root,knee,col,22);line(c,knee,ank,col,16);ellipse(c,...knee,9,9,col);line(c,root,[mix(root[0],knee[0],.83),mix(root[1],knee[1],.83)],far?"#263547":shorts,29);c.save();c.translate(...ank);rect(c,-10,-9,33,12,5,far?"#17263b":"#263547");rect(c,-10,2,33,3,1,"#17263b");c.restore()}
 function arm(root,el,w,far){let col=far?"#b78568":skin;line(c,root,el,col,15);line(c,el,w,col,13);ellipse(c,...w,8,8,col)}
 c.save();c.translate(640,590);c.scale(1.12,1.12);
 leg(r.rootL,p.lk,p.la,true);arm(r.shL,p.le,p.lw,true);
 c.save();c.translate(...n);c.rotate(Math.atan2(-dx,dy));rect(c,-27,-10,54,len+17,15,shirt);txt(c,"Champuter",0,Math.min(62,len*.45),9,"white","bold");c.restore();
 leg(r.rootR,p.rk,p.ra,false);arm(r.shR,p.re,p.rw,false);
 let a=p.head,center=[n[0]+Math.sin(a)*58,n[1]-Math.cos(a)*58];profileHead(c,center,a,"",t,speaking);c.restore();
}

function figure(c,p,s,t,speaking){if(p.view==="profile"){profileFigure(c,p,s,t,speaking);return;}let baseY=600,k=1.08;c.save();c.translate(640,baseY);c.scale(k,k);let {n,h}=p,dx=h[0]-n[0],dy=h[1]-n[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,per=[uy,-ux],a=(pt,d)=>[pt[0]+per[0]*d,pt[1]+per[1]*d],rootL=a(h,-25),rootR=a(h,25),shL=a(n,-37),shR=a(n,37);
// In front-facing upright poses the two knees must bend independently outward, not share a lateral bend.
for(let [root,knee,ank,side] of [[rootL,p.lk,p.la,-1],[rootR,p.rk,p.ra,1]]){if(h[1]<-100&&Math.abs(n[0]-h[0])<60&&Math.abs(ank[1])<20&&Math.abs(p.la[0]-p.ra[0])<100){let q=ik(root,ank,66,66,side);knee=q.joint;ank=q.end;}line(c,root,knee,skin,22);line(c,knee,ank,skin,16);ellipse(c,...knee,9,9,skin);line(c,root,[mix(root[0],knee[0],.75),mix(root[1],knee[1],.75)],shorts,32);c.save();c.translate(...ank);rect(c,-11,-8,32,14,5,"#263547");rect(c,-11,3,32,3,1,"#17263b");c.restore()}
c.save();c.translate(...n);c.rotate(Math.atan2(-ux,uy));rect(c,-44,-10,88,len+15,18,shirt);txt(c,"Champuter",0,Math.min(65,len*.48),13,"white","bold");c.restore();
for(let [root,el,w] of [[shL,p.le,p.lw],[shR,p.re,p.rw]]){line(c,root,el,skin,15);line(c,el,w,skin,13);ellipse(c,...w,8,8,skin)}
let angle=p.head,center=[n[0]+Math.sin(angle)*65,n[1]-Math.cos(angle)*65];drawHead(c,center,angle,s.effect==="laugh"?"laugh":s.effect==="hum"?"hum":s.start===3420?"rest":"",t,speaking);
c.restore()}
function timer(c,t){let rem=Math.max(0,Math.ceil(3600-t)),x=83,y=72,r=45;c.save();rect(c,24,17,250,105,20,"#ffffffee");ellipse(c,x,y,r,r,"#f7faf7");for(let i=0;i<60;i++){let a=i*Math.PI/30;line(c,[x+Math.sin(a)*(r-(i%5?5:10)),y-Math.cos(a)*(r-(i%5?5:10))],[x+Math.sin(a)*(r-2),y-Math.cos(a)*(r-2)],"#637b68",i%5?1:2)}let a=rem/60*Math.PI/30,b=rem%60*Math.PI/30;line(c,[x,y],[x+Math.sin(a)*28,y-Math.cos(a)*28],"#254f3a",4);line(c,[x,y],[x+Math.sin(b)*38,y-Math.cos(b)*38],"#c25d3e",2);ellipse(c,x,y,4,4,"#254f3a");txt(c,String(Math.floor(rem/60)).padStart(2,"0")+":"+String(rem%60).padStart(2,"0"),194,76,35,"#254f3a","bold");txt(c,"शेष समय",194,99,14);c.restore()}
window.drawYogaChamputer=function(c,s,t,speaking){let g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,"#e6f4ed");g.addColorStop(.58,"#f5e9ce");g.addColorStop(1,"#a9c6a3");c.fillStyle=g;c.fillRect(0,0,1280,720);ellipse(c,1080,170,62,62,"#f3ca81");for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,440+i*35);for(let x=0;x<=1280;x+=20)c.lineTo(x,440+i*35+Math.sin(x/190+i*1.3)*42);c.lineTo(1280,720);c.lineTo(0,720);c.fillStyle=["#c3d8ba","#a9c8a5","#86aa86"][i];c.fill()}ellipse(c,640,602,260,22,"#456e5538");rect(c,350,590,580,25,12,"#4c8179");let [p,label]=select(s,t);if(s.title.includes("दीवार"))rect(c,425,245,16,350,4,"#dbe6da");if(s.title.includes("बैठना")){rect(c,580,520,115,14,5,"#66786a");line(c,[590,530],[590,596],"#66786a",8);line(c,[685,530],[685,596],"#66786a",8)}
figure(c,p,s,t,speaking);timer(c,t);txt(c,s.title,780,68,35,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,230,637,820,58,19,"#fffffff0");txt(c,label,640,675,28,"#254f3a","bold")};
})();