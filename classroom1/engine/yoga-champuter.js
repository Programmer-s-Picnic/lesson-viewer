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
 // Both feet remain beneath the hips, with fully extended legs.
 const raised=kind==="up",lean=raised?-5:0,h=[0,-2*LEG],n=neckAt(h,lean);
 // Raise the near and far arms separately, slightly in front of the ears.
 // Wrist targets lie on an almost straight shoulder-to-wrist ray.
 const hands=raised?[add(n,27,-122),add(n,48,-119)]:[add(n,35,22),add(n,39,22)];
 return {h,lean,feet:[[-5,0],[5,0]],hands,head:raised?-8:0,elbow:[-1,-1]};
}
// Keyframes share a direction and fixed torso/limb dimensions. A lead-leg
// exchange swaps only ankle targets (and not the entire body).
const sunTargets=[
 upright("prayer"),upright("up"),
 {h:[-20,-140],lean:115,feet:[[-24,0],[-14,0]],hands:[[100,-9],[110,-9]],head:112,elbow:[-1,-1]},
 {h:[-38,-72],lean:70,feet:[[-161,0],[43,0]],hands:[[113,-9],[124,-9]],head:20,elbow:[-1,-1]},
 {h:[-65,-73],lean:62,feet:[[-190,0],[-180,0]],hands:[[50,-9],[60,-9]],head:58,elbow:[-1,-1]},
 {h:[-65,-50],lean:100,feet:[[-200,-8],[-190,-8]],hands:[[76,-9],[87,-9]],head:70,elbow:[-1,-1]},
 {h:[-22,-18],lean:55,feet:[[-170.5,-9],[-160.5,-9]],hands:[[76,-9],[88,-9]],head:7,elbow:[-1,-1]},
 {h:[-48,-138],lean:113,feet:[[-88,0],[-78,0]],hands:[[174,-9],[184,-9]],head:94,elbow:[-1,-1]},
 {h:[-38,-72],lean:70,feet:[[43,0],[-161,0]],hands:[[113,-9],[124,-9]],head:20,elbow:[-1,-1]},
 {h:[-20,-140],lean:115,feet:[[-24,0],[-14,0]],hands:[[100,-9],[110,-9]],head:112,elbow:[-1,-1]},
 upright("up"),upright("prayer")
];
function sunFrame(index,previous,k,swap){
 const a=sunTargets[previous],b=sunTargets[index],lerp=(x,y)=>x.map((v,i)=>mix(v,y[i],k));
 const lead=i=>swap&&(i===3||i===8);
 const af=lead(previous)?[a.feet[1],a.feet[0]]:a.feet,bf=lead(index)?[b.feet[1],b.feet[0]]:b.feet;
 const feet=[lerp(af[0],bf[0]),lerp(af[1],bf[1])];
 const p=sideRig(lerp(a.h,b.h),mix(a.lean,b.lean,k),feet,[lerp(a.hands[0],b.hands[0]),lerp(a.hands[1],b.hands[1])],mix(a.head,b.head,k),b.elbow,"sun");
 p.sunIndex=index;
 // Avoid the solver's tiny artificial knee flexion at full extension.
 if([0,1,10,11].includes(index)&&k>=.999){
  const roots=profileRoots(p.n,p.h);
  p.la=feet[0].slice();p.ra=feet[1].slice();
  p.lk=add(roots.rootL,0,LEG);p.rk=add(roots.rootR,0,LEG);
 }

 if(index===6&&k>=.999)return {...cobraFrame(1),sunIndex:6,rigName:"sun"};
 return p;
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


/* Dedicated prone and quadruped poses: fixed-length joints with
   stable floor contacts, rather than rotating a standing/front rig. */
function cobraFrame(k){
 const h=[-22,-18],lean=mix(79,55,k),n=neckAt(h,lean),r=profileRoots(n,h);
 // The pelvis and thighs remain on the mat; both legs extend behind it.
 const feet=[add(r.rootL,-143.5,9),add(r.rootR,-143.5,9)];
 const wrists=[[76,-9],[88,-9]];
 let p=sideRig(h,lean,feet,wrists,mix(28,7,k),[-1,-1],"cobra");
 // Select the near-straight, upper-side bend for prone legs.
 let L=ik(r.rootL,feet[0],LEG,LEG,-1),R=ik(r.rootR,feet[1],LEG,LEG,-1);
 p.lk=L.joint;p.la=L.end;p.rk=R.joint;p.ra=R.end;
 p.floorLegs=true;p.spineCurve=mix(-2,16,k);
 return p;
}
function catFrame(k){
 const h=[-63,-79],lean=mix(69,73,k),n=neckAt(h,lean),r=profileRoots(n,h);
 const wrists=[[64,-9],[76,-9]],L=ik(r.shL,wrists[0],61,61,-1),R=ik(r.shR,wrists[1],61,61,-1);
 const lk=add(r.rootL,0,LEG),rk=add(r.rootR,0,LEG);
 const la=add(lk,-LEG,0),ra=add(rk,-LEG,0);
 return {...pose(n,h,L.joint,L.end,R.joint,R.end,lk,la,rk,ra,mix(50,-8,k)*RAD),view:"profile",facing:1,rigName:"cat",floorLegs:true,spineCurve:mix(-25,16,k)};
}


const WALL_FACE=104, WALL_WRIST=94;
function wallFrame(k){
 const lean=mix(16,28,k),a=lean*RAD,foot=[-95,0],legLength=2*LEG;
 const h=add(foot,legLength*Math.sin(a),-legLength*Math.cos(a)),n=neckAt(h,lean),r=profileRoots(n,h);
 const feet=[add(foot,-5,0),add(foot,5,0)];
 const knees=[add(r.rootL,-LEG*Math.sin(a),LEG*Math.cos(a)),add(r.rootR,-LEG*Math.sin(a),LEG*Math.cos(a))];
 // Slight depth separation shows both palms; their contact coordinates
 // stay fixed for the entire repetition. Elbows flex toward the floor.
 const wrists=[[WALL_WRIST,-248],[WALL_WRIST,-258]];
 const L=ik(r.shL,wrists[0],ARM,ARM,-1),R=ik(r.shR,wrists[1],ARM,ARM,-1);
 return {...pose(n,h,L.joint,L.end,R.joint,R.end,knees[0],feet[0],knees[1],feet[1],lean*.48*RAD),view:"profile",facing:1,rigName:"wall"};
}

// Kapalbhati: brief active abdominal exhalation, passive refill, no retention.
function kapalState(s,t){let r=clamp(t-s.start,0,s.duration),ph=(s.phases||[]).find(p=>r>=p.at&&r<p.at+p.duration),practice=ph?.action==="practice",local=ph?r-ph.at:0,u=local%1,exhale=practice&&u<.25,contract=practice?(u<.25?ease(u/.25):1-ease((u-.25)/.75)):0;return {r,ph,practice,local,exhale,contract,remaining:ph?Math.max(0,Math.ceil(ph.duration-local)):0,count:practice?Math.min(ph.duration,Math.floor(local)+1):0}}
function kapalGuide(c,p,s,t){if(s.exercise!=="kapalbhati")return;let k=kapalState(s,t);rect(c,875,155,370,405,20,"#fffffff2","#b6cbb8");txt(c,"कपालभाति",1060,194,28,"#254f3a","bold");txt(c,k.practice?"चक्र "+k.ph.round+" / 3":k.ph?.action==="prepare"?"तैयारी":"सामान्य श्वास",1060,228,20,"#496957","bold");
 // Side-view diagram: shoulders stay still, the abdominal wall moves inward.
 c.save();c.translate(1020,311);profileHead(c,[0,-29],0,"",t,false);c.beginPath();c.moveTo(-28,9);c.lineTo(-34,114);c.quadraticCurveTo(0,130,32,116);c.quadraticCurveTo(55-20*k.contract,89,29,48);c.lineTo(26,9);c.closePath();c.fillStyle=shirt;c.fill();c.strokeStyle="#416b70";c.lineWidth=2;c.stroke();
 function arrow(a,b,col){line(c,a,b,col,4);let th=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let z of [-.55,.55])line(c,b,[b[0]-10*Math.cos(th+z),b[1]-10*Math.sin(th+z)],col,4)}
 if(k.practice){let col=k.exhale?"#bd653c":"#397e66";arrow(k.exhale?[44,-22]:[96,-22],k.exhale?[96,-22]:[44,-22],col);arrow(k.exhale?[79,88]:[33,88],k.exhale?[33,88]:[79,88],col)}
 c.restore();txt(c,k.practice?(k.exhale?"नाक से श्वास बाहर":"श्वास अपने आप अंदर"):"श्वास सहज रखें",1060,460,19,"#254f3a","bold");txt(c,k.practice?"गिनती "+k.count+" / "+k.ph.duration:"आराम से बैठें",1060,489,20,"#496957");rect(c,910,510,300,10,5,"#dce9db");rect(c,910,510,300*(k.ph?clamp(k.local/k.ph.duration,0,1):0),10,5,"#659a80");txt(c,k.remaining+" सेकंड शेष",1060,546,17,"#496957","bold");}


