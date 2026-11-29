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
