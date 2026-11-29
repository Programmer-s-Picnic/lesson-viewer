// Classroom director: normalized teaching surface coordinates and vector strokes.
export const surfaces={board:[67,128,505,246],whiteboard:[67,128,505,246],screen:[699,118,520,264],output:[710,294,495,79]};
export function locate(target,x=.5,y=.5){const b=surfaces[target]||surfaces.screen;return [b[0]+Math.max(0,Math.min(1,x))*b[2],b[1]+Math.max(0,Math.min(1,y))*b[3]];}
export function gestureFor(text,style){if(style==="emphasis"||style==="conclusion")return "emphasis";if(style==="question"||/[?？]/.test(text))return "question";if(style==="invitation")return "invite";return "explain";}
export function shot(target,x,portrait=false){if(portrait)return null;const bounds={board:[42,78,594,400],screen:[680,78,1238,401],desk:[850,380,1225,650],teacher:[x-85,300,x+85,665]};const b=bounds[target];if(!b)return [0,0,1280,720];const l=Math.min(b[0],x-75),rr=Math.max(b[2],x+75),top=Math.min(b[1],300),bottom=Math.max(b[3],660);const w=Math.min(1280,Math.max(rr-l+65,(bottom-top+44)*16/9)),h=w*9/16;return [Math.max(0,Math.min(1280-w,(l+rr-w)/2)),Math.max(0,Math.min(720-h,(top+bottom-h)/2)),w,h];}
export function strokePaths(cmd){const pt=(x,y)=>locate("board",x,y);if(cmd.kind==="box"){const [x,y]=[cmd.x,cmd.y],w=cmd.w,h=cmd.h;return [[pt(x,y),pt(x+w,y),pt(x+w,y+h),pt(x,y+h),pt(x,y)]];}if(cmd.kind==="line"||cmd.kind==="arrow"){const a=pt(cmd.x,cmd.y),b=pt(cmd.x2,cmd.y2);const paths=[[a,b]];if(cmd.kind==="arrow"){const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);paths.push([[b[0]-10*Math.cos(ang-.5),b[1]-10*Math.sin(ang-.5)],b,[b[0]-10*Math.cos(ang+.5),b[1]-10*Math.sin(ang+.5)]]);}return paths;}return [];}
export function partialPath(path,t){const lens=path.slice(1).map((v,i)=>Math.hypot(v[0]-path[i][0],v[1]-path[i][1]));let remaining=lens.reduce((a,b)=>a+b,0)*Math.max(0,Math.min(1,t)),out=[path[0]];for(let i=0;i<lens.length;i++){const l=lens[i];if(remaining>=l){out.push(path[i+1]);remaining-=l;}else{const k=l?remaining/l:0;out.push(path[i].map((v,j)=>v+(path[i+1][j]-v)*k));break;}}return out;}

// Preserve the classic character silhouette. A teaching position lies in the
// gap between the two surfaces; the body never follows the marker across them.
export function teachingPosition(target){return target==="board"||target==="whiteboard"?636:632;}
export function handReach(x,y,tx,ty,max=122){const dx=tx-x,dy=ty-y,k=Math.min(1,max/Math.max(1,Math.hypot(dx,dy)));return [x+dx*k,y+dy*k];}
export function contentShot(target){const board=target==="board"||target==="whiteboard"||target==="boardClose";return board?[20,62,600,337.5]:[658,62,600,337.5];}
export function speechEnvelope(clock,now){if(!clock)return 0;const age=Math.max(0,(now-clock.at)/1000);return Math.max(0,Math.min(1,age/.12))*Math.exp(-Math.max(0,age-.12)*2.8);}