// Dedicated ground-plane movement rig: each planted foot stays in world
// coordinates until its own swing phase. Body turns through front, profile
// and rear views, not a spinning flat sprite.
const mobilityKinds=new Set(["taiChi","walkForwardBack","turnInPlaceRight","turnInPlaceLeft","sideStep","marchInPlace","crossMarch","taiChiOpenClose","taiChiWeightShift","lateralReachShift","forwardStepReach","taiChiLateralKneeShift","aerobicMarch","aerobicStepTouch","aerobicHeelDig","aerobicBoxing","taiChiHoldBall","taiChiBrushKneePush","calfStretch","walk","chestOpen","elbowFlex"]);
const mbLerp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function mbFoot(x,z,h=0,yaw=0){return {x,z,h,yaw}}
function mbBasis(theta){return {side:[Math.cos(theta),-Math.sin(theta)],forward:[Math.sin(theta),Math.cos(theta)]}}
function mbLocal(x,z,h,theta,dx,dz){let b=mbBasis(theta);return [x+b.side[0]*dx+b.forward[0]*dz,z+b.side[1]*dx+b.forward[1]*dz,h]}
function mbTurnFoot(theta,side){let a=mbLocal(0,0,0,theta,side*31,0);return mbFoot(a[0],a[1],0,theta)}
function mbBlendFoot(a,b,k,lift){let q=ease(clamp(k,0,1));return mbFoot(mix(a.x,b.x,q),mix(a.z,b.z,q),lift*Math.sin(Math.PI*q),mix(a.yaw,b.yaw,q))}
const mbDot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
const mbNorm=a=>Math.hypot(...a);
const mbUnit=a=>{let n=mbNorm(a);return n>1e-6?a.map(x=>x/n):[0,0,-1]};
function mobilityElbowPole(kind,side){
 // Keep the elbows in the correct local anatomical plane: sagittal
 // arm swing for gait, downward soft flexion for open-handed gestures.
 if(["walk","walkForwardBack","marchInPlace","crossMarch","aerobicMarch","sideStep","turnInPlaceRight","turnInPlaceLeft"].includes(kind))return [side*.08,-1,-.12];
 if(kind==="aerobicBoxing")return [side*.10,-.26,-1];
 if(kind==="chestOpen")return [side*.34,-.62,-1];
 return [side*.22,-.20,-1];
}
function mbArmIK(root,target,side,kind){
 const delta=target.map((v,i)=>v-root[i]),axis=mbUnit(delta),d=clamp(mbNorm(delta),36,129.5);
 let hint=mobilityElbowPole(kind,side),pole=hint.map((v,i)=>v-axis[i]*mbDot(hint,axis));
 if(mbNorm(pole)<.075){hint=[side*.32,-1,-.3];pole=hint.map((v,i)=>v-axis[i]*mbDot(hint,axis));}
 if(mbNorm(pole)<.025){hint=[side,0,0];pole=hint.map((v,i)=>v-axis[i]*mbDot(hint,axis));}
 pole=mbUnit(pole);
 const mid=d/2,bend=Math.sqrt(Math.max(0,65*65-mid*mid));
 return {el:root.map((v,i)=>v+axis[i]*mid+pole[i]*bend),wrist:root.map((v,i)=>v+axis[i]*d)};
}
const taiChiKinds=new Set(["taiChi","taiChiOpenClose","taiChiWeightShift","taiChiLateralKneeShift","taiChiHoldBall","taiChiBrushKneePush"]);
const aerobicKinds=new Set(["aerobicMarch","aerobicStepTouch","aerobicHeelDig","aerobicBoxing"]);
function taiHand(fingers,roll,flex=.12,mode="softOpen"){return {fingers,roll,flex,mode}}
function mobilityArms(m){
 const neck=m.height+136,local=(dx,dz,h)=>mbLocal(m.x,m.z,h,m.theta,dx,dz);
 return [-1,1].map((sign,j)=>{
  const root=[sign*36,0,neck],vectors=m.armVectors?.[j],a=vectors?{el:root.map((v,i)=>v+vectors[0][i]),wrist:root.map((v,i)=>v+vectors[0][i]+vectors[1][i])}:mbArmIK(root,m.hands[j],sign,m.kind),sh=local(...root),el=local(...a.el),hand=local(...a.wrist);
  return {sign,sh,el,hand,orient:m.handOrient?.[j]};
 });
}
function mobilityHandLook(l,m){
 const proj=([x,z,h])=>[x*1.15,z*.40-h*1.15],a=proj(l.el),b=proj(l.hand),natural=handAngle(a,b),o=l.orient;
 if(!o)return {angle:natural,mode:"relaxed",thumb:l.sign,flex:.10,appearance:{surface:"back",width:.86}};
 const v=o.fingers,world=mbLocal(0,0,0,m.theta,v[0],v[1]);world[2]=v[2];
 const d=proj(world),desired=mbNorm(d)<.001?natural:Math.atan2(-d[0],d[1]);
 const diff=Math.atan2(Math.sin(desired-natural),Math.cos(desired-natural)),limit=(o.mode==="press"?78:o.mode==="curl"?35:62)*RAD,angle=natural+clamp(diff,-limit,limit);
 const roll=clamp(o.roll,-1,1),visibility=Math.abs(roll);
 return {angle,mode:o.mode,thumb:l.sign,flex:o.flex,appearance:{surface:roll<0?"back":"palm",width:.48+.52*visibility,length:.88+.12*visibility}};
}
function mobilityCoreState(s,t){
 let r=clamp(t-s.start,0,s.duration),kind=s.exercise;
 if(kind==="marchInPlace"||kind==="crossMarch"||kind==="aerobicMarch"){
  const cycle=s.movementPlan?.cycleSeconds||2,u=(r%cycle)/cycle,phase=Math.sin(2*Math.PI*u),
   lift=Math.abs(phase),active=phase>=0?0:1,theta=.56,weight=(active===0?1:-1)*8*lift,cardio=kind==="aerobicMarch";
  let feet=[-1,1].map((side,j)=>{
   const h=j===active?(cardio?23:36)*lift:0,z=j===active?12*lift:0,
   a=mbLocal(0,0,h,theta,side*33,z);return mbFoot(a[0],a[1],a[2],theta);
  });
  // The arm opposite the lifted knee moves forward as the other travels
  // back. Both return to the natural hang at each foot contact.
  let hands=[-1,1].map((side,j)=>{let sw=(j===active?-1:1)*lift;return [side*39,13+(cardio?54:43)*sw,161+(cardio?47:23)*Math.max(0,sw)];});
  return {kind,x:weight*Math.cos(theta),z:-weight*Math.sin(theta),theta,feet,height:137,hands,
   label:cardio?"एरोबिक्स · सहज लय में मार्च":"विपरीत हाथ और पैर · सहज लय",phase:"march",progress:u};
 }
 if(kind==="elbowFlex"){
  const u=r%5,k=wave(u,5),theta=.48,height=136,neck=height+136,armVectors=[-1,1].map(sign=>{
   const a=7*RAD,b=(7+132*k)*RAD;
   return [[sign*6,Math.sin(a)*Math.sqrt(ARM*ARM-36),-Math.cos(a)*Math.sqrt(ARM*ARM-36)],[0,ARM*Math.sin(b),-ARM*Math.cos(b)]];
  });
  const hands=armVectors.map(([u,v],j)=>[(j?1:-1)*36+u[0]+v[0],u[1]+v[1],neck+u[2]+v[2]]);
  return {kind,x:0,z:0,theta,feet:[mbFoot(-35,0),mbFoot(35,0)],height,hands,armVectors,label:k<.1?"कोहनी स्थिर · हाथ नीचे":"कोहनी मोड़ें · ऊपरी बांह स्थिर",phase:"curl",progress:u/5};
 }
 if(kind==="chestOpen"){
  const settle=ease(clamp(r/1.5,0,1))*ease(clamp((s.duration-r)/2,0,1)),k=wave(r,5)*settle*(s.display?.gentleRange ? .68 : 1),
   theta=0,height=136,neck=height+136;
  // Symmetric front view: both upper arms follow the same posterior
  // shoulder arc, forearms open naturally without either elbow vanishing
  // behind the shirt. Local 3D links remain exactly ARM units long.
  function link(sign,lift,az){let a=lift*RAD,b=az*RAD;return [sign*ARM*Math.sin(a)*Math.sin(b),ARM*Math.sin(a)*Math.cos(b),-ARM*Math.cos(a)];}
  const armVectors=[-1,1].map(sign=>[link(sign,mix(18,42,k),mix(50,125,k)),link(sign,mix(55,112,k),mix(22,70,k))]),
   hands=armVectors.map(([u,v],j)=>[(j?1:-1)*36+u[0]+v[0],u[1]+v[1],neck+u[2]+v[2]]),
   handOrient=[-1,1].map(sg=>taiHand([sg*.65,.12,.30+.50*k],.55+.27*k,.10,"softOpen"));
  return {kind,x:0,z:0,theta,feet:[mbFoot(-37,0),mbFoot(37,0)],height,hands,armVectors,handOrient,label:"कोहनियां हल्की पीछे · छाती खोलें",phase:"reach",progress:r%5/5};
 }
 if(kind==="aerobicBoxing"){
  let u=r%4,side=u<2?-1:1,k=wave(u%2,2),j=side<0?0:1,settle=ease(clamp(r/1.5,0,1))*ease(clamp((s.duration-r)/2,0,1));
  let hands=[-1,1].map(sign=>[sign*34,34,221]);
  hands[j]=[side*35,34+76*k,221-4*k];
  hands=hands.map((h,i)=>mbLerp([(i?1:-1)*43,12,160],h,settle));
  let handOrient=[-1,1].map(sign=>taiHand([sign*.15,.65,.2],-.65,.8,"curl"));
  return {kind,x:side*9*k*settle,z:0,theta:.36+side*.12*k,feet:[mbFoot(-37,0),mbFoot(37,0)],height:133-4*k,hands,handOrient,
    label:side<0?"दायां हाथ आगे · वापस":"बायां हाथ आगे · वापस",phase:"boxing",progress:u/4};
 }
 if(kind==="taiChiHoldBall"){
  let u=r%10,a=2*Math.PI*u/10,w=-Math.sin(a),level=Math.cos(a),theta=w*.15;
  let hands=[-1,1].map((sign,j)=>[sign*(24+6*Math.abs(w))+38*w,57+4*j,216+(j===0?1:-1)*35*level]);
  let handOrient=[-1,1].map((sign,j)=>taiHand([sign*.15,.08,(j===0?-1:1)*level*.85],(j===0?1:-1)*.65*level,.18,"softOpen"));
  return {kind,x:w*22,z:0,theta,feet:[mbFoot(-54,0),mbFoot(54,0)],height:127-5*Math.abs(w),hands,handOrient,
   kneeBend:[9+9*Math.max(0,-w),9+9*Math.max(0,w)],label:"कल्पना में गेंद · हाथों का स्तर बदलें",phase:"weight",progress:u/10};
 }
 if(kind==="taiChiBrushKneePush"){
  let u=r%10,side=u<5?-1:1,v=u%5,j=side<0?0:1,k=wave(v,5),feet=[mbFoot(-49,0),mbFoot(49,0)],base=feet[j],target=mbFoot(side*51,43),load=0;
  if(v<1.3)feet[j]=mbBlendFoot(base,target,v/1.3,9);
  else if(v<3.7){feet[j]=target;load=wave(v-1.3,2.4);}
  else feet[j]=mbBlendFoot(target,base,(v-3.7)/1.3,9);
  let hands=[[-36,43,200],[36,43,200]];
  hands[j]=[side*(35+36*k),43-16*k,200-46*k];hands[1-j]=[-side*36,43+57*k,200+27*k];
  let handOrient=[-1,1].map((sg,i)=>taiHand([sg*.10,.13,i===j?-.8*k+.6*(1-k):.85],i===j?.25:.85,.10,i===j?"softOpen":"press"));
  return {kind,x:side*16*load,z:20*load,theta:side*.20*load,feet,height:130-8*load,hands,handOrient,
   kneeBend:[10+(j===0?12*load:0),10+(j===1?12*load:0)],label:side<0?"दायां कदम · विपरीत हथेली आगे":"बायां कदम · विपरीत हथेली आगे",phase:"weight",progress:u/10};
 }
 if(kind==="calfStretch"){
  let side=r<15?-1:1,v=r%15,j=side<0?0:1,theta=.88,feet=[-1,1].map(sg=>{let a=mbLocal(0,0,0,theta,sg*34,0);return mbFoot(a[0],a[1],0,theta)}),
   base=feet[j],back=mbLocal(0,0,0,theta,side*34,-64),target=mbFoot(back[0],back[1],0,theta),k=ease(clamp((v-1.6)/2,0,1))*ease(clamp((13-v)/2,0,1));
  if(v<2)feet[j]=mbBlendFoot(base,target,v/2,9);else if(v<13)feet[j]=target;else feet[j]=mbBlendFoot(target,base,(v-13)/2,9);
  let hands=[-1,1].map(sg=>[sg*42,17+39*k,160+55*k]);return {kind,x:Math.sin(theta)*8*k,z:Math.cos(theta)*8*k,theta,feet,height:133-5*k,hands,kneeBend:[8+(j===0?0:11*k),8+(j===1?0:11*k)],label:side<0?"दाईं पिंडली · एड़ी जमीन पर":"बाईं पिंडली · एड़ी जमीन पर",phase:"stretch",progress:r/30};
 }
 if(kind==="walk"){
  // Six deliberate walking steps in either direction with measured step-turns.
  let u=r%30,reverse=u>=15,local=reverse?u-15:u,dir=reverse?-1:1,theta0=reverse?-Math.PI/2:Math.PI/2,center=-dir*120,feet=[-1,1].map(sg=>{let a=mbLocal(center,0,0,theta0,sg*31,0);return mbFoot(a[0],a[1],0,theta0)}),
  theta=theta0,sw=0,step=0;
  for(let i=0;i<6;i++){let a=i*2,b=a+2,j=i%2,base=feet[j],target=mbFoot(base.x+dir*80,base.z,0,theta0);
   if(local>=b)feet[j]=target;
   else if(local>=a){let q=(local-a)/2;feet[j]=mbBlendFoot(base,target,q,13);feet[j].toeLift=9*ease(clamp((q-.55)/.25,0,1))*(1-ease(clamp((q-.9)/.1,0,1)));sw=(j===0?1:-1)*Math.sin(q*Math.PI);step=i+1;break;}
  }
  if(local>=12){let turnU=clamp((local-12)/3,0,1)*6,i=Math.floor(turnU),f=turnU-i,cx=dir*120;
   theta=theta0+Math.PI*(i+ease(f))/6;
   for(let k=0;k<i;k++){let j=k%2,angle=theta0+Math.PI*(k>=4?1:(k+1)/6),a=mbLocal(cx,0,0,angle,(j===0?-1:1)*31,0);feet[j]=mbFoot(a[0],a[1],0,angle);}
   if(i<6){let j=i%2,angle=theta0+Math.PI*(i>=4?1:(i+1)/6),a=mbLocal(cx,0,0,angle,(j===0?-1:1)*31,0);feet[j]=mbBlendFoot(feet[j],mbFoot(a[0],a[1],0,angle),f,8);}
  }
  let x=(feet[0].x+feet[1].x)/2,z=(feet[0].z+feet[1].z)/2,hands=[[-40,12+42*sw,162+12*Math.max(0,sw)],[40,12-42*sw,162+12*Math.max(0,-sw)]];
  return {kind,x,z,theta,feet,height:137,hands,label:local>=12?"छोटे कदमों से दिशा बदलें":"एड़ी से पंजे तक · सहज लंबा कदम",phase:local>=12?"turn":"walk",step,progress:local/15};
 }
 if(kind==="aerobicStepTouch"){
  // Step out and touch, then return; one foot always maintains contact.
  let u=r%4,side=u<2?-1:1,v=u%2,j=side<0?0:1,feet=[mbFoot(-35,0),mbFoot(35,0)],
      lead=feet[j],trail=feet[1-j],outer=mbFoot(lead.x+side*44,0),touch=mbFoot(outer.x-side*26,0);
  let x=0;
  if(v<.5){feet[j]=mbBlendFoot(lead,outer,v/.5,8);x=side*12*ease(v/.5);}
  else if(v<1){feet[j]=outer;feet[1-j]=mbBlendFoot(trail,touch,(v-.5)/.5,7);x=side*mix(12,44,ease((v-.5)/.5));}
  else if(v<1.5){feet[j]=outer;feet[1-j]=mbBlendFoot(touch,trail,(v-1)/.5,7);x=side*mix(44,12,ease((v-1)/.5));}
  else{feet[j]=mbBlendFoot(outer,lead,(v-1.5)/.5,8);x=side*12*(1-ease((v-1.5)/.5));}
  let k=wave(v,2),hands=[-1,1].map(sign=>[sign*(38+72*k),30+15*(1-k),190+35*k]);
  return {kind,x,z:0,theta:0,feet,height:135-4*k,hands,label:side<0?"दाईं ओर स्टेप टच · हाथ खोलें":"बाईं ओर स्टेप टच · हाथ खोलें",phase:"step",progress:u/4};
 }
 if(kind==="aerobicHeelDig"){
  // Alternate a small heel touch with a gentle short forward arm press.
  let u=r%4,side=u<2?-1:1,v=u%2,j=side<0?0:1,k=wave(v,2),
      theta=.42,feet=[-1,1].map(sign=>{let a=mbLocal(0,0,0,theta,sign*33,0);return mbFoot(a[0],a[1],0,theta)}),
      a=mbLocal(0,0,0,theta,side*33,46),base=feet[j],target=mbFoot(a[0],a[1],0,theta);
  if(v<.75)feet[j]=mbBlendFoot(base,target,v/.75,7);
  else if(v<1.25)feet[j]=target;
  else feet[j]=mbBlendFoot(target,base,(v-1.25)/.75,7);
  feet[j].toeLift=10*k;
  let hands=[-1,1].map(sign=>[sign*40,26+65*k,180+31*k]),handOrient=[-1,1].map(sign=>taiHand([sign*.1,.1,.7],.78,.11,"press"));
  return {kind,x:-side*9*k,z:0,theta,feet,height:136,hands,handOrient,label:side<0?"दाईं एड़ी आगे · हाथ आगे":"बाईं एड़ी आगे · हाथ आगे",phase:"step",progress:u/4};
 }
 if(kind==="taiChiLateralKneeShift"){
  let u=r%12,a=2*Math.PI*u/12,settle=ease(clamp(r/3,0,1))*ease(clamp((s.duration-r)/4,0,1)),
      weight=-Math.sin(a)*settle,depth=Math.abs(weight),theta=weight*.17;
  const hands=[-1,1].map(sign=>mbLerp([sign*43,12,160],[sign*42+57*weight,52+15*depth,211+sign*16*weight],settle));
  const handOrient=[-1,1].map(sign=>taiHand([weight*.45+sign*.13,.10,.72],.60+sign*.17*weight,.13,"softOpen"));
  return {kind,x:weight*39,z:0,theta,feet:[mbFoot(-64,0,0,-.08),mbFoot(64,0,0,.08)],height:132-12*depth,
    kneeBend:[9+16*Math.max(0,-weight),9+16*Math.max(0,weight)],hands,handOrient,
    label:depth<.14?"बीच में · घुटने नरम":weight<0?"दाएं पैर पर भार · घुटना हल्का मोड़ें":"बाएं पैर पर भार · घुटना हल्का मोड़ें",phase:"weight",progress:u/12};
 }
 if(kind==="lateralReachShift"){
  // Always return to the centre; both feet stay planted throughout.
  let u=r%12,side=u<6?-1:1,k=wave(u%6,6),hands=[[-43,12,160],[43,12,160]];
  hands[side<0?0:1]=[side*(43+76*k),12+(s.movementPlan?.diagonalReach?28:8)*k,160+(s.movementPlan?.diagonalReach?118:90)*k];
  return {kind,x:side*23*k,z:0,theta:0,feet:[mbFoot(-53,0),mbFoot(53,0)],height:127,hands,
    label:k<.08?"बीच में लौटें · स्थिर हों":side<0?"दाईं ओर भार · हाथ फैलाएं":"बाईं ओर भार · हाथ फैलाएं",phase:"weight",progress:u/12};
 }
 if(kind==="forwardStepReach"){
  // Alternating step-and-return, with the opposite arm reaching ahead.
  // The stance foot remains stationary; weight transfer follows foot contact.
  let u=r%12,side=u<6?-1:1,v=u%6,j=side<0?0:1,feet=[mbFoot(-35,0),mbFoot(35,0)],base=feet[j],target=mbFoot(side*40,56),f,weight;
  if(v<1.5){f=mbBlendFoot(base,target,v/1.5,12);weight=0;}
  else if(v<3.8){f=target;weight=wave(v-1.5,2.3);}
  else if(v<5.3){f=mbBlendFoot(target,base,(v-3.8)/1.5,12);weight=0;}
  else {f=base;weight=0;}
  feet[j]=f;let k=wave(v,6),hands=[[-43,12,160],[43,12,160]];
  hands[1-j]=[-side*48,12+85*k,160+86*k];
  return {kind,x:side*12*weight,z:24*weight,theta:0,feet,height:132,hands,
    label:v<1.5?"एक कदम आगे":v<3.8?"विपरीत हाथ आगे · स्थिर रहें":v<5.3?"पैर वापस लाएं":"बीच में ठहरें",phase:"step",progress:u/12};
 }
 if(kind==="taiChiOpenClose"){
  let u=r%12,k=wave(u,12),settle=ease(clamp(r/3,0,1))*ease(clamp((s.duration-r)/4,0,1));
  let hands=[-1,1].map(sign=>mbLerp([sign*43,12,160],[sign*(28+72*k),68-22*k,204+22*k],settle));
  let handOrient=[-1,1].map(sign=>taiHand([sign*(.14+.15*k)*settle,.12,settle*1.8-0.8],.34+.42*k,.08+.08*(1-k)));
  return {kind,x:0,z:0,theta:0,feet:[mbFoot(-52,0),mbFoot(52,0)],height:127,hands,handOrient,
    label:settle<.4?"हाथ धीरे उठाएं या नीचे लाएं":u<6?"हथेलियां सहज खोलें":"हथेलियां आमने सामने लाएं",phase:"weight",progress:u/12};
 }
 if(kind==="taiChiWeightShift"){
  let u=r%12,k=wave(u,12),settle=ease(clamp(r/3,0,1))*ease(clamp((s.duration-r)/4,0,1));
  let hands=[-1,1].map(sign=>mbLerp([sign*43,12,163],[sign*(39+5*k),31+75*k,205+25*k],settle));
  let handOrient=[-1,1].map(sign=>taiHand([sign*.09,.14,settle*1.75-.75],.55+.40*k,.12-.06*k,"press"));
  return {kind,x:0,z:mix(-20,22,k)*settle,theta:.38,feet:[mbFoot(-43,40),mbFoot(43,-40)],height:127,hands,handOrient,
    label:settle<.4?"हाथ सहज नीचे · संतुलन":u<6?"भार आगे · हथेलियां आगे":"भार पीछे · हाथ वापस",phase:"weight",progress:u/12};
 }
 if(kind==="sideStep"){
 let u=r%15,feet=[mbFoot(-35,0),mbFoot(35,0)],dir=0,step=0,frac=0;
 for(let plan of [{at:0.5,dir:-1},{at:8,dir:1}]){for(let i=0;i<4;i++){let a=plan.at+i*1.5,b=a+1.5,side=plan.dir<0?i%2:1-i%2,old=feet[side],target=mbFoot(old.x+plan.dir*35,0);if(u>=b)feet[side]=target;else if(u>=a){frac=(u-a)/1.5;feet[side]=mbBlendFoot(old,target,frac,13);dir=plan.dir;step=i+1;break}}if(dir)break}
 return {kind,x:(feet[0].x+feet[1].x)/2,z:0,theta:0,feet,height:137,hands:[[-44-5*Math.sin(frac*Math.PI),12+12*Math.sin(frac*Math.PI),162],[44+5*Math.sin(frac*Math.PI),12-12*Math.sin(frac*Math.PI),162]],phase:dir<0?"right":dir>0?"left":"pause",step,progress:u/15,label:dir<0?"दाईं ओर छोटे कदम":dir>0?"बाईं ओर छोटे कदम":"बीच में ठहरें"};
 }
 if(kind==="taiChi"){
  // Cloud hands: one wrist follows an upper arc and the other a lower arc.
  // They exchange levels smoothly as the weight travels side to side.
  let u=r%12,a=2*Math.PI*u/12,weight=-Math.sin(a),level=Math.cos(a),
      settle=ease(clamp(r/3,0,1))*ease(clamp((s.duration-r)/4,0,1)),theta=weight*.34*settle;
  let hands=[-1,1].map((sign,j)=>{
   let high=j===0?level:-level;
   return mbLerp([sign*43,12,160],[sign*34+47*weight,49+12*high,207+37*high],settle);
  });
  let handOrient=[-1,1].map((sign,j)=>{
   let high=j===0?level:-level;
   return taiHand([weight*.44+sign*.20,.13,settle*(.65+.7*high)-.22],.90*high,.12+.1*(1-high)/2);
  });
  return {kind,x:weight*30*settle,z:0,theta,feet:[mbFoot(-57,0),mbFoot(57,0)],height:128-9*Math.abs(weight)*settle,kneeBend:[11+13*Math.max(0,-weight)*settle,11+13*Math.max(0,weight)*settle],
   hands,handOrient,label:settle<.4?"धीरे हाथ उठाएं या नीचे लाएं":weight<0?"दाईं ओर प्रवाह · एक हाथ ऊपर, दूसरा नीचे":"बाईं ओर प्रवाह · हाथों का स्तर बदलें",
   phase:"weight",progress:u/12};
 }
 if(kind==="walkForwardBack"){
  // Four measured steps forward, pause, four backward, pause. Face remains
  // unchanged when stepping backward. Stance feet do not slide.
  let cycle=s.movementPlan?.cycleSeconds||20,u=r%cycle,stepTime=s.movementPlan?.stepSeconds||2,stepLen=40,steps=8,theta=Math.PI/2,feet=[mbFoot(-80,29,0,theta),mbFoot(-80,-29,0,theta)],phase="prepare",dir=0,step=0,frac=0;
  // Local lateral coordinate is screen depth; theta=PI/2 faces right.
  let plans=[{at:cycle===15?1:2,dir:1,count:4},{at:cycle===15?8:11,dir:-1,count:4}];
  for(let plan of plans){
   for(let i=0;i<plan.count;i++){
    let a=plan.at+i*stepTime,b=a+stepTime,side=i%2,old=feet[side],target=mbFoot(old.x+plan.dir*stepLen*2,old.z,0,theta);
    if(u>=b)feet[side]=target;
    else if(u>=a){let q=(u-a)/stepTime;feet[side]=mbBlendFoot(old,target,q,15);phase=plan.dir>0?"forward":"backward";dir=plan.dir;step=i+1;frac=q;break}
   }
   if(dir)break;
  }
  if(!dir)phase=u<plans[0].at?"prepare":u<plans[1].at?"pause":"finish";
  let x=(feet[0].x+feet[1].x)/2,z=(feet[0].z+feet[1].z)/2,sw=dir*Math.sin(frac*Math.PI)*(step%2?1:-1);
  return {kind,x,z,theta,feet,height:137,hands:[[-40,12+38*sw,163+8*sw],[40,12-38*sw,163-8*sw]],phase,step,progress:u/cycle,
   label:phase==="forward"?"चार छोटे कदम आगे":phase==="backward"?"चार छोटे कदम पीछे":phase==="prepare"?"पैर तैयार · नजर सामने":"ठहरें · दोनों पैर स्थिर"};
 }
 // Anatomical right = negative yaw from front; left = positive. One full
 // turn in twelve alternating little steps, with a three-second pause.
 let sign=kind==="turnInPlaceRight"?-1:1,cycle=s.movementPlan?.cycleSeconds||15,u=r%cycle,n=12,duration=cycle-3;
 let q=clamp((u-1.5)/duration,0,1)*n,i=Math.min(n,Math.floor(q)),f=q-i,theta=sign*2*Math.PI*(i+ease(f))/n;
 let feet=[mbTurnFoot(0,-1),mbTurnFoot(0,1)];
 for(let j=0;j<i;j++){let foot=j%2;feet[foot]=mbTurnFoot(sign*2*Math.PI*(j>=n-2?1:(j+1)/n),foot===0?-1:1)}
 if(i<n){let foot=i%2,target=mbTurnFoot(sign*2*Math.PI*(i>=n-2?1:(i+1)/n),foot===0?-1:1);feet[foot]=mbBlendFoot(feet[foot],target,f,11)}
 // Bring both feet back to front by the end, with the last moving foot
 // aligned and the other foot already one short step from the front.
 // During the final step the leading support foot stays planted.
 return {kind,x:0,z:0,theta,feet,height:136,hands:[[-45,16,164],[45,16,164]],phase:u<1.5?"prepare":u>=cycle-1.5?"pause":"turn",step:Math.min(n,i+1),progress:q/n,sign,
 label:u<1.5||u>=cycle-1.5?"ठहरें · दोनों पैर स्थिर":sign<0?"छोटे कदमों से दाईं ओर पूरा घूमें":"छोटे कदमों से बाईं ओर पूरा घूमें"};
}
function mobilityState(s,t){
 let m=mobilityCoreState(s,t),r=clamp(t-s.start,0,s.duration),kind=m.kind;
 if(taiChiKinds.has(kind)&&s.movementPlan?.flowSequence){
  let start=clamp(r/2.4,0,1),end=clamp((s.duration-r)/2.4,0,1),u=Math.min(start,end),w=ease(u);
  m.hands=m.hands.map((h,j)=>mbLerp([(j?1:-1)*37,44,198],h,w));
  m.x*=w;m.z*=w;m.theta*=w;m.height=mix(132,m.height,w);
  m.kneeBend=(m.kneeBend||[12,12]).map(k=>mix(8,k,w));
  if(u<1){let entering=start<=end;
   m.feet=m.feet.map((f,j)=>{let neutral=mbFoot((j?1:-1)*52,0),a=entering?j:1-j,k=clamp(u*2-a,0,1);
    return mbBlendFoot(neutral,f,k,5);});
  }
 }
 if(s.display?.gentleRange&&(taiChiKinds.has(kind)||aerobicKinds.has(kind)||kind==="lateralReachShift"||kind==="forwardStepReach"||kind==="chestOpen")){
  m.hands=m.hands.map((h,j)=>mbLerp([(j?1:-1)*43,15,166],h,.65));m.x*=.65;m.z*=.65;m.theta*=.8;m.height=mix(136,m.height,.68);if(m.kneeBend)m.kneeBend=m.kneeBend.map(k=>mix(7,k,.65));
  if(aerobicKinds.has(kind)||kind==="forwardStepReach"||kind==="taiChiBrushKneePush")m.feet=m.feet.map(f=>({...f,h:f.h*.68}));
 }
 return m;
}
function mobilityArrow(c,a,b,col="#397e66",w=4){line(c,a,b,col,w);let th=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let d of [-.55,.55])line(c,b,[b[0]-12*Math.cos(th+d),b[1]-12*Math.sin(th+d)],col,w)}
function mobilityFigure(c,m,t,speaking){
 const proj=([x,z,h])=>[640+1.15*x,587+.40*z-1.15*h],local=(dx,dz,h)=>mbLocal(m.x,m.z,h,m.theta,dx,dz);
 let facing=Math.cos(m.theta),side=Math.sin(m.theta),hip=m.height,neck=hip+136,head=neck+55,limbs=[],arms=mobilityArms(m),tai=taiChiKinds.has(m.kind);
 for(let j=0;j<2;j++){
  let sign=j===0?-1:1,foot=m.feet[j],root=local(sign*24,0,hip),ank=[foot.x,foot.z,foot.h],knee=mbLerp(root,ank,.50),bend=m.kneeBend?.[j]??(tai?12:8);
  knee[0]+=Math.sin(m.theta)*bend;knee[1]+=Math.cos(m.theta)*bend;knee[2]+=4;
  let a=arms[j];limbs.push({...a,foot,root,ank,knee,depth:root[1]+a.sh[1]});
 }
 limbs.sort((a,b)=>a.depth-b.depth);
 for(let l of limbs){let f=l.foot,p=proj([f.x,f.z,0]);ellipse(c,p[0],p[1]+2,18,5,"#345a4e33")}
 function leg(l,far){let a=proj(l.root),b=proj(l.knee),d=proj(l.ank),col=far?"#b78568":skin;line(c,a,b,col,24);line(c,b,d,col,17);line(c,a,proj(mbLerp(l.root,l.knee,.78)),far?"#263547":shorts,30);ellipse(c,b[0],b[1],9,9,col);let toe=proj(mbLocal(l.foot.x,l.foot.z,l.foot.h+3+(l.foot.toeLift||0),l.foot.yaw,0,25));line(c,d,toe,"#263547",13);}
 function arm(l,far,part="all"){
  let a=proj(l.sh),b=proj(l.el),d=proj(l.hand),col=far?"#b78568":skin,g=far?col:skinGradient(c,b[0],b[1],24,42);
  if(part!=="lower"){taperedLimb(c,a,b,10,7.8,g);}
  if(part!=="upper"){taperedLimb(c,b,d,7.8,5.2,g);ellipse(c,b[0],b[1],7.25,7.25,g);let h=mobilityHandLook(l,m);drawHand(c,d,h.angle,h.mode,h.thumb,col,h.flex,1.05,h.appearance);}
 }
 leg(limbs[0],true);leg(limbs[1],false);arm(limbs[0],true,tai?"upper":"all");
 let a=proj(local(0,0,neck)),b=proj(local(0,0,hip)),wide=58+35*Math.abs(facing);rect(c,a[0]-wide/2,a[1]-9,wide,b[1]-a[1]+19,17,shirt);
 if(facing>.35)txt(c,"Champuter",a[0],a[1]+60,11,"white","bold");
 let hp=proj(local(0,0,head));c.save();c.translate(...hp);c.scale(.94,.94);
 if(facing<-.62){ellipse(c,0,0,43,53,face);ellipse(c,-41,3,7,10,skin);ellipse(c,41,3,7,10,skin);c.beginPath();c.moveTo(-43,6);c.bezierCurveTo(-51,-65,49,-65,43,6);c.quadraticCurveTo(32,43,0,42);c.quadraticCurveTo(-32,43,-43,6);c.fillStyle=hair;c.fill();}
 else if(Math.abs(side)>.78){c.scale(side>0?1:-1,1);profileHead(c,[0,0],0,"",t,speaking)}
 else drawHead(c,[0,0],0,"",t,speaking,side*.65,0);
 c.restore();if(tai)arm(limbs[0],true,"lower");arm(limbs[1],false);
}
function taiChiHandGuide(c,m,s){
 rect(c,875,163,370,385,20,"#fffffff2","#b6cbb8");
 txt(c,"हाथों की सहज गति",1060,198,23,"#254f3a","bold");
 let arms=mobilityArms(m);
 for(let j=0;j<2;j++){
  const x=972+j*176,y=322,h=mobilityHandLook(arms[j],m);
  rect(c,x-76,221,152,173,11,"#edf5ec","#d6e4d6");
  txt(c,j===0?"दायां हाथ":"बायां हाथ",x,243,16,"#496957","bold");
  // Anchor the enlarged wrist with a short forearm segment, and use the
  // exact pose, finger bend and palm rotation from the character.
  const sc=2.05,w=[x+Math.sin(h.angle)*21,y-Math.cos(h.angle)*21],a=[w[0]+Math.sin(h.angle)*26,w[1]-Math.cos(h.angle)*26];
  taperedLimb(c,a,w,10,8,skinGradient(c,x,y,25,55));
  drawHand(c,w,h.angle,h.mode,h.thumb,skin,h.flex,sc,h.appearance);
 }
 let tag=m.kind==="taiChiOpenClose"?"खोलें · फिर पास लाएं":m.kind==="taiChi"?"एक हाथ ऊपर · दूसरा नीचे":m.kind==="taiChiLateralKneeShift"?"भार दाएं · बीच · बाएं":m.kind==="taiChiHoldBall"?"गेंद थामें · हाथों का स्तर बदलें":m.kind==="taiChiBrushKneePush"?"एक हाथ नीचे · दूसरी हथेली आगे":"आगे हथेलियां · वापस हाथ";
 txt(c,tag,1060,425,19,"#254f3a","bold");
 let cx=1060,cy=480;
 if(m.kind==="taiChiLateralKneeShift"||m.kind==="taiChi"){
  // Two small side-view knee diagrams show the loaded leg flexing,
  // so the learner can read the knee movement even in a front view.
  for(let j=0;j<2;j++){
   let x=cx+(j===0?-125:125),flex=clamp(((m.kneeBend?.[j]??9)-9)/16,0,1),active=flex>.35;
   let hip=[x-5-7*flex,cy-34+7*flex],ank=[x,cy+20],knee=[x+4+17*flex,cy-6+2*flex],col=active?"#b77547":"#638d7a";
   line(c,hip,knee,col,6);line(c,knee,ank,col,5);ellipse(c,knee[0],knee[1],4,4,col);line(c,ank,[x+18,ank[1]],"#496957",5);
   txt(c,j===0?"दायां":"बायां",x,cy+34,12,"#496957","bold");
  }
  ellipse(c,cx,cy,64,25,"#e5efe5");
  for(let f of m.feet)ellipse(c,cx+f.x*.68,cy,6,10,"#638d7a");
  ellipse(c,cx+m.x*.68,cy+m.z*.44,6,6,"#b77547");
  txt(c,"भार",cx,cy+33,12,"#496957","bold");
  txt(c,"घुटने नरम · तलवे जमीन पर",cx,539,16,"#496957","bold");return;
 }
 ellipse(c,cx,cy,111,39,"#e5efe5");
 for(let f of m.feet){c.save();c.translate(cx+f.x*.85,cy+f.z*.44);c.rotate(-f.yaw);ellipse(c,0,0,9,15,"#638d7a");c.restore()}
 ellipse(c,cx+m.x*.85,cy+m.z*.44,8,8,"#b77547");
 txt(c,m.kind==="taiChiLateralKneeShift"||m.kind==="taiChi"?"घुटने नरम · तलवे जमीन पर":"कोहनियां मुलायम · कलाई सहज",cx,531,16,"#496957","bold");
}
function mobilityGuide(c,m,s,t){
 if(taiChiKinds.has(m.kind)){taiChiHandGuide(c,m,s);return;}
 if(m.kind==="chestOpen"){
  exercisePanel(c,875,163,370,385);txt(c,"कोहनी और कंधे की गति",1060,202,22,"#254f3a","bold");
  txt(c,"बगल से दृश्य",1060,231,17,"#496957");
  const [u,v]=m.armVectors[1],root=[1060,281],el=[root[0]+u[1]*1.20,root[1]-u[2]*1.20],w=[el[0]+v[1]*1.20,el[1]-v[2]*1.20];
  rect(c,1041,271,36,154,13,"#d7e7dc","#92ad9c");taperedLimb(c,root,el,13,9,skinGradient(c,1060,330,30,50));taperedLimb(c,el,w,9,6,skinGradient(c,1071,350,30,50));ellipse(c,...el,8,8,skin);
  drawHand(c,w,handAngle(el,w),"softOpen",1,skin,.12,1.2);ellipse(c,el[0],el[1],4,4,"#397e66");
  mobilityArrow(c,[1040,444],[976,444],"#397e66",3);txt(c,"पीछे",977,466,16,"#496957");txt(c,"कोहनियां धीरे पीछे",1060,503,19,"#254f3a","bold");txt(c,"कंधे नीचे · श्वास सहज",1060,530,16,"#496957");return;
 }
 if(m.kind==="elbowFlex"){
  exercisePanel(c,875,163,370,385);txt(c,"कोहनी का सही मोड़",1060,202,24,"#254f3a","bold");
  const root=[1036,241],el=[1038,333],k=wave(m.progress*5,5),b=(7+132*k)*RAD,end=[el[0]+82*Math.sin(b),el[1]+82*Math.cos(b)];
  taperedLimb(c,root,el,15,11,skinGradient(c,1036,315,35,55));taperedLimb(c,el,end,11,7,skinGradient(c,1060,350,35,55));ellipse(c,...el,10,10,skin);drawHand(c,end,handAngle(el,end),"softOpen",1,skin,.15,1.45);
  ellipse(c,el[0],el[1],4.5,4.5,"#397e66");txt(c,"ऊपरी बांह स्थिर रखें",1060,493,20,"#254f3a","bold");txt(c,"मुलायम गति · सुंदर लय",1060,526,17,"#496957");return;
 }
 if(m.kind==="calfStretch"){
  exercisePanel(c,875,163,370,385);txt(c,"पिंडली का हल्का खिंचाव",1060,205,22,"#254f3a","bold");
  let a=[1060,267],b=[1087,344],foot=[1087,413],rearK=[1015,344],heel=[963,413];
  line(c,a,b,"#638d7a",13);line(c,b,foot,"#638d7a",12);line(c,a,rearK,"#638d7a",13);line(c,rearK,heel,"#b77547",13);line(c,heel,[1001,413],"#39584a",8);line(c,foot,[1122,413],"#39584a",8);
  line(c,[919,421],[1195,421],"#a4b4a4",3);ellipse(c,heel[0],421,14,4,"#b77547");detailArrow(c,[953,466],[963,429],"#397e66");txt(c,"एड़ी जमीन पर",1060,472,20,"#254f3a","bold");txt(c,"एड़ी जमीन पर · छाती खुली",1060,515,16,"#496957");return;
 }
 rect(c,875,163,370,385,20,"#fffffff2","#b6cbb8");let turn=m.kind.startsWith("turn"),walk=m.kind==="walkForwardBack"||m.kind==="walk",march=m.kind==="marchInPlace"||m.kind==="crossMarch"||m.kind==="aerobicMarch",aerobic=aerobicKinds.has(m.kind);
 txt(c,m.kind==="chestOpen"?"छाती · कोहनी की गति":m.kind==="calfStretch"?"पिंडली का हल्का खिंचाव":aerobic?"एरोबिक्स · सहज लय":turn?"दिशा और कदम":walk?"आगे और पीछे":m.kind==="forwardStepReach"?"कदम और हाथ":m.kind==="lateralReachShift"?"भार और पहुंच":march?"हाथ और पैर का तालमेल":m.kind==="sideStep"?"दाएं और बाएं कदम":"ताई ची · सहज प्रवाह",1060,206,23,"#254f3a","bold");
 // Overhead floor map. Facing arrow and the two actual foot locations
 // make direction and stationary-body turns readable.
 let cx=1060,cy=350,scale=walk?.62:1.1;ellipse(c,cx,cy,126,103,"#e7f1e7");
 if(walk){line(c,[cx-100,cy],[cx+100,cy],"#a8c2ad",2);mobilityArrow(c,[cx-86,cy-65],[cx+86,cy-65]);mobilityArrow(c,[cx+86,cy+65],[cx-86,cy+65],"#ba7950");txt(c,"आगे",cx,cy-76,16);txt(c,"पीछे",cx,cy+85,16)}
 else if(turn){c.beginPath();c.arc(cx,cy,78,0,Math.PI*2);c.strokeStyle="#a8c2ad";c.lineWidth=3;c.stroke();let a=m.theta,xx=cx+78*Math.sin(a),yy=cy+78*Math.cos(a);ellipse(c,xx,yy,6,6,"#ba7950")}
 for(let j=0;j<2;j++){let f=m.feet[j];c.save();c.translate(cx+f.x*scale,cy+f.z*scale);c.rotate(-f.yaw);ellipse(c,0,0,10,17,j===0?"#5a8d80":"#ba7950");c.restore()}
 let b=mbBasis(m.theta),a=[cx+m.x*scale,cy+m.z*scale];ellipse(c,a[0],a[1],9,9,"#254f3a");mobilityArrow(c,a,[a[0]+b.forward[0]*42,a[1]+b.forward[1]*42],"#254f3a",3);
 txt(c,aerobic?(m.kind==="aerobicMarch"?"विपरीत हाथ और पैर":m.kind==="aerobicStepTouch"?"कदम · पास · वापस":m.kind==="aerobicBoxing"?"एक हाथ आगे · वापस":"एड़ी आगे · हाथ आगे"):m.kind==="chestOpen"?"कोहनियां पीछे · सहज श्वास":m.kind==="calfStretch"?"पीछे की एड़ी जमीन पर":m.kind==="walk"?"एड़ी से पंजे तक":turn?(m.sign<0?"दाईं ओर":"बाईं ओर"):walk?(m.phase==="forward"?"आगे चलें":m.phase==="backward"?"पीछे चलें":"ठहरें"):m.kind==="forwardStepReach"?"कदम · लौटें":m.kind==="lateralReachShift"?"दाएं · बाएं":march?"विपरीत हाथ और पैर":m.kind==="sideStep"?"बगल की ओर कदम":"धीरे वजन बदलें",1060,487,22,"#254f3a","bold");
 if(s.display?.repetitionCounter!==false)txt(c,turn&&m.phase==="turn"?"कदम "+m.step+" / 12":walk&&m.step?"कदम "+m.step+" / "+(m.kind==="walk"?6:4):aerobic?"एक पैर जमीन पर · कदमों की ताल":"संतुलन बनाए रखें",1060,520,17,"#496957");
}


function fitnessSquat(r){
 let k=wave(r,5),h=[-48*k,-142+64*k],lean=30*k,n=neckAt(h,lean);
 return sideRig(h,lean,[[-5,0],[5,0]],[add(n,36+82*k,111-85*k),add(n,44+82*k,108-85*k)],lean*.28,[-1,-1],"freeSquat");
}
function fitnessLegCircle(r,period=15){
 let phase=Math.floor(r/period)%4,local=r%period,side=phase<2?-1:1,dir=phase%2===0?1:-1;
 let k=ease(clamp(local/2,0,1))*ease(clamp((period-local)/2,0,1)),a=dir*local*Math.PI/3;
 let q=blend(stand,stand,0),shift=-side*22*k;
 q.h=[shift,-128];q.n=[shift,-280];q.le=[shift-83,-225];q.lw=[shift-136,-205];q.re=[shift+83,-225];q.rw=[shift+136,-205];
 for(let j of [-1,1]){let root=[shift+j*25,-128],target=j===side?[j*35+32*k*Math.sin(a),-k*(43+20*Math.cos(a))]:[j*35,0],L=ik(root,target,66,66,j);q[j<0?"lk":"rk"]=L.joint;q[j<0?"la":"ra"]=L.end;}
 q.freeLegs=true;return [q,(side<0?"दायां":"बायां")+" पैर · "+(dir>0?"एक दिशा":"विपरीत दिशा")+" · छोटे गोले"];
}
function fitnessPushup(r){
 let k=wave(r,5),foot=[-158,-4],a=mix(22,5,k)*RAD;
 let h=[foot[0]+144*Math.cos(a),foot[1]-144*Math.sin(a)],lean=90-a/RAD,n=neckAt(h,lean);
 let roots=profileRoots(n,h),wrists=[[100,-8],[110,-8]];
 // Body line and feet remain consistent; hands are planted throughout.
 let A=ik(roots.shL,wrists[0],ARM,ARM,-1),B=ik(roots.shR,wrists[1],ARM,ARM,-1);
 let L=ik(roots.rootL,[-163,-4],LEG,LEG,-1),R=ik(roots.rootR,[-153,-4],LEG,LEG,-1);
 return {...pose(n,h,A.joint,A.end,B.joint,B.end,L.joint,L.end,R.joint,R.end,lean*RAD*.72),view:"profile",facing:1,rigName:"floorPushup",floorLegs:true};
}


function katiState(r,duration=60){
 let u=clamp(r,0,duration),swing=Math.sin(2*Math.PI*u/10)*ease(clamp(u/2,0,1))*ease(clamp((duration-u)/2,0,1)),theta=.70*swing,k=swing*swing;
 let R=([x,z,h])=>[x*Math.cos(theta)+z*Math.sin(theta),-x*Math.sin(theta)+z*Math.cos(theta),h];
 let limbs=[];
 for(let side of [-1,1]){
  let front=(1+side*swing)/2,sh=[side*39,0,271];
  // Angular interpolation of each segment keeps its length fixed and
  // avoids the singularity of blending opposing direction vectors.
  let v=(az,el)=>[side*65*Math.cos(az)*Math.cos(el),65*Math.sin(az)*Math.cos(el),65*Math.sin(el)];
  let upper=v(mix(.2,mix(-.7,.75,front),k),mix(-.62,-.38,k));
  let lower=v(mix(.25,mix(-2.4,2.45,front),k),mix(-.36,mix(-.12,.28,front),k));
  let el=sh.map((x,i)=>x+upper[i]),hand=el.map((x,i)=>x+lower[i]);
  limbs.push({side,sh:R(sh),el:R(el),hand:R(hand)});
 }
 return {theta,swing,limbs,feet:[[-38,0,0],[38,0,0]]};
}
function katiStage(c,s,t,speaking){
 let m=katiState(t-s.start,s.duration),P=([x,z,h])=>[555+x*1.15,590+z*.30-h*1.15],theta=m.theta,co=Math.cos(theta),si=Math.sin(theta),root=P([0,0,135]);
 rect(c,315,590,480,23,10,"#51857a");
 for(let side of [-1,1]){let a=P([side*25,0,135]),b=P([side*35,0,69]),d=P([side*38,0,4]),g=skinGradient(c,b[0],b[1],20,45);taperedLimb(c,a,b,17,11,shorts,"#263547");taperedLimb(c,b,d,11,7,g);rect(c,d[0]-14,d[1]-7,29,12,5,"#263547");}
 let arms=m.limbs.slice().sort((a,b)=>a.sh[1]-b.sh[1]);
 function arm(l,far){let a=P(l.sh),b=P(l.el),d=P(l.hand),g=far?"#b78568":skinGradient(c,b[0],b[1],25,38);taperedLimb(c,a,b,11,8,g);taperedLimb(c,b,d,8,5.4,g);drawHand(c,d,handAngle(b,d),"relaxed",l.side,far?"#b78568":skin,.15,.88);}
 arm(arms[0],true);
 let l=P([-39*co,39*si,271]),rr=P([39*co,-39*si,271]),g=c.createLinearGradient(l[0],0,rr[0],0);g.addColorStop(0,"#075e87");g.addColorStop(.5,"#2597bb");g.addColorStop(1,"#08668e");
 c.beginPath();c.moveTo(l[0]-7,l[1]-4);c.quadraticCurveTo(l[0]-15,l[1]+12,root[0]-33,root[1]-22);c.lineTo(root[0]-32,root[1]+6);c.quadraticCurveTo(root[0],root[1]+15,root[0]+32,root[1]+6);c.lineTo(root[0]+33,root[1]-22);c.quadraticCurveTo(rr[0]+15,rr[1]+12,rr[0]+7,rr[1]-4);c.quadraticCurveTo(555,590-281*1.15,l[0]-7,l[1]-4);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle="#075e87";c.lineWidth=1;c.stroke();
 txt(c,"Champuter",555+si*13,590-225*1.15,12,"white","bold");drawHead(c,P([0,0,329]),0,"",t,speaking,si*.92,0);arm(arms[1],false);
 exercisePanel(c,860,185,365,322);txt(c,"ऊपर से दिशा",1042,224,24,"#254f3a","bold");ellipse(c,1042,352,95,90,"#e8f1e7");line(c,[960,352],[1124,352],"#9cb3a2",2);
 for(let x of [1006,1078])rect(c,x-9,390,18,31,6,"#334155");
 line(c,[1010,352],[1074,352],"#ba7950",7);let dx=74*co,dy=-74*si;line(c,[1042-dx,352-dy],[1042+dx,352+dy],"#0879a8",10);ellipse(c,1042,352,9,9,"#254f3a");detailArrow(c,[1042,352],[1042+44*si,352+44*co]);txt(c,"कूल्हे और पैर स्थिर",1042,465,20,"#496957","bold");txt(c,"कंधे और धड़ घुमाएं",1042,490,17,"#496957");
 timer(c,t);txt(c,s.title,780,68,35,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,170,637,940,58,19,"#fffffff0");txt(c,"धीरे दाएं · बीच में · धीरे बाएं",640,675,27,"#254f3a","bold");
}
function chairSitState(r,forwardReach=false){
 let u=((r%6)+6)%6,keys=[{t:0,h:[-64,-72],lean:5,reach:0},{t:.65,h:[-64,-72],lean:28,reach:.55},{t:2.15,h:[10,-143.9],lean:0,reach:.25},{t:3,h:[10,-143.9],lean:0,reach:.25},{t:4.65,h:[-64,-72],lean:28,reach:.55},{t:5.35,h:[-64,-72],lean:5,reach:0},{t:6,h:[-64,-72],lean:5,reach:0}];
 let i=0;while(i<keys.length-2&&u>=keys[i+1].t)i++;
 let a=keys[i],b=keys[i+1],q=ease(clamp((u-a.t)/(b.t-a.t),0,1)),h=a.h.map((x,j)=>mix(x,b.h[j],q)),lean=mix(a.lean,b.lean,q),reach=mix(a.reach,b.reach,q)*(forwardReach?1.35:1),n=neckAt(h,lean);
 let p=sideRig(h,lean,[[5,0],[15,0]],[add(n,32+64*reach,110-38*reach),add(n,42+64*reach,105-38*reach)],lean*.20,[-1,-1],"chairSit");
 return {p,phase:u<.65?"आगे झुकें":u<2.15?"खड़े हों":u<3?"शरीर सीधा":u<4.65?"धीरे बैठें":"कुर्सी पर बैठें"};
}
function frontChairDraw(c){
 c.save();c.translate(640,600);c.scale(1.08,1.08);
 rect(c,-78,-203,156,132,13,"#8aab9e","#57796e");rect(c,-68,-190,136,96,9,"#a2bcb0");
 rect(c,-91,-72,182,15,7,"#628b7e","#45695b");
 for(let x of [-76,76]){line(c,[x,-57],[x,0],"#526e64",8);}
 c.restore();
}
function chairSitDraw(c){
 c.save();c.translate(640,590);c.scale(1.12,1.12);
 rect(c,-120,-57,119,9,4,"#688b7b","#496957");line(c,[-110,-48],[-110,0],"#526b62",9);line(c,[-9,-48],[-9,0],"#526b62",9);rect(c,-122,-168,12,116,4,"#526b62");rect(c,-128,-171,17,72,5,"#91aaa0");c.restore();
}

