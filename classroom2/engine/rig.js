// Two-bone planar inverse kinematics. Endpoints outside reach are clamped.
export function solve(root,target,l1,l2,bend=1,minAngle=.12,maxAngle=2.94){
 const dx=target.x-root.x,dy=target.y-root.y,raw=Math.hypot(dx,dy),ux=raw>1e-8?dx/raw:0,uy=raw>1e-8?dy/raw:1;
 const reach=a=>Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(a));
 const d=Math.max(reach(maxAngle),Math.min(reach(minAngle),raw));
 const along=(l1*l1-l2*l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-along*along))*Math.sign(bend||1);
 return {joint:{x:root.x+ux*along-uy*height,y:root.y+uy*along+ux*height},end:{x:root.x+ux*d,y:root.y+uy*d},clamped:Math.abs(raw-d)>1e-6};
}
export function foot(gait,i,direction,weight){const phase=((gait+i*.5)%1+1)%1,stance=.60,sw=phase>=stance,u=sw?(phase-stance)/(1-stance):phase/stance;
 const smooth=u*u*(3-2*u);return {offset:(sw?-1+2*smooth:1-2*u)*38.4*direction*weight,lift:sw?Math.sin(Math.PI*u)*20*weight:0};}
export function travel(t,ramp=.16){if(t<=0)return 0;if(t>=1)return 1;const q=t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)*(1-t)/(2*ramp):t-ramp/2;return q/(1-ramp);}

// Distance-driven gait: stance foot remains stationary in world X until lift-off.
// Neutral stance uses independent outward knee bends, not a frozen gait.
export function legPose(x,hipY,side,distance,direction,weight=1,walking=false,profile=0){
 const phase=((distance/112+(side===1?.5:0))%1+1)%1,stance=.62;
 const u=phase<stance?phase/stance:(phase-stance)/(1-stance);
 const offset=phase<stance?34.72-69.44*u:-34.72+69.44*(u*u*(3-2*u));
 const lift=walking&&phase>=stance?18*Math.sin(Math.PI*u)*weight:0;
 const spread=30-9*profile,root={x:x+side*22,y:hipY+12};
 // The ground stays fixed. Neutral knees bow slightly outward, never inward.
 const target={x:x+side*spread+(walking?offset*direction*weight:0),y:644-lift};
 const bend=walking&&profile>.6?-direction:-side;
 const q=solve(root,target,47,47,bend,.04,2.8);
 return {root,knee:q.joint,ankle:q.end,ground:644,lift,phase};
}
export function safeFrame(rect,bounds,aspect=16/9){
 const [x,y,w,h]=rect,[l,t,r,b]=bounds;
 const left=Math.min(x,l),top=Math.min(y,t),right=Math.max(x+w,r),bottom=Math.max(y+h,b);
 let width=Math.max(right-left,(bottom-top)*aspect),height=width/aspect;
 if(width>1280||height>720){width=Math.min(1280,720*aspect);height=width/aspect;}
 return [Math.max(0,Math.min(1280-width,(left+right-width)/2)),Math.max(0,Math.min(720-height,(top+bottom-height)/2)),width,height];
}

 // The target is the marker tip, not the wrist. Solve to the grip, and
 // keep the actual rendered marker attached even if the target is unreachable.
 export function solveWritingArm(root,tip,upper=62,lower=60){
 const grip={x:tip.x+10,y:tip.y+8};
 const a=solve(root,grip,upper,lower,-1,.12,2.94),b=solve(root,grip,upper,lower,1,.12,2.94);
 const score=q=>q.joint.y-3*Math.max(0,grip.y-q.joint.y)-2*Math.max(0,root.y-q.joint.y);
 const q=score(a)>=score(b)?a:b;
 return {...q,tip:{x:q.end.x-10,y:q.end.y-8}};
 }

// Forward gesture projection: upper arm remains near the ribcage.
// The forearm extends in Z toward the viewer, so its 2D projection is
// deliberately shorter. This avoids the wide planar IK elbow solution.
export function forwardArm(root,side,pose="rest",amount=0,profile=0){
 const k=Math.max(0,Math.min(1,amount)),p=Math.max(-1,Math.min(1,profile));
 const settings={rest:[5,57,-7,31,20],explain:[4,55,-18,-18,48],support:[4,57,-13,-2,43],question:[7,54,4,-18,48],emphasis:[3,51,-15,-33,43],desk:[3,46,16,-15,49]};
 const [ex,ey,hx,hy,z]=settings[pose]||settings.rest;
 const elbow={x:root.x+side*ex+p*5,y:root.y+ey};
 const wrist={x:elbow.x+side*hx+p*z*.45,y:elbow.y+hy-k*(pose==="rest"?0:8)};
 return {elbow,wrist,depth:z,open:pose!=="rest"&&pose!=="desk"};
}
export function downElbow(root,target,upper=62,lower=60){
 const a=solve(root,target,upper,lower,-1),b=solve(root,target,upper,lower,1);
 const score=q=>q.joint.y-0.6*Math.abs(q.joint.x-root.x)-2*Math.max(0,root.y-q.joint.y);
 return score(a)>=score(b)?a:b;
}