// Anatomical upper-limb helpers for front/oblique scenes.
function frontShoulders(p){const dx=p.h[0]-p.n[0],dy=p.h[1]-p.n[1],d=Math.hypot(dx,dy)||1;return [-1,1].map(sign=>[p.n[0]+sign*37*dy/d,p.n[1]-sign*37*dx/d]);}
function armSegment3D(sign,lift,azimuth){
 const a=lift*RAD,b=azimuth*RAD;
 return [sign*ARM*Math.sin(a)*Math.sin(b),ARM*Math.sin(a)*Math.cos(b),-ARM*Math.cos(a)];
}
function projectFrontArm(p,sign,upper,lower,oblique=.16){
 const j=sign<0?0:1,root=frontShoulders(p)[j],v=upper.map((a,i)=>a+lower[i]),P=(a)=>[root[0]+a[0]+oblique*a[1],root[1]-.98*a[2]+.22*a[1]];
 p[sign<0?"le":"re"]=P(upper);p[sign<0?"lw":"rw"]=P(v);p.armProjected=true;
 p.armSegments3D=p.armSegments3D||[];p.armSegments3D[j]=[upper,lower];
}
function seatedReachPose(r,range=1){
 let q=blend(chair,chair,0),k=wave(r,8)*range;q.chair=true;
 for(let sign of [-1,1]){
  // Hands move from in front of the chest out to the sides. Elbows
  // remain lower than the shoulders, with a slight bend at full reach.
  const az=mix(14,90,k),upper=armSegment3D(sign,mix(25,81,k),az),lower=armSegment3D(sign,mix(82,87,k),mix(-6,90,k));
  projectFrontArm(q,sign,upper,lower,.10);
 }
 return q;
}
function retractionPose(r,range=1){
 let q=blend(stand,stand,0),k=wave(r,5)*range;
 for(let sign of [-1,1]){
  const upper=armSegment3D(sign,mix(12,24,k),mix(55,135,k)),
   lower=armSegment3D(sign,mix(77,102,k),mix(20,45,k));
  projectFrontArm(q,sign,upper,lower,.20);
 }
 return q;
}
function forearmRotationPose(){
 let q=blend(stand,stand,0);
 for(let sign of [-1,1]){
  // The elbow is stationary beside the ribs. Only forearm pronation/supination
  // and the hand surface rotate (handled by handSpec), not the entire arm.
  projectFrontArm(q,sign,armSegment3D(sign,8,85),armSegment3D(sign,91,28),0);
 }
 return q;
}
function frontRaiseArms(p,lift,slightFlex=7){
 const roots=frontShoulders(p),dx=p.h[0]-p.n[0],dy=p.h[1]-p.n[1],d=Math.hypot(dx,dy)||1,down=[dx/d,dy/d],right=[dy/d,-dx/d];
 for(let j=0;j<2;j++){
  let sign=j===0?-1:1,root=roots[j],a=lift*RAD,b=(lift+slightFlex)*RAD,
   V=theta=>[ARM*(right[0]*sign*Math.sin(theta)+down[0]*Math.cos(theta)),ARM*(right[1]*sign*Math.sin(theta)+down[1]*Math.cos(theta))],
   u=V(a),v=V(b),el=add(root,u[0],u[1]);
  p[sign<0?"le":"re"]=el;p[sign<0?"lw":"rw"]=add(el,v[0],v[1]);
 }
 p.armSolved=true;return p;
}
function contactArmPose(q,sign,goal,k){
 // Forward-kinematic interpolation in each arm's own outward plane.
 // A wrist-only IK path could choose an elbow inside the body during release.
 // Solve the *contact* pose once; then rotate the two fixed-length links
 // through a natural outside arc from relaxed arms to that pose and back.
 const j=sign<0?0:1,root=frontShoulders(q)[j],ek=sign<0?"le":"re",wk=sign<0?"lw":"rw",
  a=ik(root,goal,ARM,ARM,-1),b=ik(root,goal,ARM,ARM,1),
  held=sign*(a.joint[0]-root[0])>=sign*(b.joint[0]-root[0])?a:b;
 const angle=(u,v)=>Math.atan2(sign*(v[0]-u[0]),v[1]-u[1])/RAD,
  positive=x=>x<0?x+360:x;
 const upper=mix(20,positive(angle(root,held.joint)),k),
  lower=mix(14,positive(angle(held.joint,held.end)),k);
 const segment=a=>[sign*ARM*Math.sin(a*RAD),ARM*Math.cos(a*RAD)],
  U=segment(upper),V=segment(lower),joint=add(root,U[0],U[1]),end=add(joint,V[0],V[1]);
 q[ek]=joint;q[wk]=end;q.armFixedSides=q.armFixedSides||{};q.armFixedSides[sign]=true;
 return {joint,end};
}
function smoothAngle(a,b,k){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;}
function breathingContactWeight(s,r){
 const plan=s.breathingPlan;
 if(!plan?.phases?.length)return ease(clamp(r/3,0,1))*ease(clamp((s.duration-r)/2,0,1));
 const off=plan.startOffset||0,total=plan.phases.reduce((sum,x)=>sum+x.duration,0),end=off+Math.floor((s.duration-off)/total)*total,
  leadStart=Math.max(0,off-3),leadTime=Math.max(.01,off-leadStart||3),inward=ease(clamp((r-leadStart)/leadTime,0,1));
 // Keep hands steady through brief recover phases; release smoothly only
 // after the last full breath cycle (or over the final second if no remainder).
 const releaseStart=end<s.duration?end:plan.phases.at(-1)?.action==="recover"?Math.max(off,s.duration-2.4):s.duration,releaseTime=Math.max(.01,Math.min(3,s.duration-releaseStart));
 return inward*(1-ease(clamp((r-releaseStart)/releaseTime,0,1)));
}
function solveFrontArms(p,s,t){
 if(p.view==="profile"||p.view==="supine"||p.armProjected||p.armSolved)return p;
 let q={...p},roots=frontShoulders(p);
 for(let j=0;j<2;j++){
  const sign=j===0?-1:1,ek=sign<0?"le":"re",wk=sign<0?"lw":"rw",root=roots[j],oldE=p[ek],oldW=p[wk];
  if(p.armFixedSides?.[sign]||!Array.isArray(oldE)||!Array.isArray(oldW))continue;
  const vx=oldW[0]-root[0],vy=oldW[1]-root[1],len=Math.hypot(vx,vy),d=clamp(len,36,129.5),ux=len>1e-6?vx/len:sign*.2,uy=len>1e-6?vy/len:Math.sqrt(.96),
   wrist=add(root,ux*d,uy*d),a=ik(root,wrist,ARM,ARM,-1),b=ik(root,wrist,ARM,ARM,1);
  let e=Math.hypot(a.joint[0]-oldE[0],a.joint[1]-oldE[1])<=Math.hypot(b.joint[0]-oldE[0],b.joint[1]-oldE[1])?a:b;
  q[ek]=e.joint;q[wk]=e.end;
 }
 return q;
}
function select(s,t){let r=t-s.start,title=s.title;
if(s.exercise==="suryaNamaskar"&&s.phases?.length){let ph=s.phases.find(p=>r>=p.at&&r<p.at+p.duration),swap=s.movementPlan?.leadingLeg==="left";if(!ph||ph.action==="rest")return [sunFrame(11,11,1,swap),"विश्राम · सहज श्वास"];let i=ph.poseIndex,q=clamp((r-ph.at)/ph.duration,0,1);return [sunFrame(i,Math.max(0,i-1),ease(clamp(q*3,0,1)),swap),ph.name];}
if(s.exercise==="seatedWideReach"){let q=seatedReachPose(r,s.display?.gentleRange ? .70 : 1),k=wave(r,8);return [q,k<.12?"हाथ वापस लाएं":"कोहनियां नरम · हाथ धीरे खोलें"];}
if(s.exercise==="scapularRetraction")return [retractionPose(r,s.display?.gentleRange ? .70 : 1),"कोहनियां हल्की पीछे · कंधे नीचे"];
if(s.exercise==="forearmRotate")return [forearmRotationPose(),"कोहनियां पास · हथेलियां ऊपर नीचे"];
if(s.exercise==="seatedKneeExtension"){
 const active=Math.floor(r/5)%2,amount=wave(r%5,5),h=[-63,-66],n=neckAt(h,0),roots=profileRoots(n,h),knees=[add(roots.rootL,72,0),add(roots.rootR,72,0)];
 const feet=knees.map((k,j)=>fromAngle(k,66,j===active?82*amount:0));
 const arms=[roots.shL,roots.shR].map(sh=>{let el=fromAngle(sh,65,8);return [el,fromAngle(el,65,25)]});
 let q={...pose(n,h,arms[0][0],arms[0][1],arms[1][0],arms[1][1],knees[0],feet[0],knees[1],feet[1],0),view:"profile",facing:1,rigName:"chairKnee",chair:true,activeLeg:active};
 return [q,(active===0?"दायां":"बायां")+" पैर · घुटने से धीरे सीधा करें"];
}
if(s.exercise==="seatedLegCircle"||s.exercise==="seatedKneeExtension"){let q=blend(chair,chair,0),period=s.movementPlan?.phaseSeconds||7.5,phase=Math.floor(r/period)%4,u=r%period,side=s.exercise==="seatedKneeExtension"?(Math.floor(r/5)%2?-1:1):(phase<2?-1:1),dir=phase%2===0?1:-1,k=wave(u,period),a=dir*u*Math.PI/2,kk=side<0?"lk":"rk",ak=side<0?"la":"ra";q.chair=true;q.freeLegs=true;if(s.exercise==="seatedLegCircle"){let e=ease(clamp(u/1.2,0,1))*ease(clamp((period-u)/1.2,0,1));q[kk]=[side*72+18*e*Math.sin(a),-62-20*e-10*e*Math.cos(a)];q[ak]=[side*46+18*e*Math.sin(a),-e*(18+10*Math.cos(a))];}else{let e=wave(r%5,5);q[ak]=[side*(46+40*e),-50*e];}return [q,(side<0?"दायां":"बायां")+(s.exercise==="seatedLegCircle"?" पैर · छोटे गोले":" पैर · धीरे सीधा करें")];}
if(s.exercise==="neckTiltRight"||s.exercise==="neckTiltLeft"||s.exercise==="chinTuck"||s.exercise==="neckRelax"){let q=blend(seated,seated,0),k=wave(r,8);if(s.exercise==="chinTuck")q.pitch=.12*k;else if(s.exercise!=="neckRelax")q.head=(s.exercise==="neckTiltRight"?-.25:.25)*k;return [q,s.title+" · सुंदर लय"];}
if(s.exercise==="armSwing"||s.exercise==="elbowFlex"){
 let h=[0,-142],n=neckAt(h,0),p=sideRig(h,0,[[-5,0],[5,0]],[[0,0],[0,0]],0,[-1,-1],"armSwing"),roots=profileRoots(n,h);
 for(let j=0;j<2;j++){let flexing=s.exercise==="elbowFlex",a=flexing?5:(j===0?1:-1)*Math.sin(r*2*Math.PI/3.8)*31,root=j===0?roots.shL:roots.shR,el=fromAngle(root,ARM,a),wr=fromAngle(el,ARM,flexing?5+145*wave(r,5):a+10+7*Math.max(0,a/31));if(j===0){p.le=el;p.lw=wr}else{p.re=el;p.rw=wr}}
 return [p,s.exercise==="elbowFlex"?"कोहनी मोड़ें · फिर हाथ सीधा करें":"हाथ आगे पीछे · कोहनियां सहज"];
}
if(["elbowFlex","forearmRotate","scapularRetraction","chestOpen","uprightPosture","shoulderRoll"].includes(s.exercise)){let q=blend(stand,stand,0),k=wave(r,5),a=r*Math.PI/2;for(let side of [-1,1]){let e=side<0?"le":"re",w=side<0?"lw":"rw";switch(s.exercise){case "elbowFlex":{let root=[side*37,q.n[1]],el=[root[0]+side*10,root[1]+Math.sqrt(65*65-100)],ang=2.55*k; q[e]=el;q[w]=[el[0]+side*65*Math.sin(ang),el[1]+65*Math.cos(ang)];break;}case "forearmRotate":{let root=[side*37,q.n[1]],el=[root[0]+side*10,root[1]+Math.sqrt(65*65-100)];q[e]=el;q[w]=[el[0]+side*52,el[1]-39];break;}case "chestOpen":{let root=[side*37,q.n[1]],goal=[side*(64+96*k),-176-65*k],arm=ik(root,goal,65,65,side);q[e]=arm.joint;q[w]=arm.end;break;}case "scapularRetraction":{let root=[side*(37+6*k),q.n[1]],goal=[side*(62+28*k),-166-5*k],arm=ik(root,goal,65,65,side);q[e]=arm.joint;q[w]=arm.end;break;}case "shoulderRoll":q[e][1]-=8*Math.sin(a);q[w][1]-=8*Math.sin(a);q.n[1]-=3*Math.sin(a);break;case "armSwing":q[w][1]-=75*Math.max(0,side*Math.sin(a));q[e][1]-=32*Math.max(0,side*Math.sin(a));break;}}return [q,s.title+" · श्वास सहज"];}
if(s.exercise==="crossMarch"||s.exercise==="marchInPlace"){let q=blend(stand,stand,0),u=r%2,k= Math.sin(u*Math.PI),side=k>=0?-1:1,e=Math.abs(Math.sin(r*Math.PI));side=Math.floor(r)%2?-1:1;q.freeLegs=true;q[side<0?"lk":"rk"]=[side*42,-65-30*e];q[side<0?"la":"ra"]=[side*43,-45*e];for(let j of [-1,1]){let forward=j!==side,amount=e*(forward?1:-1),root=[j*37,q.n[1]],goal=[j*(60+5*e),-158-73*Math.max(0,amount)+5*Math.min(0,amount)],arm=ik(root,goal,65,65,j);q[j<0?"le":"re"]=arm.joint;q[j<0?"lw":"rw"]=arm.end;}return [q,"विपरीत हाथ और पैर · सहज लय"];}
if(s.exercise==="rest"&&s.previousExercise==="chairSit")return [chairSitState(0).p,"कुर्सी पर आराम · सहज श्वास"];
if(s.exercise==="rest"&&s.previousExercise==="wallPushup")return [stand,"सीधे खड़े हों · कंधे ढीले"];
if(s.exercise==="bhastrika"){const ph=window.yogaPhase(s,r);return [seated,r<10?"चक्कर, उच्च रक्तचाप या हृदय रोग में सामान्य श्वास":ph?.label||"सहज श्वास"]; }
if(s.exercise==="naturalBreathing"||s.exercise==="abdominalBreathing"||s.exercise==="breathingPrepare"||s.exercise==="breathingRest"||s.exercise==="rest"||s.exercise==="transitionRest")return [seated,"सहज श्वास · आराम"];
if(s.exercise==="chairSit"||title==="बैठना और उठना"){let m=chairSitState(r,s.movementPlan?.forwardReach);return [m.p,m.phase];}
if(s.exercise==="freeSquat")return [fitnessSquat(r),"कूल्हे पीछे · घुटने मोड़ें · फिर सीधे खड़े हों"];
if(s.exercise==="standingLegCircle"||s.exercise==="legCircle")return fitnessLegCircle(r,s.movementPlan?.phaseSeconds||15);
if(s.exercise==="wallPushup"||title==="दीवार पुश अप")return [wallFrame(wave(r,5)),r%5<2.5?"कोहनियां मोड़ें · दीवार की ओर जाएं":"कोहनियां सीधी करें · दीवार से दूर जाएं"];
if(s.exercise==="floorPushup")return [fitnessPushup(r),"शरीर सीधा · कोहनियां मोड़ें और सीधी करें"];
if(s.exercise==="kapalbhati"){let q=blend(seated,seated,0),k=kapalState(s,t);q.abdominalContract=k.contract;return [q,k.practice?(k.exhale?"पेट हल्का अंदर · श्वास बाहर":"पेट ढीला · श्वास अपने आप अंदर"):"सहज श्वास · नई ऊर्जा"];}
if(title.includes("सूर्य नमस्कार")){let round=Math.max(0,Math.floor(r/100)),base=s.start+round*100,swap=round%2===1;if(t>=base+88)return [sunFrame(11,11,1,swap),"विश्राम · सहज श्वास"];let names=["प्रणामासन","हस्त उत्तानासन","पादहस्तासन","अश्व संचालनासन","दण्डासन","अष्टांग नमस्कार","भुजंगासन","पर्वतासन","अश्व संचालनासन","पादहस्तासन","हस्त उत्तानासन","प्रणामासन"],poses=Array.isArray(s.sunPoses)&&s.sunPoses.length===12?s.sunPoses:names.map((name,i)=>({at:88*i/12,name})),i=0;while(i<11&&t>=s.start+(round*100+poses[i+1].at))i++;let start=s.start+(round*100+poses[i].at),end=i===11?base+88:s.start+(round*100+poses[i+1].at),q=clamp((t-start)/(end-start),0,1);return [sunFrame(i,Math.max(0,i-1),ease(clamp(q*3,0,1)),swap),poses[i].name]}
if(s.exercise==="neckTurn"&&s.neckPlan==="expanded"){let q=blend(seated,seated,0),i=Number.isInteger(s.neckPhase)?clamp(s.neckPhase,0,5):Math.min(5,Math.floor(r/10)),u=r%10,k=wave(u,10),names=["दाएं देखें","बाएं देखें","ठोड़ी धीरे नीचे","हल्का ऊपर देखें","नीचे से दाएं से बाएं","नीचे से बाएं से दाएं"];if(i<2)q.yaw=(i===0?-1:1)*.88*k;else if(i<4)q.pitch=(i===2?1:-1)*.72*k;else{let v=clamp(u/10,0,1),dir=i===4?-1:1;if(v<.2){let k=ease(v/.2);q.head=dir*.20*k;q.yaw=dir*.60*k;q.pitch=0;}else if(v<.8){let a=Math.PI*ease((v-.2)/.6);q.head=dir*.20*Math.cos(a);q.yaw=dir*.60*Math.cos(a);q.pitch=.65*Math.sin(a);}else{let k=1-ease((v-.8)/.2);q.head=-dir*.20*k;q.yaw=-dir*.60*k;q.pitch=0;}}q.neckPhase=i;return [q,names[i]+" · सुंदर लय"];}
if(s.exercise==="neckResistance"&&s.neckPlan==="expanded"){let q=blend(seated,seated,0),i=Number.isInteger(s.neckPhase)?clamp(s.neckPhase,0,7):Math.min(7,Math.floor(r/10)),u=r%10,kind=["right","left","front","back","turnRight","turnLeft","front","back"][i],light=s.movementPlan?.lightResistance===true,end=light?5:7,k=ease(clamp(u/2,0,1))*ease(clamp(((light?7:9)-u)/2,0,1)),side=kind==="right"||kind==="turnRight"?-1:kind==="left"||kind==="turnLeft"?1:0,head=[q.n[0],q.n[1]-65];q.resistKind=kind;q.resistWeight=k;q.resistHold=u>=2&&u<end;q.resistEnd=end;q.neckPhase=i;q.resistHands={};
let sides=side?[side]:kind==="back"?[-1,1]:[1];for(const a of sides){let w=a<0?"lw":"rw",e=a<0?"le":"re",root=[a*37,q.n[1]],angle=kind==="front"?Math.PI/2:kind==="back"?a*Math.PI/2:Math.PI,target=kind==="front"?[8,head[1]-29]:kind==="back"?[a*24,head[1]-12]:[a*(kind.startsWith("turn")?34:49),head[1]-(kind.startsWith("turn")?0:12)],delta=localToWorld([0,12],[0,0],angle),dest=[target[0]-delta[0],target[1]-delta[1]],arm=contactArmPose(q,a,dest,k);q.resistHands[a]={angle:smoothAngle(handAngle(q[e],q[w]),angle,k),mode:k>.35?"open":"relaxed"}}
return [q,u<2?"हाथ सही जगह रखें":u<end?"हल्का प्रतिरोध · सिर स्थिर":"हाथ नीचे · श्वास लें"];}
if(s.exercise==="neckTurn"){let q=blend(seated,seated,0),phase=r%10;q.yaw=(Math.floor(r/10)%2===0?-1:1)*.85*wave(phase,10);return [q,Math.floor(r/10)%2===0?"दाएं देखें · फिर बीच में":"बाएं देखें · फिर बीच में"]}
if(s.exercise==="neckResistance"){let q=blend(seated,seated,0),phase=Math.floor(r/10)%6,local=r%10,side=phase%2===0?-1:1,k=ease(clamp(local/2,0,1))*ease(clamp((9-local)/2,0,1)),w=side<0?"lw":"rw",el=side<0?"le":"re";q[w]=[mix(q[w][0],side*67,k),mix(q[w][1],q.n[1]-65,k)];q[el]=[mix(q[el][0],side*115,k),mix(q[el][1],q.n[1]+5,k)];q.resistSide=side;q.resistWeight=k;return [q,local<2?"हथेली सिर के किनारे रखें":local<7?"हल्का प्रतिरोध · सिर स्थिर":"हाथ नीचे · श्वास लें"]}
if(s.exercise==="legCircle"){let q=pose([0,-252],[0,-110],[-57,-188],[-65,-117],[57,-188],[65,-117],[-37,-70],[-38,0],[37,-70],[38,0]),phase=Math.floor(r/15)%4,local=r%15,side=phase<2?-1:1,dir=phase%2===0?1:-1,k=ease(clamp(local/2,0,1))*ease(clamp((15-local)/2,0,1)),a=dir*local*Math.PI/3,knee=side<0?"lk":"rk",ank=side<0?"la":"ra";q[knee]=[side*37+k*18*Math.sin(a),-70-k*(12+9*Math.cos(a))];q[ank]=[side*38+k*27*Math.sin(a),-k*(40+15*Math.cos(a))];q.chair=true;q.circleSide=side;return [q,(side<0?"दायां":"बायां")+" पैर · "+(dir>0?"एक दिशा":"विपरीत दिशा")+" · छोटे गोले"]}
if(title.includes("शवासन"))return [{...rest,view:"supine"},"पीठ के बल लेटें · चेहरा और हथेलियां ऊपर"];
if(title.includes("भ्रामरी")){let p=window.yogaPhase?.(s,r);return [blend(seated,hum,ease(clamp(r/4,0,1))),p?.label||(r%10<4?"श्वास लें":"कोमल गूंज")];}
if(title.includes("अनुलोम")){let p=title.includes("बायां")?rightBreath:leftBreath,ph=window.yogaPhase?.(s,r);let q=blend(seated,p,ease(clamp(r/2,0,1)));return [q,ph?.label||"सहज श्वास"]}
if(title.includes("हास्य")){let u=r%12,gain=.12+.88*ease(clamp(u/1.2,0,1))*ease(clamp((8.6-u)/1.2,0,1)),k=wave(r,2.6)*gain*(s.exercise==="smile"?.45:1),q=blend(stand,stand,0);return [frontRaiseArms(q,12+27*k,13+69*k),"हंसें · फिर सहज श्वास"];}
if(s.exercise==="sideStretch"||title.includes("तिर्यक")){
 let q=blend(stand,stand,0),k=wave(r,8),sign=Math.floor(r/8)%2?1:-1,shift=sign*(s.display?.gentleRange?22:32)*k;
 q.n=[shift,-280+4*k];q.head=-Math.atan2(shift,152)*.72;
 return [frontRaiseArms(q,163,7),"दोनों हाथ ऊपर · धीरे दाएं और बाएं"];
}
if(s.exercise==="tadasana"||title.includes("ताड़ासन")){
 let q=blend(stand,stand,0),k=wave(r,10),angle=mix(9,s.display?.gentleRange?130:165,k);
 return [frontRaiseArms(q,angle,8),"हाथ सहज ऊपर · नीचे"];
}
if(title.includes("कटि"))return [stand,"धीरे दाएं · बीच में · धीरे बाएं"];
if(title.includes("वीरभद्र"))return [blend(stand,Math.floor(r/20)%2?mirror(lunge):lunge,clamp(wave(r,20)*2,0,1)),"स्थिर और सहज"];
if(title.includes("मार्जारी")){let k=wave(r,8);return [catFrame(k),k<.5?"पीठ ऊपर गोल करें · श्वास छोड़ें":"छाती खोलें · सहज श्वास लें"];}
if(title.includes("भुजंग"))return [cobraFrame(wave(r,10)),"पेट के बल · छाती हल्की उठाएं"];
if(title.includes("बद्ध")||s.exercise==="butterfly"){if(s.exercise!=="butterfly")return [butterfly,"आराम से बैठें"];let q=blend(butterfly,butterfly,0),stop=Math.max(4,s.duration-3),k=r<3||r>=stop?0:wave(r-3,3)*ease(clamp((r-3)/2,0,1))*ease(clamp((stop-r)/3,0,1));q.n=[0,-152];q.lk=[-106+13*k,-22-30*k];q.rk=[106-13*k,-22-30*k];q.lw=[-28,-22];q.rw=[28,-22];q.butterfly=true;return [q,r<3?"तलवे मिलाएं · सहज बैठें":r<stop?"घुटनों को धीरे ऊपर-नीचे करें":"घुटनों को आराम दें · श्वास सहज"];}
if(title.includes("दीवार")){let k=wave(r,5);return [wallFrame(k),r%5<2.5?"कोहनियां मोड़ें · शरीर सीधा रखें":"दीवार से धीरे दूर जाएं"];}
if(title.includes("बैठना"))return [blend(chair,stand,wave(r,6)),"धीरे उठें और बैठें"];
if(title.includes("एड़ि")||title.includes("टखने")){let q=blend(stand,stand,0),k=wave(r,4)*12;for(let key in q)if(key!=="head")q[key][1]-=k;return [q,"एड़ी उठाएं और नीचे रखें"]}
if(title.includes("चाल")||title.includes("मार्चिंग"))return [walkFrame(r,title.includes("तेज")),"सहज कदम · विपरीत हाथ और पैर"];
if(title.includes("संतुलन")){let q=blend(stand,stand,0),k=Math.sin(r/3)*22;for(let key of ["n","h","le","lw","re","rw"])q[key][0]+=k;return [q,"धीरे भार बदलें"]}
if(title.includes("कलाई")){let q=blend(stand,twist,.65);q.lw[1]+=Math.sin(r*3)*14;q.rw[1]+=Math.cos(r*3)*14;return [q,"कलाइयों को चलाएं"]}
if(title.includes("कंध"))return [blend(stand,up,wave(r,5)*.55),"कंधे ढीले रखें"];
if(title.includes("स्वागत")){let k=ease(clamp(r/2,0,1))*ease(clamp((12-r)/4,0,1));return [blend(stand,prayer,k),"सुप्रभात"];}
return [seated,"सहज विश्राम"]}
function drawHead(c,p,angle,mode,t,speaking,yaw=0,pitch=0){c.save();c.translate(...p);c.rotate(angle);rect(c,-12,39,24,27,8,skin);ellipse(c,0,0,47,56,face);ellipse(c,-46,3,7,11,skin);ellipse(c,46,3,7,11,skin);
c.beginPath();c.moveTo(-45,-5);c.quadraticCurveTo(-57,-64,0,-58);c.quadraticCurveTo(56,-62,45,-5);c.lineTo(23,-32);c.quadraticCurveTo(-8,-20,-31,-33);c.closePath();c.fillStyle=hair;c.fill();
c.translate(yaw*23,pitch*24);c.scale(1-Math.abs(yaw)*.45,1-Math.abs(pitch)*.22);rect(c,-39,-8,33,22,6,null,"#334155");rect(c,6,-8,33,22,6,null,"#334155");line(c,[-6,1],[6,1],"#334155",3);let blink=mode==="rest"||mode==="hum"||Math.floor(t*2)%13===12;ellipse(c,-22,3,4,blink?1:4,"#253344");ellipse(c,22,3,4,blink?1:4,"#253344");line(c,[0,9],[-3,20],"#b87e5e",2);
if(mode==="laugh"&&t%12<8||speaking){ellipse(c,0,33,11,4+Math.abs(Math.sin(t*13))*8,"#783d35");line(c,[-6,28],[6,28],"#fff3e5",2)}else if(mode==="hum"){ellipse(c,0,32,4,2,"#874936")}else{c.beginPath();c.moveTo(-13,30);c.quadraticCurveTo(0,42,13,30);c.strokeStyle="#874936";c.lineWidth=3;c.stroke()}c.restore()}

/* Articulated hand renderer. Wrist is the anchor; local +Y points to the
   fingertips. The thumb is separate and four fingers have individual joints. */
const handAngle=(from,to)=>Math.atan2(from[0]-to[0],to[1]-from[1]);
const handModes=["relaxed","softOpen","press","open","prayer","floor","wall","curl","ear","nasal"];
function handGeometry(mode,thumbSide=1,flex=0){
 const thumb=thumbSide,open=["open","floor","ear","press","softOpen"].includes(mode),nasal=mode==="nasal"||mode==="nasalHold";
 const fingers=[-7.2,-2.4,2.4,7.2].map((x,i)=>{
  // Reverse digit proportions with the thumb so the little finger is always shorter.
  const j=thumb>0?i:3-i,length=[13.6,16.9,19,17.1][j];
  const spread=mode==="open"?2.7:mode==="softOpen"?1.7:mode==="press"?1.1:open?1.1:mode==="prayer"?0:.55;
  const splay=(i-1.5)*spread;
  const thumbIndex=thumb>0?3:0,innerIndex=thumb>0?2:1;
  const bend=nasal&&(i===thumbIndex||i===innerIndex)?.90:mode==="curl"?.88:mode==="relaxed"?clamp(.28+flex*.35,0,.72):mode==="softOpen"?clamp(.08+flex*.4,0,.5):mode==="press"?.04+flex*.13:clamp(flex,0,1)*.35;
  const a=[x,16.5],lens=[length*.42,length*.33,length*.25],points=[a];
  // Draw projected joint segments at gradually increasing flexion angles.
  // Curl is visible as a round knuckle and a folding fingertip, not a rigid stub.
  let px=x,py=a[1];
  for(let k=0;k<3;k++){
   const theta=bend*[.8,1.85,2.85][k],dx=splay*[.44,.34,.22][k]+thumb*bend*(k>0?.75:0);
   px+=dx;py+=lens[k]*Math.cos(theta);points.push([px,py]);
  }
  return points;
 });
 const curl=mode==="curl"?1:mode==="relaxed"?.23:0;
 const thumbPoints=[[thumb*7,5],[thumb*mix(mode==="prayer"?9:13,9,curl),11],
 [thumb*mix(mode==="ear"?18:mode==="prayer"?10:mode==="nasal"?15:17,7,curl),mode==="prayer"?22:mode==="nasal"?17:12+4*curl]];
 if(mode==="nasalHold"){
  const ring=fingers[thumb>0?1:2],a=thumbPoints[2],b=ring[3],cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,ang=thumb<0?-2.8:2.8;
  const dx=thumb*5*Math.cos(ang),dy=-thumb*5*Math.sin(ang);
  for(const [points,goal] of [[thumbPoints,[cx+dx,cy+dy]],[ring,[cx-dx,cy-dy]]]){
   const tip=points.at(-1),vx=goal[0]-tip[0],vy=goal[1]-tip[1];for(let i=1;i<points.length;i++){const k=(i/(points.length-1))**2;points[i]=[points[i][0]+vx*k,points[i][1]+vy*k];}
  }
 }
 return {fingers,thumb:thumbPoints};
}
function localToWorld(pt,w,angle){const co=Math.cos(angle),si=Math.sin(angle);return [w[0]+pt[0]*co-pt[1]*si,w[1]+pt[0]*si+pt[1]*co]}
function handAtContact(target,angle,mode,thumbSide,which){
 const g=handGeometry(mode,thumbSide),ringIndex=thumbSide>0?1:2;
 const local=which==="both"?g.thumb[2].map((v,i)=>(v+g.fingers[ringIndex].at(-1)[i])/2):which==="thumb"?g.thumb[2]:g.fingers[ringIndex].at(-1),delta=localToWorld(local,[0,0],angle);
 return [target[0]-delta[0],target[1]-delta[1]];
}
function drawHand(c,w,angle,mode,thumbSide,col=skin,flex=0,scale=1,appearance={}){
 const g=handGeometry(mode,thumbSide,flex),outline=col==="#b78568"?"#80553f":"#a66e53",shade=col==="#b78568"?"#c69a7c":face,
 surface=appearance.surface||"palm",width=clamp(appearance.width??1,.43,1.08),length=clamp(appearance.length??1,.65,1.05);
 c.save();c.translate(...w);c.rotate(angle);c.scale(scale*width,scale*length);
 const fill=c.createLinearGradient(-9,0,10,20);fill.addColorStop(0,col);fill.addColorStop(.55,shade);fill.addColorStop(1,col);
 // Narrow anchored wrist, thumb mound, and softly arched palm.
 c.beginPath();c.moveTo(-4.7,-5);c.lineTo(4.7,-5);c.lineTo(5.2,2);c.quadraticCurveTo(10,7,9,14);c.quadraticCurveTo(7,19,0,19);c.quadraticCurveTo(-8,19,-9,14);c.quadraticCurveTo(-10,7,-5.2,2);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=outline;c.lineWidth=.85;c.stroke();
 function digit(points,wid,thumb=false){
  for(let i=1;i<points.length;i++)line(c,points[i-1],points[i],outline,wid*(1-.08*(i-1))+1.15);
  for(let i=1;i<points.length;i++)line(c,points[i-1],points[i],col,wid*(1-.08*(i-1)));
  for(let i=1;i<points.length-1;i++){let a=points[i];ellipse(c,a[0],a[1],wid*.42,wid*.38,shade);}
  let b=points.at(-1);ellipse(c,b[0],b[1],wid*.29,wid*.36,shade);
  if(surface==="back"){let a=points.at(-2),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;c.save();c.translate(b[0],b[1]);c.rotate(handAngle(a,b));rect(c,-wid*.23,-wid*.45,wid*.46,wid*.47,wid*.15,"#e8bfa6");c.restore();}
 }
 digit(g.thumb,5.6,true);for(let i=0;i<g.fingers.length;i++)digit(g.fingers[i],4.0-(i===(thumbSide>0?0:3)?.35:0));
 c.beginPath();
 if(surface==="back"){for(let x of [-4.8,-1.6,1.6,4.8]){c.moveTo(x*.65,4);c.lineTo(x,12)}}
 else{c.moveTo(-4,4);c.quadraticCurveTo(0,2,4,4);c.moveTo(-4,10);c.quadraticCurveTo(0,13,4,10);}
 c.strokeStyle=outline;c.lineWidth=.7;c.stroke();c.restore();
}
// A descriptor can change wrist orientation without changing the elbow/arm.
function handSpec(p,s,t,side){
 let r=t-s.start,title=s.title,w=side<0?p.lw:p.rw,el=side<0?p.le:p.re,angle=handAngle(el,w),mode="relaxed",thumb=side,flex=.12,appearance={surface:"palm",width:1};
 if(p.rigName==="sun"){
  let idx=p.sunIndex??0;
  if(idx===0||idx===11){mode="prayer";angle=Math.PI;thumb=side<0?-1:1;flex=0}
  else if(idx===1||idx===10){mode="open";angle=handAngle(el,w);thumb=side;}
  else {mode="floor";angle=-Math.PI/2;thumb=side;flex=0}
 }else if(p.contactHands?.[side]){mode=p.contactHands[side].mode;angle=p.contactHands[side].angle;thumb=side;flex=.08;}else if(p.resistHands?.[side]){mode=p.resistHands[side].mode;angle=p.resistHands[side].angle;}else if(s.exercise==="neckResistance"&&side===p.resistSide&&p.resistWeight>.3){mode="open";angle=side<0?-Math.PI/2:Math.PI/2;}else if(title.includes("कलाई")){mode="open";angle+=Math.sin(r*2.3+side*.65)*.95;flex=(1-Math.cos(r*1.8))/2;}
 else if(title.includes("भ्रामरी")&&s.exercise!=="breathingPrepare"&&window.yogaPhase?.(s,r)?.action!=="recover"){if(r>=2){mode="ear";angle=side<0?-2.65:2.65;thumb=side;flex=0;}else mode="open";}
 else if(title.includes("अनुलोम")&&window.yogaPhase?.(s,r)?.action!=="recover"){let active=title.includes("बायां")?1:-1;if(side===active&&r>=2){mode="nasal";angle=side<0?-2.8:2.8;thumb=side;flex=0;}}
 else if(s.exercise==="floorPushup"||title.includes("मार्जारी")||title.includes("भुजंग")){mode="floor";angle=-Math.PI/2;flex=0;}
 else if(title.includes("दीवार")){mode="wall";angle=Math.PI;thumb=side;flex=0;appearance={surface:"back",width:1};}
 else if(title.includes("ताड़ासन")||title.includes("वीरभद्र")||title.includes("हास्य"))mode="open";
 else if(title.includes("स्वागत")&&Math.abs(p.lw[0]-p.rw[0])<43){mode="prayer";angle=Math.PI;flex=0;}
 else if(s.exercise==="butterfly"){mode="curl";angle=side<0?-.35:.35;}
 else if(["seatedWideReach","chestOpen","scapularRetraction","standingLegCircle","lateralReachShift","forwardStepReach"].includes(s.exercise)){
  mode="softOpen";flex=.1;angle+=side*.12;appearance={surface:"palm",width:.94};
 }else if(s.exercise==="forearmRotate"){
  // Forearms rotate around their own axis; the wrists do not swing sideways.
  let roll=Math.cos(2*Math.PI*r/6);mode="softOpen";flex=.06;appearance={surface:roll>=0?"palm":"back",width:.45+.55*Math.abs(roll),length:.88+.12*Math.abs(roll)};thumb=roll>=0?side:-side;
 }else if(["marchInPlace","crossMarch","walk","armSwing","raisedFootMarch","chairSit"].includes(s.exercise)){
  mode="relaxed";flex=.13+.06*Math.sin(r*2.1+side*Math.PI/2);appearance={surface:"back",width:.88};
 }else if(s.exercise==="elbowFlex"){
  mode="softOpen";flex=.24;appearance={surface:"palm",width:.78};
 }else if(title.includes("शवासन")||title.includes("बद्ध")||title.includes("विश्राम")){
  mode="softOpen";flex=.13;
 }
 return {w,el,angle,mode,thumb,flex,appearance};
}
function handFor(c,p,s,t,side,col=skin){let h=handSpec(p,s,t,side);drawHand(c,h.w,h.angle,h.mode,h.thumb,col,h.flex,1,h.appearance)}
function prepareHands(p,s,t){
 const title=s.title,r=t-s.start;
 if(s.exercise==="neckResistance"||s.exercise==="breathingPrepare")return p;
 if(title.includes("भ्रामरी")&&s.exercise==="bhramari"){
  const q=blend(seated,seated,0),k=breathingContactWeight(s,r),head=[q.n[0],q.n[1]-65];q.contactHands={};
  for(let sign of [-1,1]){
   const angle=sign<0?-2.65:2.65,target=[head[0]+sign*45,head[1]+4],dest=handAtContact(target,angle,"ear",sign,"thumb"),arm=contactArmPose(q,sign,dest,k);
   q.contactHands[sign]={angle:smoothAngle(handAngle(arm.joint,arm.end),angle,k),mode:k>.55?"ear":"softOpen"};
  }
  return q;
 }
 if(title.includes("अनुलोम")&&s.exercise==="anulomVilom"){
  const q=blend(seated,seated,0),sign=title.includes("बायां")?1:-1,ph=window.yogaPhase?.(s,r),index=ph?.index??0,k=breathingContactWeight(s,r),angle=sign<0?-2.8:2.8;
  const phases=s.breathingPlan?.phases||[],at=i=>{const phase=phases[i],held=phase?.action==="hold",nostril=phase?.nostril==="left"?-1:1,which=held?"both":nostril===sign?"thumb":"ring";return handAtContact([q.n[0]+(held?0:nostril*5),q.n[1]-46],angle,held?"nasalHold":"nasal",sign,which);};
  const goal=at(index),prev=at((index+Math.max(1,phases.length)-1)%Math.max(1,phases.length)),phaseDuration=phases[index]?.duration||4,
   change=ph?.action==="recover"?1:ease(clamp((ph?.progress||0)*phaseDuration/.35,0,1)),dest=prev.map((v,i)=>mix(v,goal[i],change));
  const arm=contactArmPose(q,sign,dest,k);q.contactHands={};q.contactHands[sign]={angle:smoothAngle(handAngle(arm.joint,arm.end),angle,k),mode:k>.55?(ph?.action==="hold"?"nasalHold":"nasal"):"softOpen"};return q;
 }
 return p;
}
function handDetail(c,p,s,t){
 if(s.exercise==="forearmRotate"){
  let r=t-s.start,roll=Math.cos(2*Math.PI*r/6);
  rect(c,875,209,370,326,20,"#fffffff2","#b6cbb8");
  txt(c,"हथेलियां ऊपर और नीचे",1060,244,22,"#254f3a","bold");
  for(let [j,side] of [[0,-1],[1,1]]){
   let x=972+j*176,y=361,h=handSpec(p,s,t,side);
   txt(c,j===0?"दायां हाथ":"बायां हाथ",x,279,16,"#496957","bold");
   let a=[x+Math.sin(h.angle)*35,y-Math.cos(h.angle)*35];
   taperedLimb(c,a,[x,y],13,9,skinGradient(c,x,y,38,55));
   drawHand(c,[x,y],h.angle,h.mode,h.thumb,skin,h.flex,2.35,h.appearance);
  }
  txt(c,roll>.24?"हथेलियां ऊपर":roll<-.24?"हथेलियां नीचे":"धीरे दिशा बदलें",1060,469,22,"#254f3a","bold");
  txt(c,"कोहनियां स्थिर · कलाई सीधी",1060,506,17,"#496957");
  return;
 }
 let title=s.title;if(!title.includes("कलाई")&&!title.includes("भ्रामरी")&&!title.includes("अनुलोम"))return;
 let side=title.includes("बायां")?1:-1,h=handSpec(p,s,t,side),label=title.includes("कलाई")?"कलाई व उंगलियां":title.includes("भ्रामरी")?"भ्रामरी · अंगूठा":title.includes("बायां")?"बायां हाथ · मुद्रा":"दायां हाथ · मुद्रा";
 rect(c,1000,229,245,225,18,"#ffffffed","#b7cbb8");txt(c,label,1122,263,18,"#254f3a","bold");
 // Enlarged view uses the same hand shape, wrist and finger articulation.
 c.save();c.translate(1122,385);c.scale(2.65,2.65);let a=h.mode==="open"?Math.PI+(h.angle-Math.PI)*.35:Math.PI;line(c,[0,23],[0,0],skin,12);drawHand(c,[0,0],a,h.mode,h.thumb,skin,h.flex);c.restore();
 txt(c,"हाथ की मुद्रा",1122,434,15,"#496957");
}

function profileHead(c,p,angle,mode,t,speaking){
 c.save();c.translate(...p);c.rotate(angle);rect(c,-10,36,20,25,8,skin);
 c.beginPath();c.moveTo(-32,-15);c.bezierCurveTo(-38,-52,-10,-62,14,-52);c.bezierCurveTo(31,-46,35,-29,32,-14);c.quadraticCurveTo(31,-5,40,7);c.quadraticCurveTo(43,12,35,14);c.lineTo(29,16);c.quadraticCurveTo(34,22,30,24);c.quadraticCurveTo(33,28,27,31);c.quadraticCurveTo(28,43,15,48);c.quadraticCurveTo(-2,52,-14,36);c.quadraticCurveTo(-32,25,-32,-15);c.closePath();c.fillStyle=face;c.fill();
 c.beginPath();c.moveTo(-32,15);c.bezierCurveTo(-45,-12,-35,-53,-10,-57);c.bezierCurveTo(12,-62,32,-49,34,-27);c.lineTo(31,-21);c.quadraticCurveTo(20,-34,8,-31);c.quadraticCurveTo(-3,-20,-15,-19);c.lineTo(-16,6);c.quadraticCurveTo(-22,16,-32,15);c.fillStyle=hair;c.fill();
 ellipse(c,-14,9,9,13,skin);line(c,[-10,-1],[12,-4],"#334155",2.5);rect(c,12,-11,19,20,5,null,"#334155");ellipse(c,23,0,3,Math.floor(t*2)%13===12?1:3.7,"#253344");
 if(speaking)ellipse(c,29,25,5,1+Math.abs(Math.sin(t*12))*4,"#783d35");else line(c,[25,25],[31,24],"#874936",1.8);c.restore()
}
function profileFigure(c,p,s,t,speaking){
 let {n,h}=p,r=profileRoots(n,h),dx=h[0]-n[0],dy=h[1]-n[1],len=Math.hypot(dx,dy);
 function leg(root,knee,ank,far){let col=far?"#b78568":skin;line(c,root,knee,col,22);line(c,knee,ank,col,16);ellipse(c,...knee,9,9,col);line(c,root,[mix(root[0],knee[0],.83),mix(root[1],knee[1],.83)],far?"#263547":shorts,29);c.save();c.translate(...ank);if(p.floorLegs){ellipse(c,-10,1,18,7,col);line(c,[-4,-4],[-24,-2],col,10);for(let i=0;i<3;i++)line(c,[-20+i*3,-3],[-20+i*3,1],"#a66e53",.65)}else{rect(c,-10,-9,33,12,5,far?"#17263b":"#263547");rect(c,-10,2,33,3,1,"#17263b")}c.restore()}
 function arm(root,el,w,far,side){let col=far?"#b78568":skin,g=far?col:skinGradient(c,el[0],el[1],20,40);taperedLimb(c,root,el,8.7,6.8,g);ellipse(c,el[0],el[1],6.8,6.8,g);taperedLimb(c,el,w,6.8,4.8,g);handFor(c,p,s,t,side,col)}
 c.save();c.translate(640,590);const scale=p.rigName==="sun"?.96:1.12;c.scale(scale,scale);
 leg(r.rootL,p.lk,p.la,true);arm(r.shL,p.le,p.lw,true,-1);
 c.save();c.translate(...n);c.rotate(Math.atan2(-dx,dy));
 if(Number.isFinite(p.spineCurve)){let b=p.spineCurve;c.beginPath();c.moveTo(-26,0);c.quadraticCurveTo(-27+b,len*.5,-25,len);c.quadraticCurveTo(0,len+14,25,len);c.quadraticCurveTo(27+b,len*.5,26,0);c.quadraticCurveTo(0,-13,-26,0);c.closePath();c.fillStyle=shirt;c.fill();}else rect(c,-27,-10,54,len+17,15,shirt);
 txt(c,"Champuter",0,Math.min(62,len*.45),9,"white","bold");c.restore();
 leg(r.rootR,p.rk,p.ra,false);
 const overhead=p.rigName==="sun"&&(p.sunIndex===1||p.sunIndex===10);
 // Raised near arm is in front of the head in this profile projection.
 // Draw it last so it cannot vanish under the face or hair.
 if(!overhead)arm(r.shR,p.re,p.rw,false,1);
 let a=p.head,center=[n[0]+Math.sin(a)*58,n[1]-Math.cos(a)*58];profileHead(c,center,a,"",t,speaking);
 if(overhead){
  line(c,r.shR,p.re,"#a66e53",17);line(c,p.re,p.rw,"#a66e53",13);
  arm(r.shR,p.re,p.rw,false,1);
  const sleeve=[mix(r.shR[0],p.re[0],.27),mix(r.shR[1],p.re[1],.27)];
  line(c,r.shR,sleeve,shirt,21);
 }
 c.restore();
}


// Direct overhead camera: a supine body is viewed from above, never as a
// standing front-facing figure tilted sideways on the ground.
function supineFigure(c,t){
 const cx=640,cy=385,k=1.53;
 // A broad, flat mat fills the overhead shot; its four edges are visible.
 c.save();rect(c,185,192,910,385,24,"#345f59");rect(c,197,204,886,361,18,"#568b80");
 for(let x=211;x<1080;x+=16){line(c,[x,211],[x,218],"#7ba99b",1);line(c,[x,551],[x,558],"#7ba99b",1)}
 c.translate(cx,cy);c.scale(k,k);c.rotate(-Math.PI/2);
 const breathe=1+.009*Math.sin(t*2*Math.PI/5);
 // Body is entirely supported on the mat. No raised knees, head or elbows.
 ellipse(c,0,-9,77,218,"#284a4430");
 for(const side of [-1,1]){
  const hip=[side*25,46],knee=[side*36,112],ankle=[side*45,179];
  line(c,hip,knee,skin,23);line(c,knee,ankle,skin,17);
  line(c,hip,[side*33,102],shorts,31);
  c.save();c.translate(...ankle);c.rotate(-side*.30);
  // Bare relaxed feet, toes pointing outward.
  ellipse(c,0,10,10,17,face);
  for(let i=0;i<5;i++)ellipse(c,side*(i-2)*3.6,23-(i*.8),2.5,3.5-i*.32,face);
  c.restore();
 }
 for(const side of [-1,1]){
  const shoulder=[side*37,-103],elbow=[side*65,-43],wrist=[side*85,20];
  line(c,shoulder,elbow,skin,16);line(c,elbow,wrist,skin,11);
  // Palms face the overhead camera, thumbs and fingers softly relaxed.
  drawHand(c,wrist,handAngle(elbow,wrist),"relaxed",-side,skin,.2,1.04);
 }
 rect(c,-40,25,80,43,10,shorts);
 c.save();c.translate(0,-42);c.scale(breathe,1);rect(c,-44,-70,88,143,18,shirt);txt(c,"Champuter",0,-7,13,"white","bold");c.restore();
 // The front of the face is visible from directly above; eyes remain closed.
 drawHead(c,[0,-174],0,"rest",t,false);
 c.restore();
 txt(c,"ऊपर से दृश्य · पीठ के बल",640,163,22,"#254f3a","bold");
}

function figure(c,p,s,t,speaking){if(p.view==="supine"){supineFigure(c,t);return;}if(p.view==="profile"){profileFigure(c,p,s,t,speaking);return;}let baseY=600,k=1.08;c.save();c.translate(640,baseY);c.scale(k,k);let {n,h}=p,dx=h[0]-n[0],dy=h[1]-n[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,per=[uy,-ux],a=(pt,d)=>[pt[0]+per[0]*d,pt[1]+per[1]*d],rootL=a(h,-25),rootR=a(h,25),shL=a(n,-37),shR=a(n,37);
// In front-facing upright poses the two knees must bend independently outward, not share a lateral bend.
for(let [root,knee,ank,side] of [[rootL,p.lk,p.la,-1],[rootR,p.rk,p.ra,1]]){if(!p.freeLegs&&!p.chair&&h[1]<-100&&Math.abs(n[0]-h[0])<60&&Math.abs(ank[1])<20&&Math.abs(p.la[0]-p.ra[0])<100){knee=[mix(root[0],ank[0],.52),mix(root[1],ank[1],.51)];}line(c,root,knee,skin,22);line(c,knee,ank,skin,16);ellipse(c,...knee,9,9,skin);line(c,root,[mix(root[0],knee[0],.75),mix(root[1],knee[1],.75)],shorts,32);c.save();c.translate(...ank);if(p.butterfly){c.rotate(side*-.65);ellipse(c,0,-5,11,19,skin);line(c,[side*5,-15],[side*5,7],"#b78669",1.5);for(let i=0;i<3;i++)ellipse(c,side*(2+i*2),-21+i*2,3,4,skin);}else{rect(c,-11,-8,32,14,5,"#263547");rect(c,-11,3,32,3,1,"#17263b");}c.restore()}
c.save();c.translate(...n);c.rotate(Math.atan2(-ux,uy));if(s.exercise==="kapalbhati"){let d=12*(p.abdominalContract||0);c.beginPath();c.moveTo(-44,0);c.quadraticCurveTo(-44,30,-42,52);c.quadraticCurveTo(-47+d,len*.76,-39,len);c.quadraticCurveTo(0,len+18,39,len);c.quadraticCurveTo(47-d,len*.76,42,52);c.quadraticCurveTo(44,30,44,0);c.quadraticCurveTo(0,-18,-44,0);c.closePath();c.fillStyle=shirt;c.fill();}else rect(c,-44,-10,88,len+15,18,shirt);txt(c,"Champuter",0,Math.min(65,len*.48),13,"white","bold");c.restore();
for(let [root,el,w] of [[shL,p.le,p.lw],[shR,p.re,p.rw]]){let g=skinGradient(c,el[0],el[1],20,40);taperedLimb(c,root,el,8.7,6.8,g);taperedLimb(c,el,w,6.8,4.8,g);ellipse(c,el[0],el[1],6.5,6.5,g)}
let angle=p.head,center=[n[0]+Math.sin(angle)*65,n[1]-Math.cos(angle)*65];if(p.resistKind==="back"){handFor(c,p,s,t,-1);handFor(c,p,s,t,1);}if(s.exercise==="neckTurn"&&s.neckPlan==="expanded"&&(p.neckPhase===2||p.neckPhase===3)){profileHead(c,center,(p.pitch||0)*.42,"",t,speaking);}else drawHead(c,center,angle,s.effect==="laugh"?"laugh":s.effect==="hum"&&(!s.breathingPlan||window.yogaPhase?.(s,t-s.start)?.action==="hum")?"hum":s.title.includes("शवासन")?"rest":"",t,speaking,p.yaw||0,p.pitch||0);
// Hands are painted in front of the face for ear/nose contact mudras.
if(p.resistKind!=="back"){handFor(c,p,s,t,-1);handFor(c,p,s,t,1);}c.restore()}
function neckGuide(c,p,s,t){if(s.neckPlan!=="expanded")return;
 if(s.exercise==="neckResistance"){
  let u=(t-s.start)%10,hold=p.resistEnd||7,finish=s.movementPlan?.lightResistance?7:9,
   kind=p.resistKind,name={right:"दायां किनारा",left:"बायां किनारा",front:"माथे पर हथेली",turnRight:"दाईं ओर",turnLeft:"बाईं ओर"}[kind]||"हाथ का हल्का स्पर्श";
  exercisePanel(c,875,163,370,385);txt(c,"हाथ का प्रतिरोध",1060,201,24,"#254f3a","bold");txt(c,name,1060,230,19,"#496957","bold");
  c.save();c.beginPath();c.rect(903,242,314,195);c.clip();c.translate(1060,435);c.scale(.66,.66);c.translate(-640,-600);figure(c,p,s,t,false);c.restore();
  txt(c,u<2?"हथेली सही जगह रखें":u<hold?"हल्का प्रतिरोध · सिर स्थिर":u<finish?"हाथ धीरे नीचे लाएं":"आराम",1060,468,18,"#254f3a","bold");
  rect(c,911,488,298,10,5,"#dce9db");rect(c,911,488,298*(u/10),10,5,"#659a80");
  txt(c,"बाकी "+Math.ceil((u<2?2:u<hold?hold:u<finish?finish:10)-u)+" सेकंड",1060,526,17,"#496957");return;
 }
 let r=t-s.start,u=r%10;rect(c,900,170,342,338,20,"#fffffff2","#b6cbb8");txt(c,s.exercise==="neckTurn"?"गर्दन की गति":"हाथ का प्रतिरोध",1071,211,23,"#254f3a","bold");let name,sub;
if(s.exercise==="neckTurn"){name=["दाएं","बाएं","नीचे","ऊपर","दाएं से बाएं","बाएं से दाएं"][p.neckPhase];sub="कंधे स्थिर · धीरे चलें";}else{ name={right:"दायां किनारा",left:"बायां किनारा",front:"माथे पर हथेली",back:"सिर के पीछे दोनों हाथ",turnRight:"दाईं ओर मोड़ने का प्रयास",turnLeft:"बाईं ओर मोड़ने का प्रयास"}[p.resistKind];sub=u<2?"तैयार हों":u<(p.resistEnd||7)?"हल्का प्रतिरोध · सिर स्थिर":"हाथ ढीले छोड़ें";}
txt(c,name||"",1071,255,20,"#254f3a","bold");c.save();c.translate(1071,342);
let kind=p.resistKind,profile=s.exercise==="neckTurn"&&(p.neckPhase===2||p.neckPhase===3)||kind==="front"||kind==="back";if(profile){let tilt=s.exercise==="neckTurn"?(p.pitch||0)*.35:0;profileHead(c,[0,0],tilt,"",t,false);}else drawHead(c,[0,0],p.head||0,"",t,false,p.yaw||0,p.pitch||0);
function arrow(a,b){line(c,a,b,"#ba6b42",4);let th=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let k of [-.5,.5])line(c,b,[b[0]-12*Math.cos(th+k),b[1]-12*Math.sin(th+k)],"#ba6b42",4)}
if(s.exercise==="neckTurn"){let i=p.neckPhase;if(i<2)arrow([i===0?24:-24,-72],[i===0?-36:36,-72]);else if(i<4)arrow([65,i===2?-28:20],[65,i===2?28:-28]);else{c.beginPath();c.arc(0,-18,75,.25,Math.PI-.25,i===5);c.strokeStyle="#ba6b42";c.lineWidth=4;c.stroke();let a=i===4?Math.PI-.25:.25;arrow([Math.cos(a+(i===4?-.18:.18))*75,-18+Math.sin(a+(i===4?-.18:.18))*75],[Math.cos(a)*75,-18+Math.sin(a)*75]);}}else{let right=kind==="right"||kind==="turnRight"||kind==="back",x=right?-1:1,k=p.resistWeight||0;
 // Actual contact point is the side of the skull, forehead or back of
 // the skull. Never show pressure over the eyes, throat or jaw.
 if(k>.03){
  if(kind==="front"||kind==="back"){
   const sign=kind==="front"?1:-1,w=[sign*37+sign*25*(1-k),-20+24*(1-k)],a=[w[0]+sign*40,w[1]+38];
   taperedLimb(c,a,w,9,5.5,skinGradient(c,w[0],w[1],20,30));
   drawHand(c,w,Math.PI,"softOpen",sign,skin,.04,.87,{surface:"back",width:.85});
  }else{
   let w=[x*(53+22*(1-k)),13+18*(1-k)],a=[w[0]+x*30,w[1]+40];
   taperedLimb(c,a,w,9,5.5,skinGradient(c,w[0],w[1],20,30));drawHand(c,w,Math.PI,"softOpen",x,skin,.04,.9,{surface:"back",width:.86});
  }
 }
 if(p.resistHold)ellipse(c,0,64,4,4,"#397e66");}
c.restore();txt(c,sub,1071,438,18,"#496957","bold");rect(c,935,458,272,10,5,"#dce9db");rect(c,935,458,272*(u/10),10,5,"#659a80");txt(c,s.exercise==="neckResistance"&&u>=2&&u<(p.resistEnd||7)?"बाकी "+Math.ceil((p.resistEnd||7)-u)+" सेकंड":"अगला चरण "+Math.ceil(10-u)+" सेकंड",1071,491,16);}
function jokeBoard(c,s,t){if(s.effect!=="laugh"||!Array.isArray(s.jokes)||!s.jokes.length)return;let span=s.duration/s.jokes.length,i=Math.min(s.jokes.length-1,Math.max(0,Math.floor((t-s.start)/span))),j=s.jokes[i],rel=t-s.start-i*span;function wrap(str,x,y,max,size,color){c.font="bold "+size+"px system-ui,sans-serif";c.fillStyle=color;c.textAlign="left";let row="",yy=y;for(const word of String(str).split(/\s+/)){let next=row?row+" "+word:word;if(row&&c.measureText(next).width>max){c.fillText(row,x,yy);yy+=size*1.45;row=word}else row=next}if(row)c.fillText(row,x,yy);return yy+size*1.45}
rect(c,26,160,408,365,21,"#fff9e7","#d6b879");txt(c,"हंसी की पाठशाला",230,202,26,"#966027","bold");txt(c,"चुटकुला "+(i+1)+" / "+s.jokes.length,230,234,17,"#816444","bold");let y=wrap(j.question,48,280,360,24,"#253e35");if(rel>=6){line(c,[48,y-10],[408,y-10],"#d6b879",1);wrap(j.answer,48,y+25,360,24,"#a14f21")}else txt(c,"जवाब सोचिए…",230,480,18,"#816444");}
let currentDisplay=null,currentDuration=3600;
function timer(c,t){if(currentDisplay?.sessionCountdown===false&&currentDisplay?.analogClock===false)return;if(c.__yogaMirrorTarget){const raw=c.__yogaMirrorTarget;raw.save();try{raw.translate(298,0);raw.scale(-1,1);timer(raw,t);}finally{raw.restore();}return;}let rem=Math.max(0,Math.ceil(currentDuration-t)),x=83,y=72,r=45;c.save();rect(c,24,17,250,105,20,"#ffffffee");if(currentDisplay?.analogClock!==false){ellipse(c,x,y,r,r,"#f7faf7");for(let i=0;i<60;i++){let a=i*Math.PI/30;line(c,[x+Math.sin(a)*(r-(i%5?5:10)),y-Math.cos(a)*(r-(i%5?5:10))],[x+Math.sin(a)*(r-2),y-Math.cos(a)*(r-2)],"#637b68",i%5?1:2)}let a=rem/60*Math.PI/30,b=rem%60*Math.PI/30;line(c,[x,y],[x+Math.sin(a)*28,y-Math.cos(a)*28],"#254f3a",4);line(c,[x,y],[x+Math.sin(b)*38,y-Math.cos(b)*38],"#c25d3e",2);ellipse(c,x,y,4,4,"#254f3a");}if(currentDisplay?.sessionCountdown!==false){txt(c,String(Math.floor(rem/60)).padStart(2,"0")+":"+String(rem%60).padStart(2,"0"),194,76,35,"#254f3a","bold");txt(c,"शेष समय",194,99,14);}c.restore()}