// Living classroom lower body. Coordinates are unscaled classroom units.
// Each horizontal walk is planned from its real start/end positions.
// A stance foot is never moved while the other foot is swinging.
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const smoothStep=t=>{t=limit(t,0,1);return t*t*(3-2*t);};
export function standingSpread(anita=false,profile=0){return (anita?17:21)*(1-.42*limit(profile,0,1));}
export function stanceMotion(time,anita=false,active=false){
 const phase=(time||0)+(anita?1.75:0),weight=Math.sin(phase*(anita?.86:.70));
 const settle=.5+.5*Math.cos(phase*1.1);
 return {shift:weight*(anita?4.0:3.3),drop:1.6+settle*1.5+(active?.65*Math.pow(Math.sin(phase*2.1),2):0),weight};
}
export function plantedStep(from,to,progress,side,spread=20){
 const distance=Math.abs(to-from),dir=to>=from?1:-1,t=limit(progress,0,1);
 if(distance<.001)return {x:to+side*spread,lift:0,pitch:0,planted:true};
 // Use an even step count so both feet reach the final standing stance.
 const count=Math.max(2,2*Math.ceil(distance/62)),step=distance/count;
 const firstSide=dir===1?1:-1;
 let x=from+side*spread,lift=0,pitch=0,planted=true;
 for(let j=0;j<count;j++){
  if((j%2===0?firstSide:-firstSide)!==side)continue;
  const endCenter=j>=count-2?to:from+dir*step*(j+1.35);
  const landing=endCenter+side*spread;
  const start=j/count,end=(j+1)/count;
  if(t>=end){x=landing;continue;}
  if(t<=start)break;
  const u=(t-start)/(end-start),ease=smoothStep(u);
  x+=(landing-x)*ease;
  // Zero velocity at contact, with a modest toe-clearance arc.
  lift=Math.min(13,Math.max(3,step*.46))*Math.pow(Math.sin(Math.PI*u),1.45);
  pitch=.13*Math.sin(2*Math.PI*u)*dir;planted=false;break;
 }
 return {x,lift,pitch,planted};
}
export function livingLeg({anchorX,bodyX,hipY,side,profile=0,anita=false,time=0,walking=false,walkPlan=null,weight=0,direction=1,shift=0}){
 const spread=standingSpread(anita,profile),rootSpread=(anita?15:19)*(1-.40*profile);
 const root={x:bodyX+side*rootSpread,y:hipY+12};
 let target={x:anchorX+side*spread,y:644},pitch=0,lift=0,planted=true;
 if(walking&&walkPlan){
  const q=plantedStep(walkPlan.from,walkPlan.to,walkPlan.progress,side,spread);
  target={x:q.x,y:644-q.lift};pitch=q.pitch;lift=q.lift;planted=q.planted;
 }else if(walking){
  // Small depth-only steps at the board, without a horizontal stride.
  const phase=((time*1.8+(side===1?.5:0))%1+1)%1;
  lift=Math.max(0,Math.sin(phase*Math.PI*2))*5*weight;target.y-=lift;planted=lift<.01;
 }
 // A frontal cartoon knee flex projects mainly in depth, not outwards.
 // Keep the ankle fixed: projected segment lengths may shorten slightly.
 const dx=target.x-root.x,dy=target.y-root.y,d=Math.max(1,Math.hypot(dx,dy));
 const mid={x:root.x+dx*.51,y:root.y+dy*.51};
 const support=1-limit(Math.abs(shift+side*3)/9,0,1);
 const soft=1.5+(anita?1.6:1.1)*(1-support);
 const flex=walking?limit((96-d)*.31,2,10):soft;
 const bend=walking?direction:side;
 const amount=profile>.35?flex*profile:flex*.48;
 const knee={x:mid.x+bend*amount,y:mid.y-(walking?Math.min(2,lift*.12):0)};
 return {root,knee,ankle:target,lift,pitch,planted,ground:644,side};
}