/* Fine-motor, supine mobility and guided relaxation scenes. */
const detailedKinds=new Set(["faceVowels","faceLipPuckerResistance","faceLipOpenResistance","fingerLift","wristFlexExtend","faceJaw","seatedAnkleCircle","hamstringStretch","pelvicTilt","fingerFist","fingerSpread","fingerTouch","fingerWrist","toeSpread","toeCurl","toeLift","faceLips","faceCheeks","faceTwitch","faceBlink","faceGaze","faceRoll","supineAnkle","supinePump","supineHeelSlide","supineKneeChest","supineKneeSway","supineButterfly","guidedShavasana"]);
function exercisePanel(c,x,y,w,h){rect(c,x,y,w,h,22,"#fffffff2","#b6cbb8")}
function detailArrow(c,a,b,col="#397e66"){line(c,a,b,col,4);let th=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let d of [-.55,.55])line(c,b,[b[0]-12*Math.cos(th+d),b[1]-12*Math.sin(th+d)],col,4)}
function faceState(kind,r){let k=wave(r,4),blink=0,gaze=[0,0],mouth="smile",cheek=0,brow=0,scrunch=0;
 if(kind==="faceLips")mouth=k>.5?"purse":"smile";
 if(kind==="faceCheeks"){mouth="purse";cheek=k}
 if(kind==="faceTwitch"){brow=Math.max(0,Math.sin(r*Math.PI));scrunch=Math.max(0,-Math.sin(r*Math.PI));mouth="relax"}
 if(kind==="faceBlink")blink=wave(r,2.5);
 if(kind==="faceGaze"){let targets=[[0,-1],[0,1],[-1,0],[1,0]],j=Math.floor((r%15)/3.75)%4;gaze=targets[j].map(v=>v*Math.sin(Math.PI*clamp((r%3.75)/3.75,0,1)))}
 if(kind==="faceRoll"){let q=r<7.5?r:15-r,a=q/7.5*2*Math.PI;gaze=[Math.sin(a)*.85,-Math.cos(a)*.85]}
 return {k,blink,gaze,mouth,cheek,brow,scrunch}
}
function facialContactState(s,r){
 const u=(r%10+10)%10,contact=ease(clamp(u/2,0,1))*ease(clamp((7-u)/2,0,1)),effort=u>=2&&u<5?1:0;
 return {u,contact,effort,pucker:s.exercise==="faceLipPuckerResistance"};
}
function faceContactHand(c,m){
 // The wrist and palm approach from the side. An index finger and,
 // when appropriate, a thumb rest near the lips; no visual clamp.
 if(m.contact<=.001)return;
 const k=m.contact,shift=44*(1-k),g=skinGradient(c,47+shift,37,25,45),T=(p)=>[p[0]+shift,p[1]+12*(1-k)];
 let w=T([69,60]),el=T([88,72]),palm=T([49,45]);
 taperedLimb(c,el,w,10,6.8,g);taperedLimb(c,w,palm,7.5,11,g);
 ellipse(c,palm[0],palm[1],12,10,g);
 function digit(points,thickness){for(let i=0;i<points.length-1;i++)taperedLimb(c,T(points[i]),T(points[i+1]),thickness*(1-.1*i),thickness*(.9-.1*i),g);let v=T(points.at(-1));ellipse(c,v[0],v[1],thickness*.63,thickness*.63,g)}
 // Index fingertip is lightly outside the lips. The optional thumb
 // meets the lower lip without deforming the mouth or applying force.
 digit([[47,40],[32,32],[16,m.pucker?33:27],[m.pucker?6:3,m.pucker?33:27]],4.1);
 if(!m.pucker)digit([[45,51],[30,43],[17,39],[4,39]],4.7);
 else digit([[44,51],[39,49],[35,44]],4.7);
 for(let i=0;i<2;i++)digit([[53+i*5,45+i*2],[46+i*5,51+i*2],[50+i*4,55+i*2]],3.8);
}
function faceCloseup(c,s,t,speaking){let r=t-s.start,m=faceState(s.exercise,r),resist=s.exercise==="faceLipPuckerResistance"||s.exercise==="faceLipOpenResistance",contact=resist?facialContactState(s,r):null;exercisePanel(c,310,145,660,440);
 c.save();c.translate(640,365);c.scale(2.55,2.55);
 rect(c,-17,36,34,32,8,skin);ellipse(c,0,0,47+m.cheek*6,56,face);ellipse(c,-46,3,7,11,skin);ellipse(c,46,3,7,11,skin);
 c.beginPath();c.moveTo(-45,-5);c.quadraticCurveTo(-57,-64,0,-58);c.quadraticCurveTo(56,-62,45,-5);c.lineTo(23,-32);c.quadraticCurveTo(-8,-20,-31,-33);c.closePath();c.fillStyle=hair;c.fill();
 for(let x of [-22,22]){let eyeH=Math.max(.9,8*(1-.97*m.blink)-3*m.scrunch);ellipse(c,x,0,11,eyeH,"#fffaf2");ellipse(c,x+m.gaze[0]*5,m.gaze[1]*Math.min(4,eyeH*.55),3.5,Math.min(3.5,eyeH*.8),"#253344");let y=-16-5*m.brow+3*m.scrunch;line(c,[x-10,y],[x+9,y-1],hair,3)}
 rect(c,-39,-10,33,23,6,null,"#334155");rect(c,6,-10,33,23,6,null,"#334155");line(c,[-6,1],[6,1],"#334155",3);
 line(c,[0,9],[-3,20],"#b87e5e",2);
 if(m.cheek>.1){ellipse(c,-31,22,9+5*m.cheek,10,"#e8af91");ellipse(c,31,22,9+5*m.cheek,10,"#e8af91")}
 if(resist){
  if(contact.pucker){let q=contact.effort;ellipse(c,0,33,7-2*q,3.4+2*q,"#9e5148");ellipse(c,0,33,2.5,1.5,"#783d35");}
  else {let q=contact.effort;ellipse(c,0,33,8,1.8+2*q,"#874936");}
 }else if(s.exercise==="faceVowels"){
  let j=Math.min(4,Math.floor(r/4)),u=r%4,amp=ease(clamp(u/.55,0,1))*ease(clamp((3.65-u)/.55,0,1)),shape=[[10,10],[16,3],[5,5],[13,5],[7,9]][j];
  let w=mix(7,shape[0],amp),h=mix(1.5,shape[1],amp);
  ellipse(c,0,32,w+1,h+1,"#a9574b");ellipse(c,0,32,w*.82,h*.80,"#783d35");
  if(j===1||j===3)line(c,[-w*.6,30],[w*.6,30],"#fff5e6",1.8);
 }else if(s.exercise==="faceLips"){let q=m.k,w=mix(18,5,q),depth=mix(13,5,q);c.beginPath();c.moveTo(-w,30);c.quadraticCurveTo(0,30+depth*2,w,30);c.quadraticCurveTo(0,30-depth*.45,-w,30);c.closePath();c.fillStyle="#874936";c.fill();if(q<.65){c.save();c.globalAlpha=1-q;line(c,[-w*.55,31],[w*.55,31],"#fff5e6",2);c.restore()}}else if(s.exercise==="faceJaw")ellipse(c,0,33,9,2+8*m.k,"#783d35");else if(m.mouth==="purse")ellipse(c,0,32,4+2*(1-m.k),4,"#9e5148");
 else if(m.mouth==="smile"){c.beginPath();c.moveTo(-18,27);c.quadraticCurveTo(0,48,18,27);c.quadraticCurveTo(0,32,-18,27);c.fillStyle="#874936";c.fill();line(c,[-10,30],[10,30],"#fff5e6",2)}
 else if(speaking)ellipse(c,0,33,7,3+Math.abs(Math.sin(t*12))*4,"#783d35");else line(c,[-9,32],[9,32],"#874936",2);
 if(resist)faceContactHand(c,contact);
 c.restore();
 if(resist){
  const phase=contact.u<2?"हल्का स्पर्श":contact.u<5?"हल्का प्रतिरोध":contact.u<7?"हाथ हटाएं":"आराम";
  txt(c,phase,640,535,23,"#254f3a","bold");txt(c,"हल्का स्पर्श · होंठों की लय",640,563,17,"#496957");
  return phase+" · श्वास सहज";
 }
 let label=s.exercise==="faceVowels"?"स्वर साफ बोलें · "+["आ","ई","ऊ","ए","ओ"][Math.min(4,Math.floor(r/4))]:s.exercise==="faceLips"?(m.mouth==="smile"?"हल्की मुस्कान":"होंठ गोल करें"):s.exercise==="faceCheeks"?(m.cheek>.5?"गाल हल्के फुलाएं":"गाल ढीले छोड़ें"):s.exercise==="faceTwitch"?"भौंहें उठाएं · गाल ढीले छोड़ें":s.exercise==="faceBlink"?"पलकें धीरे झपकाएं":s.exercise==="faceGaze"?"सिर स्थिर · नजर बदलें":r<7.5?"एक दिशा में छोटा गोला":"विपरीत दिशा में छोटा गोला";
 txt(c,label,640,554,24,"#254f3a","bold");return label;
}
function fineFingerState(kind,r,i){
 let cycle=wave(r-i*.09,4),base=wave(r,4);
 let liftPhase=(r%8)/2,active=Math.floor(liftPhase),lift=active===i?Math.sin(Math.PI*(liftPhase-active))**2:0;
 let bend=kind==="fingerFist"?cycle:kind==="fingerLift"?.48*(1-lift):0,spread=kind==="fingerSpread"?base:0;
 let root=[-30+i*20,-20],lens=[59,73,69,52],len=lens[i],splay=(i-1.5)*(2+spread*8);
 let a=[root[0]+splay*.38,root[1]-len*.43*Math.cos(.90*bend)];
 let b=[a[0]+splay*.36,a[1]-len*.33*Math.cos(2.08*bend)];
 let tip=[b[0]+splay*.26,b[1]-len*.24*Math.cos(3.05*bend)];
 return {root,a,b,tip,bend};
}
function detailedHand(c,x,y,side,kind,r){
 let k=wave(r,4),a=kind==="fingerWrist"?(r<15?r:30-r)*Math.PI/2:0,tilt=kind==="fingerWrist"?.32*Math.sin(a):kind==="wristFlexExtend"?.6*Math.sin(r*Math.PI/2):0;
 c.save();c.translate(x,y);c.scale(side,1);let g=skinGradient(c,0,0,55,100);
 // Fixed forearm, wrist anchor, and moving palm.
 taperedLimb(c,[0,145],[0,57],27,20,g);
 c.save();c.translate(0,57);c.rotate(tilt);c.scale(1,kind==="fingerWrist"?1-.16*Math.cos(a):1);c.translate(0,-57);
 c.beginPath();c.moveTo(-20,63);c.quadraticCurveTo(-19,47,-34,33);c.quadraticCurveTo(-45,19,-43,-4);c.quadraticCurveTo(-43,-29,-28,-30);c.lineTo(29,-30);c.quadraticCurveTo(43,-29,43,-13);c.quadraticCurveTo(45,19,34,38);c.quadraticCurveTo(20,50,20,63);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle="#a66e53";c.lineWidth=1.5;c.stroke();
 let idx=Math.min(3,Math.floor((r%15)/3.75)),q=kind==="fingerTouch"?wave(r%3.75,3.75):0,ends=[];
 for(let i=0;i<4;i++){let f=fineFingerState(kind,r,i),w=[10,10.5,10,8.5][i];if(kind==="fingerTouch"&&i===idx){let goal=[-16,-37];f.a=f.a.map((v,j)=>mix(v,goal[j]+(j===1?-14:9),q));f.b=f.b.map((v,j)=>mix(v,goal[j]+(j===1?-8:3),q));f.tip=f.tip.map((v,j)=>mix(v,goal[j],q))}
 taperedLimb(c,f.root,f.a,w,w*.9,g);taperedLimb(c,f.a,f.b,w*.9,w*.82,g);taperedLimb(c,f.b,f.tip,w*.82,w*.72,g);ellipse(c,f.tip[0],f.tip[1]+3,w*.54,4,"#f3d0b3");ends.push(f.tip);}
 let end=kind==="fingerTouch"?[mix(-69,ends[idx][0],q),mix(5,ends[idx][1],q)]:[-66+35*(kind==="fingerFist"?k:0),5-22*(kind==="fingerFist"?k:0)];
 let mid=[-49+10*q,12-13*q];taperedLimb(c,[-30,29],mid,13,11,g);taperedLimb(c,mid,end,11,8,g);ellipse(c,end[0],end[1]+2,5.5,4,"#f3d0b3");
 if(kind==="fingerTouch"&&q>.93)ellipse(c,...ends[idx],4.5,4.5,"#397e66");
 c.beginPath();c.moveTo(-27,7);c.quadraticCurveTo(-6,18,22,4);c.moveTo(-18,35);c.quadraticCurveTo(3,17,23,30);c.strokeStyle="#b47e61";c.lineWidth=1.4;c.stroke();
 c.restore();c.restore();
}
function wristSideCloseup(c,x,y,side,r){
 // Sagittal wrist flexion/extension: forearm stays fixed; hand rotates
 // around the real wrist rather than swaying sideways in a palm view.
 c.save();c.translate(x,y);c.scale(side,1);
 let wrist=[15,14],base=[-147,14],pitch=.58*Math.sin(r*Math.PI/2),angle=-Math.PI/2+pitch;
 taperedLimb(c,base,wrist,27,15,skinGradient(c,-50,14,45,72));
 c.save();c.setLineDash?.([5,6]);line(c,[17,14],[127,14],"#88a699",2);c.restore();
 drawHand(c,wrist,angle,"softOpen",-1,skin,.08,3.05,{surface:"back",width:.56});
 c.restore();
 txt(c,"बगल से दृश्य",x,y+143,17,"#496957");
}
function handCloseup(c,s,t){let r=t-s.start;for(let [i,x] of [[0,350],[1,930]]){exercisePanel(c,x-250,150,500,430);txt(c,i===0?"दायां हाथ":"बायां हाथ",x,191,25,"#254f3a","bold");if(s.exercise==="wristFlexExtend")wristSideCloseup(c,x,365,i===0?1:-1,r);else detailedHand(c,x,388,i===0?1:-1,s.exercise,r)}
 let label=s.exercise==="fingerFist"?(wave(r,4)>.5?"मुट्ठी बनाएं":"उंगलियां खोलें"):s.exercise==="fingerSpread"?"फैलाएं · पास लाएं":s.exercise==="fingerTouch"?["तर्जनी","मध्यमा","अनामिका","छोटी उंगली"][Math.min(3,Math.floor((r%15)/3.75))]+" से अंगूठा छुएं":s.exercise==="fingerLift"?["तर्जनी","मध्यमा","अनामिका","छोटी उंगली"][Math.floor((r%8)/2)]+" उठाएं":s.exercise==="wristFlexExtend"?(Math.sin(r*Math.PI/2)<=0?"कलाई हल्की ऊपर":"कलाई हल्की नीचे"):"धीरे घुमाएं · दिशा बदलें";
 return label;
}
function toeShape(c,x,y,angle,kind,r,side,scale=1){c.save();c.translate(x,y+scale*30);c.rotate(angle);let g=skinGradient(c,0,scale*23,scale*14,scale*26);taperedLimb(c,[0,scale*53],[0,0],scale*14,scale*9,g);ankleFoot(c,0,0,0,side,scale,0,kind,r);c.restore();}
function toeCloseup(c,s,t){let r=t-s.start;for(let [i,x] of [[0,350],[1,930]]){exercisePanel(c,x-250,150,500,430);txt(c,i===0?"दायां पैर":"बायां पैर",x,191,25,"#254f3a","bold");toeShape(c,x,354,0,s.exercise,r,i===0?1:-1,2.55)}
 return s.exercise==="toeSpread"?"दोनों पैरों की उंगलियां फैलाएं":s.exercise==="toeCurl"?"उंगलियां मोड़ें · फिर सीधी करें":"बड़ा अंगूठा · बाकी उंगलियां";
}
// Supine joint model [lateral, longitudinal, height] in body coordinates.
// Heel slide uses equal-length femur/shin and a heel on the mat.
function supineState(kind,r){
 let legs=[],k=wave(r,8),active=Math.floor(r/10)%2,angle=r/4*2*Math.PI*(r<20?1:-1);
 for(let j=0;j<2;j++){
  let side=j===0?-1:1,hip=[side*25,46,0],knee=[side*25,111,0],ank=[side*25,176,0],rot=0,pump=0;
  function bent(f){let d=130-68*f,h=Math.sqrt(Math.max(0,65*65-d*d/4));knee=[hip[0],46+d/2,h];ank=[hip[0],46+d,0]}
  if(kind==="supineAnkle"){rot=.55*Math.sin(angle);pump=.65*Math.cos(angle)}
  if(kind==="supinePump")pump=Math.sin(r*Math.PI/2);
  if(kind==="supineHeelSlide"&&j===active)bent(wave(r%10,10));
  if(kind==="supineKneeChest"&&j===active){let q=wave(r%10,10),a=q*1.65,b=-q*.85;knee=[hip[0],46+65*Math.cos(a),65*Math.sin(a)];ank=[hip[0],knee[1]+65*Math.cos(b),knee[2]+65*Math.sin(b)]}
  if(kind==="supineKneeSway"){bent(.8);let a=Math.sin(r*Math.PI/5)*.48,h=knee[2];knee[0]+=h*Math.sin(a);knee[2]=h*Math.cos(a);}
  if(kind==="supineButterfly"){let d=94,D=Math.hypot(20,d),radius=Math.sqrt(65*65-D*D/4),phi=.45+.85*k,out=radius*Math.sin(phi);ank=[side*5,46+d,0];knee=[side*(15+d/D*out),46+d/2+20/D*out,radius*Math.cos(phi)]}
  legs.push({hip,knee,ank,side,rot,pump})
 }
 return {legs,active,angle};
}

// Connected anatomy: tapered segments meet at shared joint anchors. Foot
// close-ups use the same ankle state as the full-body view.
function skinGradient(c,x,y,w,h){let g=c.createLinearGradient(x-w,y-h,x+w,y+h);g.addColorStop(0,"#f2c5a1");g.addColorStop(.48,"#dca781");g.addColorStop(1,"#b77c5e");return g}
function taperedLimb(c,a,b,wa,wb,col,edge="#ad795d"){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,n=[-dy/d,dx/d];c.beginPath();c.moveTo(a[0]+n[0]*wa,a[1]+n[1]*wa);c.quadraticCurveTo((a[0]+b[0])/2+n[0]*(wa+wb)*.54,(a[1]+b[1])/2+n[1]*(wa+wb)*.54,b[0]+n[0]*wb,b[1]+n[1]*wb);c.quadraticCurveTo(b[0]+dx/d*wb,b[1]+dy/d*wb,b[0]-n[0]*wb,b[1]-n[1]*wb);c.quadraticCurveTo((a[0]+b[0])/2-n[0]*(wa+wb)*.54,(a[1]+b[1])/2-n[1]*(wa+wb)*.54,a[0]-n[0]*wa,a[1]-n[1]*wa);c.quadraticCurveTo(a[0]-dx/d*wa,a[1]-dy/d*wa,a[0]+n[0]*wa,a[1]+n[1]*wa);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=1.15;c.stroke()}
function ankleFoot(c,x,y,angle,side,scale=1,pitch=0,kind="none",r=0){
 // Local origin is the ankle, toe direction is local -Y. No calf is
 // attached to this rotating group; the lower leg is rendered separately.
 c.save();c.translate(x,y);c.rotate(angle);c.scale(side*scale,scale*(1-.19*pitch));
 let k=wave(r,4),spread=kind==="toeSpread"?k:0,curl=kind==="toeCurl"?k:0;
 let g=skinGradient(c,0,-20,23,40);
 c.beginPath();c.moveTo(-13,7);c.bezierCurveTo(-20,2,-18,-12,-16,-25);c.bezierCurveTo(-22,-35,-25,-48,-18,-58);c.quadraticCurveTo(-2,-68,19,-53);c.bezierCurveTo(27,-42,18,-24,13,-16);c.quadraticCurveTo(19,6,7,11);c.quadraticCurveTo(-6,14,-13,7);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle="#a86f53";c.lineWidth=1.3;c.stroke();
 // Five toes with separate roots, intermediate joints, tips and nails.
 for(let i=0;i<5;i++){let root=[-17+i*8.7,-55+i*2.6],length=[22,19,16,13,10][i],lift=kind==="toeLift"?((r%4<2)===(i===0)?k*10:0):0;
 let a=[root[0]+(i-2)*spread*2.2,root[1]-length*.50+curl*length*.18-lift*.5],b=[root[0]+(i-2)*spread*4.2,root[1]-length+curl*length*.74-lift],w=i===0?7:4.6-i*.25;
 taperedLimb(c,root,a,w,w*.91,g);taperedLimb(c,a,b,w*.91,w*.77,g);ellipse(c,b[0],b[1]+2,w*.65,Math.max(1.4,w*.65*(1-curl*.5)),"#f4d3b7")}
 c.beginPath();c.moveTo(-10,-15);c.quadraticCurveTo(-2,-25,-8,-42);c.strokeStyle="#b98263";c.lineWidth=1.2;c.stroke();ellipse(c,-6,-4,5,4,"#f0c4a0");c.restore();
}
function polishedSupine(c,m,t,box={x:50,y:232,w:725,h:286}){
 let {x,y,w,h}=box,scale=Math.min(w/465,h/190),cx=x+w*.47,cy=y+h*.5;
 let P=([a,b,z=0])=>[cx+(b+z*.52)*scale,cy-(a+z*.10)*scale];
 let B=([a,b])=>P([a,b,0]);let g=c.createLinearGradient(x,y,x+w,y+h);let night=box.theme==="night";g.addColorStop(0,night?"#537f86":"#75aa9b");g.addColorStop(1,night?"#315360":"#386b63");rect(c,x,y,w,h,20,g);rect(c,x+7,y+7,w-14,h-14,15,null,night?"#7da1a3":"#a4c7b4");ellipse(c,cx+8,cy+5,w*.43,h*.35,"#254a4530");
 for(let side of [-1,1]){let a=B([side*37,-90]),b=B([side*59,-35]),d=B([side*69,16]),sc=scale/1.55,g=skinGradient(c,(a[0]+d[0])/2,(a[1]+d[1])/2,32,18);
 taperedLimb(c,a,b,12*sc,8.2*sc,g);taperedLimb(c,b,d,8.2*sc,5.5*sc,g);drawHand(c,d,handAngle(b,d),"relaxed",side,skin,.16,.92*sc)}
 // Tapered shirt, continuous shoulder-to-pelvis silhouette. Neck joins
 // the face at its existing lower neck anchor. Tiny chest expansion only.
 c.save();c.translate(...B([0,0]));c.rotate(-Math.PI/2);c.scale(scale,scale);
 let breathe=1+.013*Math.sin(t*Math.PI*2/5.5);
 rect(c,-15,-127,30,35,10,"#d7a27e","#ad795d");
 let sg=c.createLinearGradient(-44,0,44,0);sg.addColorStop(0,"#075d87");sg.addColorStop(.48,"#2196c0");sg.addColorStop(1,"#08638e");
 c.beginPath();c.moveTo(-15,-102);c.quadraticCurveTo(-34,-102,-45,-90);c.quadraticCurveTo(-54,-81,-50,-65);c.lineTo(-37,-57);c.quadraticCurveTo(-37*breathe,-19,-32,12);c.lineTo(-34,39);c.quadraticCurveTo(0,49,34,39);c.lineTo(32,12);c.quadraticCurveTo(37*breathe,-19,37,-57);c.lineTo(50,-65);c.quadraticCurveTo(54,-81,45,-90);c.quadraticCurveTo(34,-102,15,-102);c.quadraticCurveTo(0,-90,-15,-102);c.closePath();c.fillStyle=sg;c.fill();c.strokeStyle="#075c7e";c.lineWidth=.9;c.stroke();
 c.beginPath();c.moveTo(-17,-99);c.quadraticCurveTo(0,-81,17,-99);c.strokeStyle="#b0d9e8";c.lineWidth=2;c.stroke();
 rect(c,-35,35,70,29,9,"#334155","#28384c");line(c,[-31,40],[31,40],"#57677a",1.5);
 txt(c,"Champuter",0,-26,11,"white","bold");c.restore();
 // Paint raised thighs over pelvis to preserve visible hip attachments.
 for(let l of m.legs.slice().sort((a,b)=>a.knee[2]-b.knee[2])){let a=P(l.hip),b=P(l.knee),d=P(l.ank),sc=scale/1.55,g=skinGradient(c,(b[0]+d[0])/2,(b[1]+d[1])/2,30,18);
 taperedLimb(c,a,b,18*sc,11*sc,"#334155","#23354b");ellipse(c,b[0],b[1],11*sc,11*sc,g);taperedLimb(c,b,d,11*sc,6*sc,g);
 // Foot starts exactly at the ankle; toes point away from the pelvis.
 ankleFoot(c,d[0],d[1],Math.PI/2+l.side*l.rot*.75,l.side,.52*sc,l.pump||0);
 }
 c.save();c.translate(...B([0,-144]));c.rotate(-Math.PI/2);c.scale(scale*.69,scale*.69);drawHead(c,[0,0],0,"rest",t,false);c.restore();
}
function ankleProfile(c,x,y,flex,side,circle,r){
 let g=skinGradient(c,x-65,y,85,20);ellipse(c,x-52,y+18,95,8,"#416c4a15");
 // Fixed shin / calf ends at the joint centre.
 taperedLimb(c,[x-138,y-5],[x,y],21,11,g);line(c,[x-123,y-12],[x-48,y-10],"#f0c29b",2);
 // Neutral toes point upward. Dorsiflexion is toward the shin; plantar
 // flexion is away. This is a hinge, not rotation of the whole leg.
 let a=(circle?flex.rot*.9:flex.pump*.48),foreshorten=circle?1+.23*flex.pump:1;c.save();c.translate(x,y);c.rotate(a);c.scale(1,foreshorten);
 let fg=skinGradient(c,12,-39,24,42);c.beginPath();c.moveTo(-12,7);c.bezierCurveTo(-20,0,-13,-11,-11,-20);c.quadraticCurveTo(-10,-39,-6,-56);c.bezierCurveTo(-8,-69,1,-85,10,-81);c.quadraticCurveTo(19,-77,18,-66);c.bezierCurveTo(24,-58,21,-43,19,-34);c.quadraticCurveTo(24,-14,13,3);c.quadraticCurveTo(1,14,-12,7);c.closePath();c.fillStyle=fg;c.fill();c.strokeStyle="#aa7558";c.lineWidth=1.6;c.stroke();
 c.beginPath();c.moveTo(5,-23);c.quadraticCurveTo(-1,-39,5,-55);c.strokeStyle="#bd8869";c.lineWidth=1.5;c.stroke();ellipse(c,10,-74,5,3,"#f6d6b9");c.restore();
 ellipse(c,x,y,5,5,"#397e66");ellipse(c,x,y,2,2,"#fff");
 if(circle){let phase=r*2*Math.PI/4*(r<20?1:-1);c.beginPath();for(let i=0;i<=60;i++){let z=i/60*2*Math.PI,a=.495*Math.sin(z),len=81*(1+.23*.65*Math.cos(z)),xx=x+len*Math.sin(a),yy=y-len*Math.cos(a);if(i===0)c.moveTo(xx,yy);else c.lineTo(xx,yy)}c.strokeStyle="#397e66";c.lineWidth=1.8;c.setLineDash([4,5]);c.stroke();c.setLineDash([]);let len=81*foreshorten;ellipse(c,x+len*Math.sin(a),y-len*Math.cos(a),4.5,4.5,"#ba7950");}
 else{let a0=-Math.PI/2-.55,a1=-Math.PI/2+.55,rad=98;c.beginPath();c.arc(x,y,rad,a0,a1);c.strokeStyle="#9db9a7";c.lineWidth=2;c.stroke();let th=-Math.PI/2+a;ellipse(c,x+rad*Math.cos(th),y+rad*Math.sin(th),5,5,"#397e66");let end=flex.pump>=0?a1:a0,prev=end+(flex.pump>=0?-.13:.13);detailArrow(c,[x+rad*Math.cos(prev),y+rad*Math.sin(prev)],[x+rad*Math.cos(end),y+rad*Math.sin(end)],"#397e66")}
}

function kneePanelGeometry(l,kind,i){
 const floor=i===0?350:530,x=929,sc=1.78;
 const lateral=kind==="supineKneeSway"||kind==="supineButterfly";
 const project=([a,b,h])=>[x+(b-46)*sc+(lateral?(a-l.hip[0])*.32:0),floor-h*sc];
 return {floor,a:project(l.hip),b:project(l.knee),d:project(l.ank)};
}
function kneeDetail(c,m,s){
 for(let i=0;i<2;i++){
 let l=m.legs[i],{floor,a,b,d}=kneePanelGeometry(l,s.exercise,i),moving=s.exercise==="supineKneeChest"||s.exercise==="supineHeelSlide"?m.active===i:true,top=i===0?199:379;
 rect(c,835,top,395,170,12,moving?"#eaf3ec":"#f4f6f3","#d6e5d8");
 txt(c,i===0?"दायां पैर":"बायां पैर",850,top+23,17,"#254f3a","bold","left");txt(c,moving?"अभ्यास":"स्थिर",1212,top+23,14,moving?"#397e66":"#687b72","bold","right");
 line(c,[849,floor],[1215,floor],"#a2b7a9",2);
 let g=skinGradient(c,(b[0]+d[0])/2,(b[1]+d[1])/2,32,18);
 rect(c,a[0]-21,a[1]-17,31,17,5,"#334155","#263547");
 taperedLimb(c,a,b,13,9,"#334155","#263547");ellipse(c,b[0],b[1],8.2,8.2,g);taperedLimb(c,b,d,9,5.5,g);
 if(l.ank[2]<.01){c.save();c.translate(d[0],d[1]-6);c.beginPath();c.moveTo(-8,0);c.quadraticCurveTo(-10,-9,-3,-12);c.quadraticCurveTo(5,-13,8,-7);c.lineTo(19,-5);c.quadraticCurveTo(26,-4,24,4);c.lineTo(-7,5);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle="#ad795d";c.lineWidth=1;c.stroke();c.restore()}
 else ankleFoot(c,d[0],d[1],Math.PI/2,l.side,.36);
 ellipse(c,b[0],b[1],4.2,4.2,"#397e66");ellipse(c,b[0],b[1],1.4,1.4,"#fff");
 }
}

function supineMotion(c,s,t){let r=t-s.start,m=supineState(s.exercise,r),ankle=s.exercise==="supineAnkle"||s.exercise==="supinePump";exercisePanel(c,30,145,770,440);exercisePanel(c,820,145,425,440);
 txt(c,ankle?"ऊपर से दृश्य":"ऊपर से तिरछा दृश्य",415,182,22,"#254f3a","bold");polishedSupine(c,m,t);
 txt(c,ankle?"टखने की गति · बगल से":"घुटने की गति · अलग-अलग",1032,182,22,"#254f3a","bold");
 if(ankle){for(let [i,y] of [[0,339],[1,505]]){let l=m.legs[i];txt(c,i===0?"दायां पैर":"बायां पैर",885,y-105,15,"#496957","bold");ankleProfile(c,1030,y,l,l.side,s.exercise==="supineAnkle",r);}
 txt(c,s.exercise==="supineAnkle"?(r<20?"एक दिशा":"विपरीत दिशा"):(m.legs[0].pump<0?"पंजे अपनी ओर":"पंजे दूर"),1032,558,19,"#254f3a","bold")}
 else{kneeDetail(c,m,s);txt(c,"हरा बिंदु = घुटने का जोड़",1032,570,15,"#496957")}

 return {"supineAnkle":r<20?"टखने छोटे गोले में घुमाएं":"अब विपरीत दिशा में घुमाएं","supinePump":"पंजे अपनी ओर · फिर दूर","supineHeelSlide":"एड़ी सरकाएं · घुटना मोड़ें और सीधा करें","supineKneeChest":"एक घुटना सहज अपनी ओर लाएं","supineKneeSway":"दोनों घुटने धीरे दाएं और बाएं","supineButterfly":"तलवे साथ · घुटने सहज खोलें और पास लाएं"}[s.exercise];
}
function shavaState(s,t){let r=t-s.start,ph=(s.phases||[]).find(p=>r>=p.at&&r<p.at+p.duration);return {r,action:ph?.action||s.meditationPhase||"settle",local:ph?r-ph.at:r}}
function imaginedMorning(c,x,y,w,h,r,dawn=null){c.save();c.translate(x,y);let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,dawn?.sky[0]||"#d2edf4");g.addColorStop(.6,dawn?.sky[1]||"#fff0c8");g.addColorStop(1,dawn?.sky[2]||"#b2cfaa");rect(c,0,0,w,h,15,g);if(!dawn||dawn.visible){let radius=Math.min(32,h*.11);ellipse(c,w*.73,dawn?h*clamp(dawn.y/720,.15,.8):h*.52-20*clamp(r/65,0,1),radius,radius,dawn?.sun||"#f4cc75");}for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,h*.65+i*15);for(let xx=0;xx<=w;xx+=10)c.lineTo(xx,h*.65+i*15+Math.sin(xx/55+i)*20);c.lineTo(w,h);c.lineTo(0,h);c.fillStyle=["#a7c8a6","#82af94","#67947e"][i];c.fill()}for(let i=0;i<3;i++){let xx=45+i*65;rect(c,xx,h*.55,9,65,3,"#80634a");ellipse(c,xx+4,h*.54,24,31,"#649775")}c.restore()}

function recoveryState(local){
 const frames=[
  {t:0,h:[0,-38],lean:-90,feet:[[137,-9],[137,-9]],hands:[[-45,-12],[-35,-12]],roll:0},
  {t:4,h:[0,-38],lean:-90,feet:[[137,-9],[137,-9]],hands:[[-45,-12],[-35,-12]],roll:0},
  {t:8,h:[0,-38],lean:-90,feet:[[76,-9],[82,-9]],hands:[[-65,-13],[-50,-13]],roll:1},
  {t:11,h:[0,-35],lean:-69,feet:[[75,-9],[81,-9]],hands:[[-82,-9],[-54,-9]],roll:1},
  {t:15,h:[0,-30],lean:-35,feet:[[75,-9],[81,-9]],hands:[[-82,-9],[-54,-9]],roll:1},
  {t:18,h:[0,-23],lean:-5,feet:[[77,-9],[85,-9]],hands:[[32,-75],[46,-70]],roll:1},
  {t:23,h:[0,-23],lean:-5,feet:[[77,-9],[85,-9]],hands:[[32,-75],[46,-70]],roll:1},
  {t:27,h:[-22,-53],lean:54,feet:[[28,-9],[39,-9]],hands:[[85,-35],[98,-35]],roll:1},
  {t:31,h:[-10,-82],lean:34,feet:[[28,-9],[39,-9]],hands:[[101,-125],[112,-125]],roll:1},
  {t:35,h:[33,-152],lean:0,feet:[[28,-9],[39,-9]],hands:[[48,-155],[62,-155]],roll:1},
  {t:37,h:[33,-152],lean:0,feet:[[28,-9],[39,-9]],hands:[[62,-219],[74,-219]],roll:1},
  {t:40,h:[33,-152],lean:0,feet:[[28,-9],[39,-9]],hands:[[62,-219],[74,-219]],roll:1}
 ];
 let r=clamp(local,0,40),i=0;while(i<frames.length-2&&r>=frames[i+1].t)i++;
 let a=frames[i],b=frames[i+1],q=ease(clamp((r-a.t)/(b.t-a.t),0,1)),v=(p,z)=>p.map((x,j)=>mix(x,z[j],q));
 let h=v(a.h,b.h),lean=mix(a.lean,b.lean,q),theta=lean*Math.PI/180;
 for(let j=0;j<2;j++){let ank=v(a.feet[j],b.feet[j]);for(let z=0;z<80;z++){let L=ik([h[0]+(j?5:-5),h[1]],ank,72,72,1);if(L.joint[1]<=-7)break;h[1]-=.7;}}
 let n=[h[0]+128*Math.sin(theta),h[1]-128*Math.cos(theta)],head=[n[0]+48*Math.sin(theta),n[1]-48*Math.cos(theta)],roll=mix(a.roll,b.roll,q);
 const limbs=[];for(let j=0;j<2;j++){
  let root=[h[0]+(j?5:-5),h[1]],sh=[n[0]+(j?5:-5),n[1]+3],ank=v(a.feet[j],b.feet[j]),hand=v(a.hands[j],b.hands[j]);
  // Equal-length segments, fixed support targets; choose the knee bend
  // toward the raised/forward side. Clamp all targets inside reach.
  let L=ik(root,ank,72,72,1),A=ik(sh,hand,65,65,1);
  limbs.push({root,sh,knee:L.joint,ank:L.end,el:A.joint,hand:A.end,far:j===1});
 }
 return {r,h,n,head,theta,roll,limbs,phase:r<4?0:r<11?1:r<18?2:r<23?3:r<31?4:r<35?5:6};
}
function recoveryFigure(c,m,t){
 let {h,n,head,theta,roll}=m;const colFar="#b98669",sc=.83;
 // One continuous mat, floor and body scale for all phases.
 rect(c,168,543,820,13,6,"#51857a");line(c,[150,556],[1100,556],"#a4b8a7",2);
 c.save();c.translate(640,543);c.scale(sc,sc);
 // Depth separation of anatomical limbs during the roll. Visible both
 // before and after the roll, even at equal sagittal coordinates.
 const sep=mix(22,11,roll);
 function P(p,far){return [p[0]+(far?sep:-sep)*.40,p[1]+(far?-sep*.42:sep*.30)*clamp((-p[1]-10)/30,0,1)]}
 function leg(l){let far=l.far,a=P(l.root,far),b=P(l.knee,far),d=P(l.ank,far),g=far?colFar:skinGradient(c,b[0],b[1],20,45);
  taperedLimb(c,a,b,17,11,far?"#263547":shorts,"#263547");taperedLimb(c,b,d,10.5,6,g);ellipse(c,b[0],b[1],8,8,g);
  // Bare foot points forward, attached at the ankle, sole kept at floor.
  c.save();c.translate(...d);let tilt=clamp((d[1]+10)/100,-.6,0);c.rotate(tilt);let fg=far?colFar:skinGradient(c,12,0,20,12);c.beginPath();c.moveTo(-8,4);c.quadraticCurveTo(-12,-6,-4,-10);c.quadraticCurveTo(5,-11,8,-5);c.lineTo(21,-4);c.quadraticCurveTo(28,-2,25,4);c.quadraticCurveTo(10,8,-8,4);c.closePath();c.fillStyle=fg;c.fill();c.strokeStyle="#ad795d";c.lineWidth=1;c.stroke();c.restore();
 }
 function arm(l){let a=P(l.sh,l.far),b=P(l.el,l.far),d=P(l.hand,l.far),g=l.far?colFar:skinGradient(c,b[0],b[1],20,40);
 taperedLimb(c,a,b,10.5,7.5,g);taperedLimb(c,b,d,7.5,5,g);drawHand(c,d,handAngle(b,d),m.phase===0?"relaxed":"open",l.far?-1:1,l.far?colFar:skin,.12,.76)}
 leg(m.limbs[1]);arm(m.limbs[1]);leg(m.limbs[0]);
 // A tapered continuous shirt and visible neck, aligned with torso.
 c.save();c.translate(...n);c.rotate(theta);let g=c.createLinearGradient(-31,0,31,0);g.addColorStop(0,"#08658f");g.addColorStop(.5,"#269ac2");g.addColorStop(1,"#075e88");
 rect(c,-10,-15,20,24,7,skin);
 c.beginPath();c.moveTo(-13,-4);c.quadraticCurveTo(-34,-4,-34,24);c.lineTo(-26,109);c.lineTo(-27,132);c.quadraticCurveTo(0,142,27,132);c.lineTo(26,109);c.lineTo(34,24);c.quadraticCurveTo(34,-4,13,-4);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle="#075b80";c.lineWidth=1;c.stroke();txt(c,"Champuter",0,59,10,"white","bold");c.restore();
 // Head faces upward when supine; then rolls toward viewer and turns
 // forward with the torso. Never rotate it independently upside-down.
 c.save();c.translate(...head);c.scale(.77,.77);
 if(m.r<4)profileHead(c,[0,0],theta,"rest",t,false);else if(m.r<11)drawHead(c,[0,0],theta,"",t,false,mix(.8,0,roll),0);else if(m.r<37)profileHead(c,[0,0],theta,"",t,false);else drawHead(c,[0,0],0,"",t,false);
 c.restore();arm(m.limbs[0]);c.restore();
}
function recoveryStage(c,k,t){
 exercisePanel(c,110,145,1060,440);
 let m=recoveryState(k.local*(k.transition?1.2:1)),names=["श्वास सहज · उंगलियां हिलाएं","घुटने मोड़ें · करवट लें","हाथ जमीन पर रखें और बैठें","शांति से बैठें","पैर पास लाएं और उकड़ू बैठें","सीधे खड़े हों","ताजगी और ऊर्जा के साथ दिन शुरू करें"];
 let name=names[m.phase];txt(c,name,640,181,25,"#254f3a","bold");
 recoveryFigure(c,m,t);
 // Highlight the current step, leaving room around the full-body view.
 let steps=["जागें","करवट","बैठें","ठहरें","उकड़ू","उठें","तैयार"];
 for(let i=0;i<steps.length;i++){let x=158+i*139;rect(c,x,203,128,31,8,i===m.phase?"#397e66":"#e5eee5");txt(c,steps[i],x+64,224,16,i===m.phase?"white":"#496957","bold")}
 return name;
}

function guidedRest(c,s,t){let k=shavaState(s,t),label="";
 if(k.action==="rise")return recoveryStage(c,{...k,transition:s.transitionRecovery===true},t);if(k.action==="gradualRecovery"){
 if(k.local>=18){let p=blend(seated,seated,0),a=ease(clamp((k.local-18)/2,0,1));for(let sign of [-1,1]){let root=[sign*37,p.n[1]],goal=[sign*4,p.n[1]+37],arm=ik(root,[mix(sign*75,goal[0],a),mix(-43,goal[1],a)],65,65,sign);p[sign<0?"le":"re"]=arm.joint;p[sign<0?"lw":"rw"]=arm.end;p.contactHands=p.contactHands||{};p.contactHands[sign]={angle:smoothAngle(handAngle(arm.joint,arm.end),Math.PI,a),mode:a>.6?"prayer":"softOpen"}}rect(c,350,590,580,25,12,"#4c8179");figure(c,p,s,t,false);return "नमस्कार · एक नई शुरुआत";}
 exercisePanel(c,110,145,1060,440);recoveryFigure(c,recoveryState(Math.min(18,k.local)),t);return "करवट लें · फिर बैठें";}if(["goalSelection","visualization","resolveAndSilence"].includes(k.action)){imaginedMorning(c,110,150,1060,420,k.local,sunriseState(s,t));rect(c,270,270,740,140,20,"#ffffffe8");txt(c,k.action==="goalSelection"?"आज मैं क्या हासिल करूंगा?":k.action==="visualization"?"अपने लक्ष्य की ओर पहला कदम":"आज का संकल्प",640,331,35,"#254f3a","bold");txt(c,k.action==="goalSelection"?"एक या दो महत्वपूर्ण लक्ष्य चुनें":k.action==="visualization"?"शांत मन से काम पूरा करने की कल्पना करें":"एक सार्थक कदम · धैर्य और आत्मविश्वास",640,380,22,"#254f3a");return "शांत ध्यान · आज का लक्ष्य";}
 polishedSupine(c,supineState("rest",0),t,{x:38,y:240,w:720,h:276});exercisePanel(c,775,145,470,440);
 let title={settle:"शांत होकर लेटें",breath:"आती-जाती श्वास",body:"पूरे शरीर का विश्राम",imagine:"एक सुंदर सुबह की कल्पना",gratitude:"आभार और आत्मविश्वास"}[k.action]||"शांति";txt(c,title,1010,193,23,"#254f3a","bold");
 if(k.action==="imagine"||k.action==="gratitude"){imaginedMorning(c,800,220,420,255,k.local,sunriseState(s,t));txt(c,k.action==="imagine"?"आने वाले दिन को सहजता से देखें":"आज के लिए एक सुंदर संकल्प",1010,520,21,"#254f3a","bold");label=k.action==="imagine"?"शांत सुबह · आने वाला सुंदर दिन":"आभार महसूस करें · आत्मविश्वास रखें"}
 else if(k.action==="body"){for(let i=0;i<5;i++){let y=240+i*55,active=Math.min(4,Math.floor(k.local/(s.duration/5)));rect(c,815,y,390,43,9,i<=active?"#c8e1d2":"#edf4ed");txt(c,["पैर और घुटने","कूल्हे और पीठ","पेट और छाती","हाथ और कंधे","चेहरा और सिर"][i],1010,y+28,20,"#254f3a",i===active?"bold":"normal")}label="एक-एक अंग को ढीला छोड़ें"}
 else{let q=(1-Math.cos(k.local*2*Math.PI/6))/2;ellipse(c,1010,345,64+34*q,64+34*q,"#cce4d7");ellipse(c,1010,345,40+20*q,40+20*q,"#7daf99");txt(c,"सहज श्वास",1010,352,19,"#214e3e","bold");txt(c,"अपनी श्वास की सुंदर लय",1010,510,19,"#254f3a");label=k.action==="breath"?"श्वास अंदर आती है · बाहर जाती है":"शरीर को आराम दें · आंखें सहज बंद"}
 return label;
}
function seatedAnkleStage(c,s,t){let r=t-s.start,a=(r<15?r:30-r)*Math.PI/2;exercisePanel(c,120,150,1040,440);for(let [i,x] of [[0,420],[1,860]]){txt(c,i===0?"दायां टखना":"बायां टखना",x,200,25,"#254f3a","bold");toeShape(c,x+18*Math.sin(a),375+12*Math.cos(a),.35*Math.sin(a),"toeSpread",0,i===0?1:-1,2.4);}return r<15?"टखने छोटे गोले":"विपरीत दिशा";}
function floorSidePanel(c,m,k,r){
 const X=870,Y=505,S=1.62,active=m.active,leg=m.legs[active],off=k?0:7*wave(r,6);
 const point=([a,b,z])=>[X+(b-46)*S,Y-z*S-11],a=point(leg.hip),b=point(leg.knee),d=point(leg.ank);
 exercisePanel(c,820,145,425,440);
 txt(c,k?"जांघ का खिंचाव · बगल से":"कमर की हल्की गति · बगल से",1032,181,20,"#254f3a","bold");
 line(c,[844,Y],[1217,Y],"#9bb8a8",4);
 if(k){
   rect(c,842,Y-46,52,33,12,shirt);taperedLimb(c,a,b,16,10,shorts,"#263547");
   ellipse(c,b[0],b[1],10,10,skin);taperedLimb(c,b,d,10,6,skin);ankleFoot(c,d[0],d[1],.95,leg.side,.48);
   txt(c,active===0?"दायां पैर":"बायां पैर",1032,226,22,"#397e66","bold");
   txt(c,"दूसरा पैर आराम से नीचे",1032,559,17,"#496957");
 }else{
   // Small lumbar curve changes while feet and knees remain stationary.
   let hip=[1033,Y-36],sh=[894,Y-44],kn=[1110,Y-139],ft=[1175,Y-13],q=wave(r,6);
   profileHead(c,[866,Y-41],-Math.PI/2,"rest",r,false);
   c.beginPath();c.moveTo(sh[0],sh[1]-17);c.quadraticCurveTo(961,Y-64+off,hip[0],hip[1]-15);
   c.lineTo(hip[0]+9,hip[1]+15);c.quadraticCurveTo(961,Y-14+off,sh[0],sh[1]+16);c.closePath();c.fillStyle=shirt;c.fill();
   taperedLimb(c,hip,kn,18,11,shorts,"#263547");taperedLimb(c,kn,ft,11,7,skin);ellipse(c,...kn,10,10,skin);rect(c,ft[0]-6,Y-13,30,12,6,skin);
   line(c,[962,Y-78],[962,Y-62+off],"#397e66",3);ellipse(c,962,Y-62+off,4,4,"#397e66");
   txt(c,q>.5?"कमर हल्की सतह की ओर":"सामान्य स्थिति",1032,228,21,"#397e66","bold");
   txt(c,"घुटने और पैर स्थिर",1032,559,17,"#496957");
 }
}
function newFloorStage(c,s,t){
 let r=t-s.start,k=s.exercise==="hamstringStretch",m=supineState(k?"rest":"supineKneeSway",0);
 m.active=Math.floor(r/30)%2;
 if(k){let u=r%30,a=.85*ease(clamp(u/3,0,1))*ease(clamp((30-u)/3,0,1));let l=m.legs[m.active];l.knee=[l.hip[0],46+65*Math.cos(a),65*Math.sin(a)];l.ank=[l.hip[0],46+130*Math.cos(a),130*Math.sin(a)];}
 exercisePanel(c,30,145,770,440);
 txt(c,"ऊपर से दृश्य",415,182,22,"#254f3a","bold");polishedSupine(c,m,t);
 floorSidePanel(c,m,k,r);
 return k?"जांघ के पीछे सहज खिंचाव":"कमर हल्की सतह की ओर · छोड़ें";
}
function detailedStage(c,s,t,speaking){let k=s.exercise,label=k.startsWith("face")?faceCloseup(c,s,t,speaking):k.startsWith("finger")||k==="wristFlexExtend"?handCloseup(c,s,t):k.startsWith("toe")?toeCloseup(c,s,t):k==="seatedAnkleCircle"?seatedAnkleStage(c,s,t):k==="hamstringStretch"||k==="pelvicTilt"?newFloorStage(c,s,t):k.startsWith("supine")?supineMotion(c,s,t):guidedRest(c,s,t);if(k==="faceJaw")label="जबड़ा धीरे खोलें · बंद करें";if(k==="fingerLift")label="एक एक उंगली उठाएं";if(k==="wristFlexExtend")label="कलाइयां ऊपर · नीचे";timer(c,t);txt(c,s.title,780,68,30,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,110,637,1060,58,19,"#fffffff0");txt(c,label,640,675,25,"#254f3a","bold");}


// Heel/toe raises use a shared foot-contact model. Ground contact is a
// pivot, never a translation of the entire body and both shoes together.
function raiseState(s,t){
 const r=clamp(t-s.start,0,s.duration),warm=s.exercise==="ankleHeelWarmup"||s.title==="टखने और एड़ियां",toe=s.exercise==="toeRaise"||warm&&r>=30;
 const local=warm&&toe?r-30:r,u=local%6;
 // 1.75s rise, .75s hold, 1.75s lower, 1.75s rest.
 let amount=u<1.75?ease(u/1.75):u<2.5?1:u<4.25?1-ease((u-2.5)/1.75):0;
 let angle=(toe?-.27:.48)*amount,pivot=toe?[-52,0]:[0,0];
 const rotate=([x,y])=>[pivot[0]+(x-pivot[0])*Math.cos(angle)-(y-pivot[1])*Math.sin(angle),pivot[1]+(x-pivot[0])*Math.sin(angle)+(y-pivot[1])*Math.cos(angle)];
 const ankle=rotate([-38,-20]),heel=rotate([-52,0]),ball=rotate([0,0]);
 // Keep leg lengths invariant, knees soft but nearly extended; rise
 // follows the ankle. A small forward lean is enough to reach support.
 const knee=[ankle[0]+3,ankle[1]-Math.sqrt(68*68-9)],hip=[knee[0]-3,knee[1]-Math.sqrt(68*68-9)];
 const neck=[hip[0]+7,hip[1]-135],head=[neck[0]+1,neck[1]-57];
 const phase=u<1.75?"rise":u<2.5?"hold":u<4.25?"lower":"rest";
 return {toe,amount,angle,pivot,rotate,ankle,heel,ball,knee,hip,neck,head,phase,count:Math.min(Math.ceil((toe?30:s.duration)/6),Math.floor(local/6)+1),local};
}
function raiseFoot(c,m,far=false){
 // Shoe sole endpoints are the exact heel/forefoot contacts. When doing
 // heel raises a flexible toe box remains flat; the rear shoe rotates.
 c.save();c.translate(...m.pivot);c.rotate(m.angle);c.translate(-m.pivot[0],-m.pivot[1]);
 let g=c.createLinearGradient(-25,-25,-25,0);g.addColorStop(0,far?"#4a6071":"#526a7b");g.addColorStop(1,"#263547");
 c.beginPath();c.moveTo(-52,0);c.quadraticCurveTo(-58,-8,-50,-18);c.lineTo(-42,-24);c.quadraticCurveTo(-29,-27,-23,-14);c.quadraticCurveTo(-11,-12,0,-8);
 if(m.toe){c.quadraticCurveTo(14,-9,15,-3);c.lineTo(14,0)}else c.lineTo(0,0);
 c.closePath();c.fillStyle=g;c.fill();c.strokeStyle="#263547";c.lineWidth=1;c.stroke();
 line(c,[-51,-2],[m.toe?13:0,-2],"#a4b4b9",2);
 line(c,[-25,-14],[-14,-11],"#d2e0df",2);c.restore();
 if(!m.toe){c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(16,-9,16,-2);c.lineTo(15,0);c.lineTo(0,0);c.closePath();c.fillStyle=far?"#3c5161":"#3c5364";c.fill();line(c,[1,-1],[15,-1],"#a4b4b9",2)}
}
function raiseLeg(c,m,far=false){
 let g=skinGradient(c,m.ankle[0],m.knee[1],22,65);
 taperedLimb(c,m.hip,m.knee,18,12,far?"#263547":shorts,"#263547");
 taperedLimb(c,m.knee,m.ankle,11.5,6.2,g);ellipse(c,...m.knee,9,9,g);
 raiseFoot(c,m,far);
}
function raisedBody(c,m,t,speaking){
 c.save();c.translate(390,553);c.scale(.84,.84);
 // Rear leg offset on the floor, same motion and contact height.
 c.save();c.translate(-18,0);raiseLeg(c,m,true);c.restore();
 raiseLeg(c,m,false);
 const h=m.hip,n=m.neck,head=m.head,sg=c.createLinearGradient(h[0]-34,0,h[0]+34,0);sg.addColorStop(0,"#075f89");sg.addColorStop(.5,"#168ab8");sg.addColorStop(1,"#08688f");
 const root=[n[0]+10,n[1]+8],hand=[h[0]+17+12*m.amount,h[1]+3],arm=ik(root,hand,65,65,1),g=skinGradient(c,20,-220,45,70);
 taperedLimb(c,[root[0]-8,root[1]], [arm.joint[0]-7,arm.joint[1]+4],10,7,"#bd8e73");taperedLimb(c,[arm.joint[0]-7,arm.joint[1]+4],[hand[0]-8,hand[1]],7,4.7,"#bd8e73");
 c.beginPath();c.moveTo(n[0]-15,n[1]-9);c.quadraticCurveTo(n[0]-37,n[1]-6,n[0]-31,n[1]+35);c.lineTo(h[0]-25,h[1]+8);c.quadraticCurveTo(h[0],h[1]+14,h[0]+26,h[1]+8);c.lineTo(n[0]+28,n[1]+34);c.quadraticCurveTo(n[0]+32,n[1]+1,n[0]+14,n[1]-9);c.closePath();c.fillStyle=sg;c.fill();c.strokeStyle="#075c7e";c.lineWidth=1;c.stroke();txt(c,"Champuter",n[0]-1,n[1]+64,9,"white","bold");
 profileHead(c,head,0,"",t,speaking);
 taperedLimb(c,root,arm.joint,11,7.5,g);taperedLimb(c,arm.joint,arm.end,7.5,5,g);drawHand(c,arm.end,handAngle(arm.joint,arm.end),"relaxed",1,skin,.15,.8);
 c.restore();
}
function raiseStage(c,s,t,speaking){
 let m=raiseState(s,t),title=m.toe?"पंजे उठाना":"एड़ियां उठाना";
 exercisePanel(c,30,145,770,440);exercisePanel(c,820,145,425,440);
 txt(c,"बगल से पूरा शरीर",415,181,22,"#254f3a","bold");rect(c,65,549,700,8,4,"#688b7b");
 ellipse(c,370,558,125,8,"#37584920");raisedBody(c,m,t,speaking);
 txt(c,"स्वाभाविक संतुलन",535,371,17,"#496957","bold");
 txt(c,"पैर का पास से दृश्य",1032,181,22,"#254f3a","bold");
 let x=1085,y=435,sc=2.45;line(c,[845,y],[1220,y],"#769688",3);
 c.save();c.translate(x,y);c.scale(sc,sc);
 let g=skinGradient(c,m.ankle[0],m.ankle[1]-23,22,50);
 taperedLimb(c,[m.ankle[0]+3,m.ankle[1]-64],m.ankle,12,6.2,g);
 raiseFoot(c,m);ellipse(c,...m.ankle,3.4,3.4,"#397e66");ellipse(c,...m.pivot,2.6,2.6,"#d58b45");
 c.restore();
 const contact=[x+m.pivot[0]*sc,y],moving=m.toe?m.ball:m.heel,xx=x+moving[0]*sc,yy=y+moving[1]*sc;
 line(c,[xx-8,yy],[xx-8,y],"#ba7950",2);if(Math.abs(yy-y)>5)detailArrow(c,[xx-16,y],[xx-16,yy],"#ba7950");
 ellipse(c,contact[0],contact[1],5,5,"#d58b45");
 txt(c,m.toe?"एड़ी जमीन पर":"पंजा जमीन पर",1032,475,20,"#254f3a","bold");
 let status={rise:m.toe?"पंजे धीरे उठाएं":"एड़ियां धीरे उठाएं",hold:"थोड़ी देर स्थिर रहें",lower:"धीरे नीचे रखें",rest:"सहज विश्राम"}[m.phase];
 txt(c,status,1032,515,19,"#496957");if(s.display?.repetitionCounter!==false)txt(c,"दोहराव "+m.count,1032,550,18,"#254f3a","bold");
 timer(c,t);txt(c,s.title,780,68,33,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,110,637,1060,58,19,"#fffffff0");txt(c,status+" · घुटने सहज · शरीर सीधा",640,675,26,"#254f3a","bold");
}

// Shared current Champuter resting pose for the Yoga Nidra studio.
window.drawChamputerResting=function(c,t,box){polishedSupine(c,supineState("rest",0),t,box)};

// Focus anchors share the exact projection and anatomical geometry used
// by polishedSupine. Anatomical right is below the screen centre.
window.champuterRestFocus=function(box,key){
 let sc=Math.min(box.w/465,box.h/190),cx=box.x+box.w*.47,cy=box.y+box.h*.5;
 let B=(a,b,rx,ry)=>[cx+b*sc,cy-a*sc,rx*sc,ry*sc];
 let fixed={wholeBody:[0,13,190,85],head:[0,-144,40,36],crown:[0,-178,14,22],forehead:[0,-162,13,23],brows:[0,-155,8,24],eyes:[0,-143,9,25],ears:[0,-142,13,37],cheeks:[0,-132,12,24],nose:[0,-135,10,10],lips:[0,-122,7,12],jaw:[0,-116,10,24],tongue:[0,-122,7,12],neck:[0,-110,15,15],throat:[0,-108,12,14],chest:[0,-68,36,37],abdomen:[0,-18,30,31],torso:[0,-33,70,40],back:[0,-30,74,40],lowerBack:[0,15,28,33],upperBack:[0,-70,38,40],bothHands:[0,29,23,84],bothLegs:[0,116,77,36],bothArms:[0,-35,61,82]};
 if(fixed[key])return B(...fixed[key]);
 let side=key.startsWith("right")?-1:key.startsWith("left")?1:0;if(!side)return null;let k=key.slice(side<0?5:4);
 let map={Shoulder:[37,-90,15,16],UpperArm:[48,-62,30,12],Elbow:[59,-35,11,11],Forearm:[64,-10,27,9],Wrist:[69,16,10,8],Palm:[72,24,15,12],Hand:[72,26,25,15],Armpit:[37,-65,13,12],Waist:[32,0,22,12],Hip:[25,46,16,17],Thigh:[25,79,35,18],Knee:[25,111,12,13],Calf:[25,143,35,12],Ankle:[25,176,10,10],Heel:[25,176,8,8],Foot:[25,191,20,13],Toes:[25,199,10,13],Leg:[25,125,80,19],Arm:[57,-30,61,23]};
 let digits=["Index","Middle","Ring","Little"],idx=digits.indexOf(k);
 if(k==="Thumb"||idx>=0){
  const a=[cx-35*sc,cy-side*59*sc],w=[cx+16*sc,cy-side*69*sc],ang=handAngle(a,w),g=handGeometry("relaxed",side,.16),q=k==="Thumb"?g.thumb[2]:g.fingers[idx][2],scale=.92*sc/1.55;
  let d=localToWorld(q.map(x=>x*scale),w,ang);return [...d,7*sc,7*sc];
 }
 if(k.startsWith("Toe")&&k!=="Toes"){let i=Number(k.slice(3))-1;if(i>=0&&i<5){let a=-17+i*8.7,b=-55+i*2.6-[22,19,16,13,10][i],q=.52*sc/1.55;return [cx+176*sc-b*q,cy-side*25*sc+a*side*q,5*sc,5*sc]}}
 if(map[k]){let [a,b,rx,ry]=map[k];return B(side*a,b,rx,ry)}return null;
};
window.drawChamputerNidraAwake=function(c,t,progress){
 // Reuse the current unassisted recovery rig, stopping at the seated
 // stage. No chair, support rail or standing instruction in Yoga Nidra.
 recoveryFigure(c,recoveryState(clamp(progress,0,1)*18),t);
};

// JSON-controlled original scenery, shared by single and mirrored views.
// All scenery is drawn procedurally; no external image or font dependency.
const yogaBackgrounds={
 sunrise:{sky:["#a9dff4","#fff1c5","#d6ecc9"],hills:["#d2e6a9","#a7d3a2","#85b68d"],sun:"#ffd27b",water:false,flowers:true,clouds:true},
 garden:{sky:["#b8e7fa","#fff9df","#d9edce"],hills:["#d7e9b3","#acd6a0","#8cbd83"],sun:"#ffdf92",water:false,flowers:true,clouds:true},
 meadow:{sky:["#a7d9f5","#fef5d2","#d1e9b0"],hills:["#c6e1a7","#99c98f","#78ad81"],sun:"#ffe19b",water:false,flowers:true,clouds:true},
 riverside:{sky:["#b6e6f6","#fff3d6","#d5e9ce"],hills:["#d4e7b6","#b2d3af","#8eb6a0"],sun:"#ffd990",water:true,flowers:false,clouds:true},
 golden:{sky:["#c0e0f2","#ffe8b2","#e0edc7"],hills:["#dce9b8","#b1d2a5","#8ab59a"],sun:"#ffcc72",water:true,flowers:false,clouds:true}
};
// Master-clock sunrise: one continuous sky and sun across every exercise.
function dawnColor(a,b,k){
 return "#"+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).toString(16).padStart(2,"0")).join("");
}
function dawnPalette(q){
 // Continuous light interpolation across the whole hour, not a per-scene
 // background switch. Colors include land/water as well as the sky.
 const keys=[
 {p:0,sky:["#344963","#877f91","#b99283"],hills:["#647580","#506a6b","#405e58"],water:"#536e79",cloud:"#aab3c5",sun:"#f5ab64"},
 {p:1/6,sky:["#526b8a","#bc9296","#edbf9e"],hills:["#85968f","#678277","#567a66"],water:"#6b8d9a",cloud:"#c6c7d6",sun:"#ffb868"},
 {p:5/12,sky:["#799fc1","#efc5a6","#f7d9af"],hills:["#aab7a0","#88aa87","#709b78"],water:"#90c1ce",cloud:"#e8e1da",sun:"#ffd17f"},
 {p:2/3,sky:["#9bcde9","#f9e1bd","#e3ead0"],hills:["#c4d6a4","#a1c291","#82ac83"],water:"#abdbe2",cloud:"#f3f4ed",sun:"#ffdd88"},
 {p:1,sky:["#ade0f3","#f9f1d4","#e2efd1"],hills:["#d5e7b0","#b0d0a0","#90ba8c"],water:"#b5e0e6",cloud:"#ffffff",sun:"#ffe3a0"}];
 let i=0;while(i<keys.length-2&&q>=keys[i+1].p)i++;
 const A=keys[i],B=keys[i+1],k=ease(clamp((q-A.p)/(B.p-A.p),0,1));
 return {sky:A.sky.map((v,j)=>dawnColor(v,B.sky[j],k)),hills:A.hills.map((v,j)=>dawnColor(v,B.hills[j],k)),water:dawnColor(A.water,B.water,k),cloud:dawnColor(A.cloud,B.cloud,k),sun:dawnColor(A.sun,B.sun,k)};
}
function sunriseState(s,t){
 const b=s.background||{};if(b.mode!=="timedSunrise")return null;
 const d=Number.isFinite(s.sessionDuration)&&s.sessionDuration>0?s.sessionDuration:3600,p=clamp(t/d,0,1),cfg=b.sunrise||{},
 x=clamp(Number.isFinite(cfg.sunX)?cfg.sunX:330,120,1160),
 a=clamp(Number.isFinite(cfg.firstVisibleAt)?cfg.firstVisibleAt:d/6,1,d-2),
 z=clamp(Number.isFinite(cfg.fullyVisibleAt)?cfg.fullyVisibleAt:d/2,a+1,d-1);
 const horizon=440+Math.sin(x/190)*42,R=62,hidden=horizon+R+42,rim=horizon+R,full=horizon-R-10,final=clamp(Number.isFinite(cfg.endSunY)?cfg.endSunY:170,100,full);
 let y;
 // Start below the ridge and move continuously from darkness to dawn,
 // then from first rim to fully visible disk to the morning sky.
 if(t<a)y=mix(hidden,rim,clamp(t/a,0,1));
 else if(t<z)y=mix(rim,full,clamp((t-a)/(z-a),0,1));
 else y=mix(full,final,clamp((t-z)/(d-z),0,1));
 return {p,x,y,visible:y-R<horizon,horizon,R,...dawnPalette(p)};
}
function yogaScenery(c,s,t){
 const b=s.background||{},preset=yogaBackgrounds[typeof b==="string"?b:b.style],base=preset||{sky:["#e6f4ed","#f5e9ce","#a9c6a3"],hills:["#c3d8ba","#a9c8a5","#86aa86"],sun:"#f3ca81"},
 p={...base,...(typeof b==="object"?b:{}),...(b.mode==="timedSunrise"&&b.lockLandscape?{water:true,flowers:true,clouds:true}:{})};
 const dawn=sunriseState(s,t),sky=dawn?.sky||(Array.isArray(p.sky)&&p.sky.length===3?p.sky:base.sky),hills=dawn?.hills||(Array.isArray(p.hills)&&p.hills.length===3?p.hills:base.hills);
 let g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,sky[0]);g.addColorStop(.58,sky[1]);g.addColorStop(1,sky[2]);c.fillStyle=g;c.fillRect(0,0,1280,720);
 const sunY=dawn?dawn.y:Number.isFinite(p.sunY)?clamp(p.sunY,125,260):170;
 if(dawn){
  const glowY=Math.min(sunY,dawn.horizon),strength=.17+.23*Math.sin(Math.PI*dawn.p*.8),x=dawn.x;
  let glow=c.createRadialGradient(x,glowY,6,x,glowY,255);
  glow.addColorStop(0,"rgba(255,194,112,"+strength+")");glow.addColorStop(1,"rgba(255,230,175,0)");
  c.fillStyle=glow;c.fillRect(0,0,1280,640);
  // The horizon (drawn afterward) naturally occludes the rising disk.
  if(dawn.visible)ellipse(c,x,sunY,dawn.R,dawn.R,dawn.sun);
 }else{if(preset){for(let i=0;i<5;i++)ellipse(c,1080,sunY,110-i*9,110-i*9,"#ffe7a219");}ellipse(c,1080,sunY,62,62,p.sun||base.sun);}
 if(p.clouds){for(let i=0;i<3;i++){let x=110+i*390+12*Math.sin(t/200+i),y=155+i%2*42,cloud=dawn?dawn.cloud+"73":"#ffffff83";ellipse(c,x,y,58,12,cloud);ellipse(c,x-18,y-10,25,16,cloud);ellipse(c,x+14,y-6,32,15,cloud);}}
 if(b.lockLandscape&&dawn?.p>.06){let flight=(t%180)/180,alpha=.22*ease(clamp((flight-.05)/.1,0,1))*ease(clamp((.96-flight)/.1,0,1));if(alpha>.01){c.save();c.globalAlpha=alpha;for(let j=0;j<4;j++){let x=90+flight*1080-j*31,y=230-j*9+5*Math.sin(t/7+j),w=5+2*Math.sin(t*2.8+j);c.beginPath();c.moveTo(x-9,y-w);c.quadraticCurveTo(x-4,y+w,x,y);c.quadraticCurveTo(x+4,y+w,x+9,y-w);c.strokeStyle="#456b70";c.lineWidth=1.7;c.stroke();}c.restore();}}
 for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,440+i*35);for(let x=0;x<=1280;x+=20)c.lineTo(x,440+i*35+Math.sin(x/190+i*1.3)*42);c.lineTo(1280,720);c.lineTo(0,720);c.fillStyle=hills[i];c.fill()}
 if(p.water){c.beginPath();c.moveTo(0,470);c.bezierCurveTo(260,431,1010,516,1280,450);c.lineTo(1280,533);c.bezierCurveTo(950,567,300,486,0,550);c.closePath();c.fillStyle=dawn?.water||"#b5e0e6";c.fill();
  for(let i=0;i<12;i++){let x=(i*113+20)%1280,y=485+17*Math.sin(x/220),brightness=dawn?Math.round(mix(35,130,dawn.p)).toString(16).padStart(2,"0"):"99";line(c,[x,y],[x+35+5*Math.sin(t/8+i),y],"#f9fdfb"+brightness,2);}
  if(dawn&&dawn.visible){let k=ease(clamp((dawn.p-.16)/.5,0,1));for(let j=0;j<6;j++){let xx=dawn.x+Math.sin(j*2.1+t/25)*9,yy=491+j*6,ww=(36-j*4)*k;line(c,[xx-ww,yy],[xx+ww,yy],"#ffe2a35b",2);}}
 }
 if(p.flowers){for(let i=0;i<23;i++){let x=i<12?28+i*23:980+(i-12)*25,y=605+(i*37)%85,k=dawn?dawn.p:1,stem=dawnColor("#496b60","#57895f",k),f=dawnColor("#a7a4a0",["#fff0ad","#fff9e7","#f3a8a0"][i%3],k);let sway=2.5*Math.sin(t/4+i*.7);line(c,[x,y+13],[x+sway,y],stem,2);ellipse(c,x+sway,y,4,4,f);ellipse(c,x+sway,y,1.5,1.5,dawnColor("#8d7b51","#c68d39",k));}}
 ellipse(c,640,602,260,22,"#456e5538");
 // Keep the existing dark-green scene titles readable against the dark
 // predawn sky; the translucent backing fades away with the rising light.
 if(dawn){let opacity=.72*(1-ease(clamp(dawn.p/.66,0,1)));if(opacity>.015)rect(c,301,31,950,80,20,"rgba(242,246,240,"+opacity+")");}
}
// A true shoulder roll in the sagittal plane, with stable pelvis, feet and
// head. Both directions use whole cycles and ease into the neutral position.
function shoulderRollState(s,t){
 const r=clamp(t-s.start,0,s.duration),ph=s.phases?.find(p=>r>=p.at&&r<p.at+p.duration),half=s.duration/2;
 const backward=ph?["backward","reverse","back"].includes(ph.action):r>=half;
 const start=ph?.at??(backward?half:0),duration=ph?.duration??half,u=clamp(r-start,0,duration);
 const period=clamp(s.movementPlan?.cycleSeconds||5,3,8),reps=Math.max(1,Math.round(duration/period)),angle=2*Math.PI*reps*u/duration;
 // Sagittal depth and elevation: forward/up/back/down, reversed on cue.
 const dir=backward?-1:1,depth=dir*14*Math.sin(angle),lift=17*(1-Math.cos(angle))/2;
 return {r,backward,depth,lift,angle,dir,reps,count:Math.min(reps,Math.floor(reps*u/duration)),progress:u/duration,remaining:Math.max(0,duration-u)};
}
function shoulderRollStage(c,s,t,speaking){
 const m=shoulderRollState(s,t),yaw=.34,co=Math.cos(yaw),si=Math.sin(yaw),sc=1.16,cx=605,ground=594;
 // Three-quarter projection makes fore-aft shoulder displacement visible.
 const P=([x,y,z=0])=>[cx+sc*(x*co+z*si),ground+sc*(y+z*.19-x*si*.12)];
 const hip=[0,-138,0],neck=[0,-286,0],head=P([0,-345,0]),sh=[];
 rect(c,330,590,540,18,9,"#4c8179");ellipse(c,605,597,116,10,"#315c4930");
 for(const side of [-1,1]){
  const a=P([side*26,-139,0]),k=P([side*31,-71,0]),f=P([side*34,-6,0]),col=skinGradient(c,k[0],k[1],23,55);
  taperedLimb(c,a,k,18,12,shorts,"#263547");taperedLimb(c,k,f,11,7,col);ellipse(c,k[0],k[1],8,8,col);
  c.save();c.translate(...f);rect(c,-12,-5,34,12,5,"#263547");rect(c,-12,5,34,4,2,"#17263b");c.restore();
  // Shoulders roll as an actual joint origin. The arms retain fixed
  // lengths, and relaxed elbows follow rather than drive the movement.
  const root=[side*(42+2*Math.cos(m.angle)),-278-m.lift,m.depth],bend=.08+.055*Math.sin(m.angle),el=[root[0]+side*65*Math.sin(bend),root[1]+65*Math.cos(bend),root[2]+3],wr=[el[0]+side*64*Math.sin(.045),el[1]+64*Math.cos(.045),el[2]+5];
  sh.push({side,root:P(root),el:P(el),wr:P(wr)});
 }
 function arm(a,far){let g=far?"#bb896d":skinGradient(c,a.el[0],a.el[1],27,50);taperedLimb(c,a.root,a.el,11,8,g);taperedLimb(c,a.el,a.wr,8,5.5,g);ellipse(c,a.el[0],a.el[1],7,7,g);drawHand(c,a.wr,handAngle(a.el,a.wr),"relaxed",a.side,far?"#bb896d":skin,.14,.91)}
 arm(sh[1],true);
 // A shaped shirt with moving shoulder seams but an anchored waist/neck.
 const l=sh[0].root,rr=sh[1].root,n=P(neck),h=P(hip),left=P([-34,-140,0]),right=P([34,-140,0]);
 let g=c.createLinearGradient(l[0],n[1],rr[0],h[1]);g.addColorStop(0,"#08688f");g.addColorStop(.5,"#2599bc");g.addColorStop(1,"#075b84");
 c.beginPath();c.moveTo(n[0]-15,n[1]-4);c.quadraticCurveTo(l[0]+10,l[1]-9,l[0]-8,l[1]+7);c.quadraticCurveTo(l[0]-10,l[1]+24,left[0]-3,left[1]-9);c.lineTo(left[0],left[1]+12);c.quadraticCurveTo(h[0],h[1]+22,right[0],right[1]+12);c.lineTo(right[0]+3,right[1]-9);c.quadraticCurveTo(rr[0]+10,rr[1]+24,rr[0]+8,rr[1]+7);c.quadraticCurveTo(rr[0]-10,rr[1]-9,n[0]+15,n[1]-4);c.quadraticCurveTo(n[0],n[1]+13,n[0]-15,n[1]-4);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle="#075f83";c.lineWidth=1.4;c.stroke();
 txt(c,"Champuter",h[0],n[1]+75,15,"white","bold");
 drawHead(c,head,0,"",t,speaking,.16,0);arm(sh[0],false);
 // The side-view inset explicitly shows the circular path in depth.
 if(s.display?.detailGuide!==false){exercisePanel(c,887,235,350,323);txt(c,"कंधे की गोलाकार गति",1062,272,23,"#254f3a","bold");let x=1062,y=385,rx=64,ry=43,angle=m.angle;
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.strokeStyle="#a6c5ab";c.lineWidth=4;c.stroke();
 for(let i=0;i<2;i++){let a=angle+m.dir*(.45+i*Math.PI),b=a+m.dir*.35;let A=[x+rx*Math.sin(a),y+ry*Math.cos(a)],B=[x+rx*Math.sin(b),y+ry*Math.cos(b)];detailArrow(c,A,B,"#397e66")}
 let px=x+rx*m.dir*Math.sin(angle),py=y+ry*Math.cos(angle);ellipse(c,px,py,10,10,"#d18a41");txt(c,"ऊपर",x,y-62,15,"#496957");txt(c,"आगे",x+99,y+4,15,"#496957");txt(c,"पीछे",x-99,y+4,15,"#496957");
 txt(c,m.backward?"पीछे की ओर":"आगे की ओर",x,470,24,"#254f3a","bold");if(s.display?.repetitionCounter!==false)txt(c,"पूरे चक्र "+m.count+" / "+m.reps,x,501,18,"#496957");txt(c,"गर्दन स्थिर · हाथ ढीले",x,531,17,"#496957");}
 timer(c,t);txt(c,s.title,780,68,34,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,120,637,1040,58,19,"#fffffff0");txt(c,(m.backward?"कंधे पीछे घुमाएं":"कंधे आगे घुमाएं")+" · धीरे और सहज",640,675,27,"#254f3a","bold");
}
// Alternating supported low-step taps. The standing foot stays planted;
 // the lifted foot clears the edge before touching the step. No step-up.
function raisedFootMarchState(s,t){
 const r=clamp(t-s.start,0,s.duration),plan=s.movementPlan||{},prep=3,finish=3,active=Math.max(0,s.duration-prep-finish),period=6,n=Math.floor(active/period),u=clamp(r-prep,0,n*period),i=Math.max(0,Math.min(n-1,Math.floor(u/period))),v=u-i*period,side=i%2===0?0:1;
 const feet=[[-60,0],[-46,0]],base=feet[side]||feet[0],target=[35+(side?7:-7),-39],lift=-58;
 let state=r<prep?"prepare":u>=n*period?"rest":v<1?"lift":v<2?"forward":v<3.5?"tap":v<4.2?"clear":v<5?"return":"lower";
 if(state!=="prepare"&&state!=="rest"){
  const E=(a,b,q)=>mix(a,b,ease(clamp(q,0,1)));let x=base[0],y=0;
  if(v<1)y=E(0,lift,v);
  else if(v<2){x=E(base[0],target[0],v-1);y=lift;}
  else if(v<2.6){x=target[0];y=E(lift,target[1],(v-2)/.6);}
  else if(v<3.5){x=target[0];y=target[1];}
  else if(v<4.2){x=target[0];y=E(target[1],lift,(v-3.5)/.7);}
  else if(v<5){x=E(target[0],base[0],(v-4.2)/.8);y=lift;}
  else y=E(lift,0,v-5);
  feet[side]=[x,y];
 }
 const h=[-53,-141],lean=2,nk=neckAt(h,lean),hands=[[22,-203],[29,-203]],p=sideRig(h,lean,feet,hands,0,[-1,-1],"raisedFootMarch");
 const showHandSupport=plan.showHandSupport===true;
 if(!showHandSupport){
  // Contralateral arm swing follows foot elevation, returning to neutral
  // before changing sides. Fixed-length upper arms and forearms.
  const amount=state==="prepare"||state==="rest"?0:clamp(-feet[side][1]/58,0,1),roots=profileRoots(nk,h);
  for(let k=0;k<2;k++){const forward=k!==side,dir=forward?1:-1,sh=k===0?roots.shL:roots.shR;
   const angle=dir*23*amount,el=fromAngle(sh,ARM,angle),wr=fromAngle(el,ARM,angle+10+24*amount);
   if(k===0){p.le=el;p.lw=wr}else{p.re=el;p.rw=wr}
  }
 }
 return {p,feet,state,side,showHandSupport,count:Math.min(n,Math.floor(u/period)),total:n};
}
function raisedFootMarchStage(c,s,t,speaking){
 const m=raisedFootMarchState(s,t),side=m.side===0?"दायां":"बायां";
 rect(c,345,590,540,18,9,"#4c8179");
 // Low nonslip step; optional handrail only when explicitly requested.
 c.save();c.translate(640,590);c.scale(1.12,1.12);
 rect(c,9,-34,87,34,5,"#547b73","#355b55");rect(c,6,-35,94,9,4,"#91b3a0","#355b55");
 for(let x=13;x<94;x+=9)line(c,[x,-33],[x+3,-33],"#d4e5d6",1.5);
 if(m.showHandSupport){rect(c,100,-204,8,204,3,"#5b746c");rect(c,91,-5,29,5,2,"#405e55");line(c,[18,-204],[104,-204],"#56796a",8);}c.restore();
 figure(c,m.p,s,t,speaking);
 const names={prepare:m.showHandSupport?"सहारे के साथ तैयार":"सीधे खड़े हों · चलिए शुरू करें",lift:side+" घुटना धीरे उठाएं",forward:side+" पैर आगे ले जाएं",tap:side+" पैर हल्के से टिकाएं",clear:side+" पैर उठाएं",return:side+" पैर वापस लाएं",lower:side+" पैर जमीन पर रखें",rest:"दोनों पैर जमीन पर · आराम"};
 if(s.display?.detailGuide!==false){exercisePanel(c,875,230,350,325);txt(c,"बारी बारी से पैर रखें",1050,270,23,"#254f3a","bold");rect(c,930,315,240,72,10,"#e1eee2");txt(c,m.state==="prepare"||m.state==="rest"?"दोनों पैर जमीन पर":side+" पैर",1050,359,26,"#254f3a","bold");if(s.display?.repetitionCounter!==false)txt(c,"पूरे दोहराव "+m.count+" / "+m.total,1050,423,23,"#254f3a","bold");txt(c,m.showHandSupport?"स्थिर स्टेप · हाथों की लय":"नीचा, स्थिर स्टेप · सहज संतुलन",1050,475,18,"#496957");txt(c,"स्टेप छुएं · पैर वापस लाएं",1050,510,19,"#496957","bold");}
 timer(c,t);txt(c,s.title,780,68,32,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,120,637,1040,58,19,"#fffffff0");txt(c,names[m.state],640,675,27,"#254f3a","bold");
}
// Dedicated rear-facing resistance demonstration. Both palms are
// visible against the back of the skull, not the neck or across the chest.
// The exact same pose drives the full figure and the magnified guide.
function isRearNeck(s,t){
 if(s.exercise!=="neckResistance")return false;
 if(Number.isInteger(s.neckPhase))return s.neckPhase===3||s.neckPhase===7;
 if(s.title?.includes("पीछे"))return true;
 return s.neckPlan==="expanded"&&[3,7].includes(Math.min(7,Math.floor((t-s.start)/10)));
}
function rearNeckPose(s,t){
 let q=blend(seated,seated,0),u=clamp(t-s.start,0,s.duration)%10,
  light=s.movementPlan?.lightResistance!==false,hold=light?5:7,finish=light?7:9,
  k=ease(clamp(u/2,0,1))*ease(clamp((finish-u)/(finish-hold),0,1));
 q.resistKind="back";q.resistWeight=k;q.resistHold=u>=2&&u<hold;q.resistHands={};q.rearView=true;
 // Back-of-skull surface is around y=-242. Palms at y=-232, fingers
 // extend upwards. The thumb side mirrors correctly in this rear view.
 for(let sign of [-1,1]){
  let root=frontShoulders(q)[sign<0?0:1],goal=[sign*22,q.n[1]-43],
   arm=contactArmPose(q,sign,goal,k),a=smoothAngle(handAngle(arm.joint,arm.end),Math.PI,k);
  q.resistHands[sign]={angle:a,mode:k>.45?"softOpen":"relaxed"};
 }
 return {p:q,u,k,hold,finish,phase:u<2?"हाथ धीरे सिर के पीछे ले जाएं":u<hold?"हल्का प्रतिरोध · सिर स्थिर":u<finish?"हाथ धीरे नीचे लाएं":"हाथ नीचे · श्वास लें"};
}
function rearHead(c,center){
 c.save();c.translate(...center);
 rect(c,-12,39,24,27,8,skin);ellipse(c,0,0,47,56,face);ellipse(c,-46,4,7,11,skin);ellipse(c,46,4,7,11,skin);
 c.beginPath();c.moveTo(-46,-4);c.bezierCurveTo(-52,-59,44,-67,47,-12);c.quadraticCurveTo(50,18,33,37);c.quadraticCurveTo(0,55,-33,37);c.quadraticCurveTo(-47,22,-46,-4);c.closePath();c.fillStyle=hair;c.fill();
 c.beginPath();c.moveTo(-29,-34);c.quadraticCurveTo(5,-55,31,-30);c.strokeStyle="#626b72";c.lineWidth=1.8;c.stroke();c.restore();
}
function rearNeckUpper(c,p){
 const n=p.n,h=p.h,head=[n[0],n[1]-65],roots=frontShoulders(p);
 // A rear-facing shirt and stationary head. Paint arms after the body
 // and hair; palms on the rear of the head must not be hidden.
 rect(c,n[0]-44,n[1]-10,88,h[1]-n[1]+15,17,shirt);
 txt(c,"Champuter",n[0],n[1]+65,13,"white","bold");
 rearHead(c,head);
 for(let j=0;j<2;j++){
  const sign=j===0?-1:1,root=roots[j],el=j===0?p.le:p.re,w=j===0?p.lw:p.rw,
   g=skinGradient(c,el[0],el[1],20,40),hand=p.resistHands[sign];
  taperedLimb(c,root,el,8.7,6.8,g);taperedLimb(c,el,w,6.8,4.8,g);ellipse(c,el[0],el[1],6.5,6.5,g);
  // Rear-view thumbs are reversed relative to the front rig.
  drawHand(c,w,hand.angle,hand.mode,-sign,skin,.10,1,{surface:"back",width:.94});
 }
}
function rearNeckFigure(c,p){
 c.save();c.translate(640,600);c.scale(1.08,1.08);
 // Cross-legged settled stance viewed from behind; arms remain separate.
 for(let [sign,knee,ank] of [[-1,p.lk,p.la],[1,p.rk,p.ra]]){
  let root=[sign*25,p.h[1]];
  line(c,root,knee,skin,22);line(c,knee,ank,skin,16);ellipse(c,...knee,9,9,skin);
  line(c,root,[mix(root[0],knee[0],.75),mix(root[1],knee[1],.75)],shorts,29);
  rect(c,ank[0]-12,ank[1]-8,25,11,5,"#263547");
 }
 rearNeckUpper(c,p);c.restore();
}
function rearNeckStage(c,s,t,speaking){
 const m=rearNeckPose(s,t),p=m.p;
 rect(c,350,590,580,22,10,"#4c8179");
 frameCharacter(c,s,()=>rearNeckFigure(c,p));
 if(s.display?.detailGuide!==false){
  exercisePanel(c,875,163,370,385);txt(c,"हाथ का प्रतिरोध",1060,201,24,"#254f3a","bold");
  txt(c,"सिर के पीछे दोनों हथेलियां",1060,231,19,"#496957","bold");
  c.save();c.beginPath();c.rect(903,242,314,195);c.clip();c.translate(1060,435);c.scale(.66,.66);rearNeckUpper(c,p);c.restore();
  txt(c,"पीछे से दृश्य",1060,442,16,"#496957");
  txt(c,m.u<2?"तैयारी":m.u<m.hold?"हल्का प्रयास · सिर स्थिर":m.u<m.finish?"हाथ धीरे नीचे लाएं":"आराम",1060,471,19,"#254f3a","bold");
  rect(c,911,489,298,10,5,"#dce9db");rect(c,911,489,298*(m.u/10),10,5,"#659a80");
  txt(c,"बाकी "+Math.ceil((m.u<2?2:m.u<m.hold?m.hold:m.u<m.finish?m.finish:10)-m.u)+" सेकंड",1060,529,17,"#496957");
 }
 timer(c,t);txt(c,s.title,780,68,32,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");
 rect(c,225,637,830,58,19,"#fffffff0");txt(c,m.phase,640,675,26,"#254f3a","bold");
}

// Supine bridge: phase-driven fixed shoulder, head, foot and hand contacts.
// The hips travel on a torso-length arc; two equal-length leg segments
// reach the same planted ankle throughout each lift and lower.
function bridgeState(s,t){
 const r=clamp(t-s.start,0,s.duration-.0001),ph=window.yogaPhase(s,r);
 let name=ph?.action||"rest",progress=clamp(ph?.progress||0,0,1);
 let q=name==="bridgeLift"?ease(progress):name==="bridgeHold"?1:name==="bridgeLower"?1-ease(progress):0;
 const shoulder=[-112,-20],length=140,lift=(s.display?.gentleRange===true?26:38)*q;
 const hip=[shoulder[0]+Math.sqrt(length*length-lift*lift),shoulder[1]-lift];
 const ankles=[[119,-9],[130,-9]];
 const legs=ankles.map((ank,i)=>{const root=[hip[0]+(i===0?-4:4),hip[1]];return {root,...ik(root,ank,78,78,1),ank};});
 return {r,ph,q,shoulder,hip,legs,rep:ph?.rep||1,name};
}
function bridgeStage(c,s,t,speaking){
 const b=bridgeState(s,t),{shoulder,hip}=b;
 exercisePanel(c,55,150,1170,433);
 // A stable mat and a large, unobstructed sagittal view.
 txt(c,"बगल से दृश्य · कमर और कूल्हों की गति",640,193,23,"#254f3a","bold");
 rect(c,150,509,980,16,8,"#54867c");
 line(c,[150,525],[1130,525],"#91ac9b",2);
 c.save();c.translate(660,509);c.scale(2.48,2.48);
 // The same feet stay in exactly the same place on the floor.
 function leg(l,far){
  const v=far?"#b68467":skin,g=far?v:skinGradient(c,l.joint[0],l.joint[1],20,32);
  taperedLimb(c,l.root,l.joint,17,11,far?"#29384b":shorts,"#263547");
  taperedLimb(c,l.joint,l.ank,10.5,6,g);ellipse(c,...l.joint,8,8,g);
  // Flat bare foot with a visible sole touching the mat.
  c.save();c.translate(...l.ank);
  c.beginPath();c.moveTo(-8,8);c.quadraticCurveTo(-11,1,-5,-8);c.quadraticCurveTo(4,-12,8,-5);c.lineTo(22,-4);c.quadraticCurveTo(29,-2,27,5);c.quadraticCurveTo(15,10,-8,8);c.closePath();
  c.fillStyle=far?v:skin;c.fill();c.strokeStyle="#ac765a";c.lineWidth=.9;c.stroke();c.restore();
 }
 leg(b.legs[0],true);
 // Far arm stays relaxed, in contact with the mat.
 const root=[shoulder[0]-3,shoulder[1]+8],el=[-55,-9],w=[10,-6];
 taperedLimb(c,root,el,8.5,6.7,"#b68467");taperedLimb(c,el,w,6.7,4.8,"#b68467");
 // Neck and shirt rotate together around the stationary shoulders.
 const length=140,dx=hip[0]-shoulder[0],dy=hip[1]-shoulder[1],angle=Math.atan2(dy,dx);
 c.save();c.translate(...shoulder);c.rotate(angle);
 rect(c,-17,-15,35,27,10,skin);
 const sg=c.createLinearGradient(0,-20,0,20);sg.addColorStop(0,"#0b648e");sg.addColorStop(.48,"#2196c0");sg.addColorStop(1,"#08729e");
 c.beginPath();c.moveTo(-8,-19);c.quadraticCurveTo(9,-25,30,-21);c.lineTo(length-7,-18);c.quadraticCurveTo(length+13,0,length-3,17);c.lineTo(12,19);c.quadraticCurveTo(-17,15,-8,-19);c.closePath();c.fillStyle=sg;c.fill();c.strokeStyle="#075f81";c.lineWidth=1;c.stroke();
 txt(c,"Champuter",63,4,11,"white","bold");c.restore();
 leg(b.legs[1],false);
 // Near arm rests on the mat in every phase; no weight on the head/neck.
 const a=[shoulder[0],shoulder[1]+8],e=[-52,-9],hand=[16,-6],g=skinGradient(c,-44,-12,70,19);
 taperedLimb(c,a,e,9,6.7,g);taperedLimb(c,e,hand,6.7,4.8,g);
 drawHand(c,hand,-Math.PI/2,"floor",1,skin,.05,.82);
 // Face turns upward, head stays supported; no independent neck motion.
 c.save();c.translate(-157,-30);c.scale(.76,.76);profileHead(c,[0,0],-Math.PI/2,"rest",t,false);c.restore();
 c.restore();
 // A fixed contact marker for feet and shoulders, separate from the anatomy.
 const x=660+hip[0]*2.48,y=509+hip[1]*2.48;
 let cue=b.name==="bridgeLift"?"कूल्हे धीरे ऊपर उठाएं":b.name==="bridgeHold"?"कूल्हे ऊपर · श्वास जारी":b.name==="bridgeLower"?"कमर धीरे नीचे लाएं":b.name==="prepare"?"घुटने मोड़े · पैर जमीन पर":"कमर ढीली · सहज श्वास";
 if(["bridgeLift","bridgeHold","bridgeLower"].includes(b.name)){
  c.save();c.setLineDash([5,5]);line(c,[x,y-20],[x,441],"#4d947c",2);c.setLineDash([]);c.restore();
  ellipse(c,x,y-20,5,5,"#3c8b70");
 }
 txt(c,"सिर, कंधे और पैर स्थिर",640,549,21,"#254f3a","bold");
 txt(c,b.name==="prepare"?"तैयारी":b.name==="rest"&&b.r>=26?"दोहराव पूरे 2 / 2":"दोहराव "+b.rep+" / 2",640,574,17,"#496957");
 timer(c,t);txt(c,s.title,780,68,32,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");
 rect(c,130,637,1020,58,19,"#fffffff0");txt(c,cue,640,675,27,"#254f3a","bold");
}

function drawYogaArtwork(c,s,t,speaking){yogaScenery(c,s,t);if(s.exercise==="gluteBridge"){bridgeStage(c,s,t,speaking);return;}if(isRearNeck(s,t)){rearNeckStage(c,s,t,speaking);return;}if(s.exercise==="raisedFootMarch"){raisedFootMarchStage(c,s,t,speaking);return;}if(s.exercise==="transitionRest"){let r=t-s.start;detailedStage(c,{...s,exercise:"guidedShavasana",transitionRecovery:true,phases:[{at:0,duration:s.duration,action:"rise"}]},s.start+Math.min(s.duration-.01,r),speaking);return;}if(s.exercise==="shoulderRoll"){shoulderRollStage(c,s,t,speaking);return;}if(s.exercise==="humorousDialogue"){dialogueStage(c,s,t,speaking);return;}if(s.exercise==="toeRaise"||s.exercise==="heelRaise"||s.exercise==="ankleHeelWarmup"||s.title==="टखने और एड़ियां"||s.title==="एड़ियों का अभ्यास"){raiseStage(c,s,t,speaking);return;}if(s.exercise==="katiChakrasana"||s.title.includes("कटि")){katiStage(c,s,t,speaking);return;}if(s.exercise?.startsWith("meditation")){detailedStage(c,{...s,exercise:"guidedShavasana"},t,speaking);return;}if(detailedKinds.has(s.exercise)){detailedStage(c,s,t,speaking);return;}if(mobilityKinds.has(s.exercise)){let m=mobilityState(s,t);rect(c,350,590,580,25,12,"#4c8179");frameCharacter(c,s,()=>mobilityFigure(c,m,t,speaking));if(s.display?.detailGuide!==false)mobilityGuide(c,m,s,t);timer(c,t);txt(c,s.title,780,68,30,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,230,637,820,58,19,"#fffffff0");txt(c,m.label,640,675,26,"#254f3a","bold");return;}let [p,label]=select(s,t);if(p.view!=="supine")rect(c,350,590,580,25,12,"#4c8179");p=solveFrontArms(prepareHands(p,s,t),s,t);if(p.rigName==="chairSit"||p.chair){if(p.view==="profile"||p.rigName==="chairSit")chairSitDraw(c);else frontChairDraw(c);}if(p.rigName==="wall"){const x=640+1.12*WALL_FACE;rect(c,x,160,132,430,7,"#d8dfd6");rect(c,x+4,163,128,424,4,"#e8ede5");line(c,[x,165],[x,590],"#819c8d",4);line(c,[x+20,582],[x+118,582],"#aebeb0",3);txt(c,"दीवार",x+66,193,20,"#496957","bold");}
jokeBoard(c,s,t);frameCharacter(c,s,()=>figure(c,p,s,t,speaking));if(s.display?.detailGuide!==false){handDetail(c,p,s,t);neckGuide(c,p,s,t);kapalGuide(c,p,s,t);}timer(c,t);txt(c,s.title,780,68,35,"#254f3a","bold");txt(c,"CHAMPUTER  ·  YOGA STUDIO",780,101,16,"#496957","bold");rect(c,230,637,820,58,19,"#fffffff0");const breath=window.yogaPhase(s,t-s.start);txt(c,(s.breathingPlan||s.retentionOptionalForViewer)&&breath?.action!=="recover"&&breath?.label?breath.label:label,640,675,28,"#254f3a","bold")};

// Optional framing for the regular character and mobility rigs; the dedicated
// anatomy close-ups and floor stages keep their own safe framing.
function frameCharacter(c,s,draw){let a=s.camera||{},z=Number.isFinite(a.zoom)?clamp(a.zoom,.75,1.6):1,x=Number.isFinite(a.panX)?clamp(a.panX,-200,200):0,y=Number.isFinite(a.panY)?clamp(a.panY,-150,150):0;c.save();try{c.translate(640+x,400+y);c.scale(z,z);c.translate(-640,-400);draw()}finally{c.restore()}}

/* Live, master-clock driven instructional closeups, shared by preview and recording. */
function pranayamaCloseup(c,s,t){
 if(s.display?.animatedCloseups===false)return;
 const rel=t-s.start,shot=s.cameraPlan?.closeups?.find(q=>Number.isFinite(q.at)&&Number.isFinite(q.duration)&&q.duration>0&&rel>=q.at&&rel<q.at+q.duration);
 if(!shot)return;
 const type=shot.type,local=rel-shot.at,ph=window.yogaPhase(s,rel),held=ph?.action==="hold",active=ph&&["inhale","exhale","hum","practice","hold"].includes(ph.action);
 const demo=!active&&(!ph||ph.action==="prepare"||rel<(s.breathingPlan?.startOffset||0));
 const q=local%8/4;
 let action=active?ph.action:q<1?"inhale":"exhale",progress=active?clamp(ph.progress||0,0,1):q%1;
 let expansion=held?1:action==="inhale"?ease(progress):1-ease(progress);if(!active&&!demo)expansion=wave(local,6);
 const bellows=type==="bhastrika_breath",k=type==="abdomen_and_nose",n=["finger_placement","finger_placement_repeat","nostril_switch"].includes(type),e=["ear_placement","ear_placement_repeat","mouth_and_face_relaxation"].includes(type),torso=type==="torso_overlay",belly=["hand_on_stomach","abdomen_motion"].includes(type);
 if(!bellows&&!k&&!n&&!e&&!torso&&!belly&&!["face_closeup","face_and_chest"].includes(type))return;
 const green="#287e68",orange="#b65d33",ink="#254f3a";
 let label="",sub="";
 function arrow(a,b,color){line(c,a,b,color,3.5);const h=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const d of [-.52,.52])line(c,b,[b[0]-9*Math.cos(h+d),b[1]-9*Math.sin(h+d)],color,3.5)}
 c.save();try{
 rect(c,18,220,1244,411,22,"#f7fbf7","#aec9b5");
 c.beginPath();c.roundRect(28,230,1224,391,17);c.clip();
 if(bellows||belly||k||torso){
  label=bellows?"भस्त्रिका · लयबद्ध श्वास का प्रदर्शन":k?"कपालभाति · पेट और नाक":torso?"दीर्घ श्वसन · तीन भाग":"उदर श्वसन · पेट पर हाथ";
  let contract=0;
  if(k){const state=kapalState(s,t),u=local%1;
   if(state.practice){contract=state.contract;action=state.exhale?"exhale":"inhale";}
   else if(demo){contract=u<.25?ease(u/.25):1-ease((u-.25)/.75);action=u<.25?"exhale":"inhale";}
   sub=active||demo?(action==="exhale"?"सक्रिय श्वास बाहर":"श्वास अपने आप अंदर"):"सहज श्वास · विश्राम";
  }else if(bellows){sub=held?"कुंभक · श्वास रुकी":active||demo?(action==="inhale"?"सक्रिय श्वास अंदर":"सक्रिय श्वास बाहर"):"सामान्य श्वास · विश्राम";}else sub=held?"कुंभक · श्वास रुकी":action==="inhale"?"साँस अंदर · पेट सहज फैलता है":"साँस बाहर · पेट वापस आता है";
  c.save();c.translate(bellows||belly?435:545,410);const closeupScale=bellows||belly?1.26:1.55;c.scale(closeupScale,closeupScale);
  const b=k?21-18*contract:5+15*expansion;
  profileHead(c,[0,-57],0,"",t,false);
  c.beginPath();c.moveTo(-29,-12);c.lineTo(-36,118);c.quadraticCurveTo(2,132,34,118);c.bezierCurveTo(43+b,108,43+b,64,30,28);if(bellows)c.quadraticCurveTo(26+9*expansion,4,26,-12);else c.lineTo(26,-12);c.closePath();c.fillStyle=shirt;c.fill();c.strokeStyle="#376b73";c.lineWidth=1.5;c.stroke();
  if(torso){
   for(const [y,w,h,a,color] of [[80,60,35,clamp(expansion*3,0,1),"#b9e0a6"],[38,54,29,clamp(expansion*3-1,0,1),"#8dd6e1"],[5,46,25,clamp(expansion*3-2,0,1),"#f1c77c"]]){c.save();c.globalAlpha=.25+.7*a;ellipse(c,5,y,w/2+4*a,h/2,color);c.restore();}
  }
  if(torso){const low=[35+b*.78,74],high=[39,34];line(c,[-22,3],[-32,48],skin,12);line(c,[-32,48],low,skin,10);drawHand(c,low,0,"open",-1,skin,0,.85);line(c,[20,1],[5,27],skin,12);line(c,[5,27],high,skin,10);drawHand(c,high,-.9,"open",1,skin,0,.85);}
  if(belly){const wrist=[35+b*.78,70],elbow=[-22,40];line(c,[-20,3],elbow,skin,13);line(c,elbow,wrist,skin,11);drawHand(c,wrist,0,"open",-1,skin);if(!held)arrow(action==="inhale"?[45+b,91]:[99,91],action==="inhale"?[99,91]:[45+b,91],action==="inhale"?green:orange);}
  else if((bellows||k)&&(active||demo)&&!held){arrow(action==="exhale"?[101,86]:[45+b,86],action==="exhale"?[45+b,86]:[101,86],action==="exhale"?orange:green);arrow(action==="exhale"?[42,-45]:[92,-45],action==="exhale"?[92,-45]:[42,-45],action==="exhale"?orange:green);}
  c.restore();
  if(torso){for(const [y,name,col] of [[350,"छाती","#f1c77c"],[410,"पसलियां","#8dd6e1"],[470,"पेट","#b9e0a6"]]){ellipse(c,800,y-6,9,9,col);txt(c,name,820,y,23,ink,"bold","left");}}
  else{txt(c,bellows||k?"कंधे स्थिर रखें":"हथेली पेट के साथ चले",850,370,23,ink,"bold");txt(c,"श्वास की सुंदर लय",850,410,20,ink);}
 }else{
  let closed=null,dir=action,humNow=false;
  if(n){const i=active&&ph.nostril?ph.index:Math.floor(local/4)%4,nostril=active&&ph.nostril?ph.nostril:i===0||i===3?"left":"right";dir=active?ph.action:i===0||i===2?"inhale":"exhale";closed=active||demo?(nostril==="left"?-1:1):null;label="अनुलोम विलोम · दायां हाथ";sub=closed!==null?(nostril==="left"?"बाएं":"दाएं")+" नथुने से "+(dir==="inhale"?"साँस अंदर":"साँस बाहर"):"हाथ नीचे · सहज श्वास";}
  else if(e){humNow=active?ph.action==="hum":demo&&local%9>=3;label="भ्रामरी · उंगलियों की स्थिति";sub=humNow?"होंठ बंद · कोमल गूंज":"सहज श्वास";}
  else{label="सहज श्वास · चेहरा और छाती";sub=dir==="inhale"?"नाक से साँस अंदर":"नाक से साँस बाहर";}
  c.save();c.translate(615,409);c.scale(2.05,2.05);
  if(type==="face_and_chest"){c.save();c.translate(0,78);c.scale(1+.035*expansion,1);rect(c,-58,-20,116,54,15,shirt);c.restore();}
  drawHead(c,[0,0],0,humNow?"hum":"rest",t,false);
  if(n&&closed!==null){const side=s.breathingPlan?.hand==="left"?1:-1,angle=side<0?-2.8:2.8,mode=held?"nasalHold":"nasal",which=held?"both":closed===side?"thumb":"ring",target=[held?0:closed*5,19],w=handAtContact(target,angle,mode,side,which),entry=ease(clamp(local/.65,0,1)),wr=[mix(side*63,w[0],entry),mix(71,w[1],entry)];line(c,[side*82,83],wr,skin,12);drawHand(c,wr,angle,mode,side,skin);if(!held){const open=-closed;ellipse(c,open*5,20,3.1,2,green);arrow(dir==="inhale"?[open*10,51]:[open*7,23],dir==="inhale"?[open*7,23]:[open*10,51],dir==="inhale"?green:orange);}}
  else if(e&&(active||demo)){const entry=ease(clamp(local/.85,0,1));for(const side of [-1,1]){const angle=side<0?-2.65:2.65,w=handAtContact([side*45,4],angle,"ear",side,"thumb"),wr=[mix(side*74,w[0],entry),mix(78,w[1],entry)];line(c,[side*89,75],wr,skin,11);drawHand(c,wr,angle,"ear",side,skin);}if(humNow){for(const side of [-1,1])for(let i=0;i<3;i++){const a=(local*.9+i/3)%1;c.save();c.globalAlpha=.8*(1-a);c.beginPath();c.arc(side*56,19,8+28*a,side<0?2.2:-.9,side<0?4.1:.9);c.strokeStyle=green;c.lineWidth=1.6;c.stroke();c.restore();}}}
  else if(!e&&!n){for(const x of [-8,8])arrow(dir==="inhale"?[x,48]:[x,23],dir==="inhale"?[x,23]:[x,48],dir==="inhale"?green:orange);}
  c.restore();
  if(n){txt(c,"अंगूठा · दायां नथुना",935,365,21,ink,"bold");txt(c,"अनामिका · बायां नथुना",935,405,21,ink);}
  else if(e){txt(c,"कान के बाहर हल्का स्पर्श",935,365,21,ink,"bold");txt(c,"कान के बाहर हल्का स्पर्श",935,405,19,ink);}
 }
 if(held)sub="कुंभक · श्वास रुकी";txt(c,label,640,257,26,ink,"bold");txt(c,demo?"विधि का प्रदर्शन · अपनी सहज साँस जारी रखें":sub,640,590,22,ink,"bold");if(demo)txt(c,sub,640,614,15,ink);
 }finally{c.restore();}
}

window.drawYogaChamputer=function(c,s,t,speaking){const old=currentDisplay,oldDuration=currentDuration;currentDisplay=s.display||null;currentDuration=Number.isFinite(s.sessionDuration)?s.sessionDuration:3600;try{drawYogaArtwork(c,s,t,speaking);pranayamaCloseup(c,s,t)}finally{currentDisplay=old;currentDuration=oldDuration}};
// Two native-size 1280x720 views. Reflect geometry, not lettering.
// The original scene renderer is unchanged and remains available to
// existing callers, including the separate Yoga Nidra studio.
const pairW=2560,pairH=768,pairHeader=48;
const mirrorContexts=new WeakMap();
function yogaMirrorContext(raw){
 if(mirrorContexts.has(raw))return mirrorContexts.get(raw);
 let proxy=new Proxy(raw,{
  get(target,key){
   if(key==="__yogaMirrorTarget")return target;
   if(key==="fillText"||key==="strokeText")return function(text,x,y,...args){
    // Cancel the reflection only around this text's local anchor.
    // The anchor and its surrounding artwork remain reflected.
    const align=target.textAlign,dir=target.direction;
    target.save();
    try{
     target.translate(x,y);target.scale(-1,1);
     if(align==="left")target.textAlign="right";
     else if(align==="right")target.textAlign="left";
     else if(align==="start")target.textAlign=dir==="rtl"?"left":"right";
     else if(align==="end")target.textAlign=dir==="rtl"?"right":"left";
     target[key](text,0,0,...args);
    }finally{target.restore();}
   };
   let value=Reflect.get(target,key,target);
   return typeof value==="function"?value.bind(target):value;
  },
  set(target,key,value){return Reflect.set(target,key,value,target);}
 });
 mirrorContexts.set(raw,proxy);return proxy;
}
function yogaPairHeader(c){
 c.save();c.fillStyle="#234f43";c.fillRect(0,0,pairW,pairHeader);
 txt(c,"मूल प्रदर्शन  ·  ORIGINAL",640,31,23,"#f2fff5","bold");
 txt(c,"दर्पण प्रदर्शन  ·  MIRROR — मेरे साथ करें",1920,31,23,"#fff3cf","bold");
 c.fillStyle="#c6d8c9";c.fillRect(1279,0,2,pairHeader);
 c.restore();
}
// Shared master-clock phase resolver, used by audio, visual overlay and the studio.
window.yogaPhase=function(s,r){if(!s)return null;r=clamp(r,0,Math.max(0,s.duration-.0001));let terminal=s.breathingPlan?.terminalPhases?.find(p=>r>=p.at&&r<p.at+p.duration);if(terminal)return {...terminal,terminal:true,remaining:terminal.at+terminal.duration-r,progress:(r-terminal.at)/terminal.duration};let phases=s.breathingPlan?.phases;if(phases?.length){let total=phases.reduce((a,p)=>a+p.duration,0),off=s.breathingPlan.startOffset||0,u=r-off;if(u<0)return {action:"recover",label:"तैयारी · सहज श्वास",remaining:-u,progress:off?r/off:0,index:0};let active=Math.floor((s.duration-off)/total)*total;if(u>=active)return {action:"recover",label:"सहज श्वास",remaining:Math.max(0,s.duration-r),progress:(u-active)/Math.max(.001,s.duration-off-active),index:0};let cyc=Math.floor(u/total),local=u%total,at=0;for(let [index,p] of phases.entries()){if(local<at+p.duration)return {...p,index,cycle:cyc+1,remaining:at+p.duration-local,progress:(local-at)/p.duration};at+=p.duration;}}let p=s.phases?.find(p=>r>=p.at&&r<p.at+p.duration);return p?{...p,remaining:p.at+p.duration-r,progress:(r-p.at)/p.duration}:null;};
function dialogueStage(c,s,t,speaking){
 let r=t-s.start,cue=s.cues?.filter(a=>a.at<=r).at(-1),anita=cue?.speaker==="anita",talk=speaking&&window.yogaActiveSpeaker==="anita";
 c.save();c.translate(-220,0);figure(c,blend(stand,laugh,.15*wave(r,3)),s,t,speaking&&!talk);c.restore();
 c.save();c.translate(850,580);c.scale(1.02,1.02);
 for(let a of [-1,1]){line(c,[a*25,-124],[a*32,-64],"#39465b",28);line(c,[a*32,-64],[a*34,0],"#39465b",24);rect(c,a*34-14,-10,33,14,6,"#303947");line(c,[a*39,-245],[a*64,-194],skin,15);line(c,[a*64,-194],[a*55,-153-15*wave(r,4)],skin,12);ellipse(c,a*55,-153-15*wave(r,4),7,9,skin);}
 rect(c,-47,-266,94,144,16,"#b9a3e6");for(let a of [-1,1]){rect(c,a*36-8,-289,16,38,8,hair);for(let k=0;k<6;k++)ellipse(c,a*(38+2*(k%2)), -260+k*8,8,8,hair);rect(c,a*39-7,-218,14,7,3,"#8d5bce");}
 ellipse(c,0,-319,44,54,face);c.beginPath();c.moveTo(-44,-320);c.quadraticCurveTo(-56,-382,0,-379);c.quadraticCurveTo(53,-382,44,-316);c.lineTo(22,-348);c.quadraticCurveTo(-5,-331,-30,-348);c.closePath();c.fillStyle=hair;c.fill();for(let a of [-1,1]){ellipse(c,a*17,-318,4,4,"#253344");line(c,[a*17-7,-330],[a*17+7,-330],hair,2);ellipse(c,a*30,-302,6,3,"#e6a18c");}
 if(talk)ellipse(c,0,-288,9,3+6*Math.abs(Math.sin(t*13)),"#783d35");else{c.beginPath();c.moveTo(-12,-291);c.quadraticCurveTo(0,-277,12,-291);c.strokeStyle="#874936";c.lineWidth=3;c.stroke();}
 c.beginPath();c.arc(0,-256,30,0,Math.PI);c.strokeStyle="#714cb5";c.lineWidth=7;c.stroke();for(let a of [-1,1])rect(c,a*30-9,-263,18,29,7,"#8053be");for(let i=0;i<3;i++)for(let k=0;k<3;k++)if((i+k)%2===0)rect(c,-14+i*10,-214+k*10,8,8,1,"#8053be");c.restore();
 txt(c,"Champuter",420,620,20,"#254f3a","bold");txt(c,"Anita",850,620,20,"#254f3a","bold");
 timer(c,t);txt(c,s.title,780,68,30,"#254f3a","bold");rect(c,120,637,1040,58,16,"#fffffff2");txt(c,cue?(anita?"अनीता: ":"चमप्यूटर: ")+cue.text:"हास्य · स्वाभाविक मुस्कान",640,675,25,"#254f3a","bold");
}
function retentionEducation(c,s,t){
 const demo=s.retentionDemo,r=t-s.start;
 if(!demo||demo.mode!=="observeOnly"||r<demo.at||r>=demo.at+demo.duration)return false;
 c.save();
 try{
  rect(c,34,219,1212,399,22,"#f8fbf7","#aac9b4");
  txt(c,demo.topic,640,267,29,"#254f3a","bold");
  txt(c,"कुंभक · उन्नत श्वास विधि का परिचय",640,306,23,"#46695b");
  const labels=["पूरक","कुंभक","रेचक"],descriptions=["श्वास अंदर","श्वास का ठहराव","श्वास बाहर"];
  for(let i=0;i<3;i++){
   const cx=237+i*403,cy=385,center=i===1;
   rect(c,cx-148,cy-44,296,105,17,center?"#e8efdc":"#e6f3ec",center?"#aab97b":"#c0d9c8");
   txt(c,labels[i],cx,cy-5,29,"#254f3a","bold");txt(c,descriptions[i],cx,cy+33,22,"#46695b");
   if(i<2){line(c,[cx+160,cy+9],[cx+241,cy+9],"#739784",4);line(c,[cx+230,cy],[cx+241,cy+9],"#739784",4);line(c,[cx+230,cy+18],[cx+241,cy+9],"#739784",4);}
  }
  // Animate a neutral breathing illustration, not a timed breath-hold cue.
  const u=.5+.5*Math.sin((r-demo.at)*Math.PI/2);
  ellipse(c,640,481,24+6*u,24+6*u,"#b5dccc","#79b09a");
  txt(c,"केवल जानकारी · सामान्य श्वास जारी रखें",640,558,28,"#254f3a","bold");
  rect(c,170,637,940,58,17,"#fffffff5");txt(c,"सहज श्वास · कुंभक का परिचय",640,675,25,"#254f3a","bold");
 }finally{c.restore();}
 return true;
}
function yogaOverlay(c,s,t,mirrored){let x=mirrored?1280:0,r=clamp(t-s.start,0,s.duration),ph=window.yogaPhase(s,r),labels={forward:"आगे की ओर",backward:"पीछे की ओर",rest:"विश्राम",prepare:"तैयारी",practice:"अभ्यास",hipCircle:"कूल्हे से छोटे गोले",goalSelection:"आज का लक्ष्य चुनें",visualization:"अपने लक्ष्य की कल्पना करें",resolveAndSilence:"आज का संकल्प",gradualRecovery:"धीरे वापस आएं",breath:"सहज श्वास",gratitude:"आभार"};let d=s.display||{};c.save();c.translate(x,48);if(d.sceneCountdown!==false||d.progressBar!==false){rect(c,20,112,380,28,9,"#fffffff2");if(d.progressBar!==false)rect(c,20,112,380*clamp(r/s.duration,0,1),28,9,"#b8dbc4");if(d.sceneCountdown!==false)txt(c,"अभ्यास शेष "+Math.ceil(Math.max(0,s.duration-r))+" सेकंड",210,132,16,"#254f3a","bold");}
if(ph&&!(s.retentionDemo?.mode==="observeOnly"&&r>=s.retentionDemo.at&&r<s.retentionDemo.at+s.retentionDemo.duration)&&(d.phaseCountdown!==false||d.phaseProgressBar!==false)){let label=ph.label||ph.name||labels[ph.action]||s.title;if(ph.nostril)label=(ph.nostril==="left"?"बायां":"दायां")+" नथुना · "+(ph.action==="inhale"?"श्वास लें":"श्वास छोड़ें");if(ph.leg)label=(ph.leg==="right"?"दायां":"बायां")+" पैर"+(ph.direction?" · "+(ph.direction==="clockwise"?"एक दिशा":"विपरीत दिशा"):ph.action==="stretch"?" · हल्का खिंचाव":"");rect(c,895,112,365,102,12,"#fffffff4","#b6cbb8");txt(c,label,1077,137,18,"#254f3a","bold");if(d.phaseCountdown!==false)txt(c,Math.ceil(ph.remaining)+" सेकंड"+(ph.cycle?" · चक्र "+ph.cycle:""),1077,170,24,"#254f3a","bold");if(d.phaseProgressBar!==false){rect(c,920,185,315,12,6,"#dce9db");rect(c,920,185,315*clamp(ph.progress,0,1),12,6,"#397e66");}}
if(d.showNextExercise!==false&&d.nextExercise!==false&&d.nextTitle){
  const seconds=Math.ceil(Math.max(0,s.duration-r)),soon=seconds<=(Number.isFinite(d.nextPreviewSeconds)?d.nextPreviewSeconds:5);
  if(soon){rect(c,125,699,1030,20,8,"#254f3a");txt(c,"अगला "+seconds+" सेकंड में: "+d.nextTitle,640,713,15,"#fff7e5","bold");}
  else txt(c,"अगला: "+d.nextTitle,640,709,14,"#254f3a","bold");
 }
if(d.repetitionCounter!==false&&(s.movementPlan?.repeatCounter||["chairSit","wallPushup","heelRaise","toeRaise"].includes(s.exercise))){let cycle=s.movementPlan?.cycleSeconds||(s.exercise==="wallPushup"?5:s.exercise==="chairSit"||s.exercise==="heelRaise"||s.exercise==="toeRaise"?6:4);rect(c,20,147,220,33,8,"#fffffff2");txt(c,"प्रदर्शन दोहराव "+Math.floor(r/cycle),130,169,17,"#254f3a","bold");}
c.restore();}
function yogaPairPanel(c,s,t,speaking,mirrored){
 c.save();
 try{
  c.translate(mirrored?2560:0,pairHeader);
  if(mirrored)c.scale(-1,1);
  c.beginPath();c.rect(0,0,1280,720);c.clip();
  window.drawYogaChamputer(mirrored?yogaMirrorContext(c):c,s,t,speaking);
 }finally{c.restore();}
}
window.YogaMirrorLayout={width:pairW,height:pairH,panelWidth:1280,panelHeight:720,header:pairHeader};
// Single-view morning exercise rendering, with all existing timer overlays.
function renderSingle(c,s,t,speaking){
 c.save();try{
  c.beginPath();c.rect(0,0,1280,720);c.clip();
  window.drawYogaChamputer(c,s,t,speaking);
  retentionEducation(c,s,t);c.save();c.translate(0,-48);yogaOverlay(c,s,t,false);c.restore();
 }finally{c.restore();}
}
window.drawYogaSingle=function(c,s,t,speaking){c.save();try{c.setTransform(1,0,0,1,0,0);renderSingle(c,s,t,speaking)}finally{c.restore()}};
function renderPair(c,s,t,speaking){
 c.save();
 try{
  yogaPairPanel(c,s,t,speaking,false);
  yogaPairPanel(c,s,t,speaking,true);
  yogaPairHeader(c);
  c.save();c.translate(0,pairHeader);retentionEducation(c,s,t);c.translate(1280,0);retentionEducation(c,s,t);c.restore();
  yogaOverlay(c,s,t,false);yogaOverlay(c,s,t,true);
 }finally{c.restore();}
}
window.drawYogaMirrorPair=function(c,s,t,speaking){c.save();try{c.setTransform(1,0,0,1,0,0);renderPair(c,s,t,speaking)}finally{c.restore()}};

const bool=(...values)=>values.find(v=>typeof v==="boolean");
// Project defaults are inherited; an explicit scene boolean always wins.
window.resolveYogaDisplay=function(project,s){
 let p=project?.display||{},d=s?.display||{},m=bool(d.mirror,p.mirror,project?.project?.mirrorLayout?.enabled,false);
 let out={...p,...d,mirror:m};
 out.showNextExercise=bool(d.showNextExercise,d.nextExercise,p.showNextExercise,p.nextExercise,true);
 out.nextExercise=out.showNextExercise;
 out.sessionCountdown=bool(d.sessionCountdown,d.digitalClock,p.sessionCountdown,p.digitalClock,true);
 return out;
};
// Keep dimensions fixed for the whole export, including mixed-layout sessions.
// A mixed session retains full native-size individual panels in a wide canvas.
window.resolveYogaLayout=function(project){
 const views=(project.scenes||[]).map(s=>window.resolveYogaDisplay(project,s).mirror);
 const any=views.some(Boolean),all=views.length>0&&views.every(Boolean);
 return {width:any?2560:1280,height:any?768:720,mode:any?(all?"mirror":"mixed"):"single"};
};
window.drawYogaProjectScene=function(c,project,s,t,speaking,layout=window.resolveYogaLayout(project)){
 const display=window.resolveYogaDisplay(project,s),i=project.scenes.indexOf(s),next=project.scenes[i+1];
 if(!display.nextTitle&&next)display.nextTitle=next.title;
 const scene={...s,display,previousExercise:project.scenes[i-1]?.exercise,sessionDuration:project.project?.duration,camera:{...project.camera,...s.camera},background:{...(typeof project.background==='string'?{style:project.background}:project.background),...(typeof s.background==='string'?{style:s.background}:s.background)}};
 const w=display.mirror?2560:1280,h=display.mirror?768:720,scale=Math.min(layout.width/w,layout.height/h);
 c.save();try{c.setTransform(1,0,0,1,0,0);c.fillStyle="#172c24";c.fillRect(0,0,layout.width,layout.height);c.translate((layout.width-w*scale)/2,(layout.height-h*scale)/2);c.scale(scale,scale);if(display.mirror)renderPair(c,scene,t,speaking);else renderSingle(c,scene,t,speaking)}finally{c.restore()}
};
})();