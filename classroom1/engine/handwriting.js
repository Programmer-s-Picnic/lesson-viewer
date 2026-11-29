// Single-line vector alphabet; lowercase uses smaller capitals.
const glyphs={
 A:"04 20 44;13 33",B:"04 00 30 41 32 02;32 43 34 04",C:"40 10 01 03 14 44",D:"04 00 30 41 43 34 04",E:"40 00 04 44;02 32",F:"40 00 04;02 32",G:"40 10 01 03 14 44 42 22",H:"00 04;40 44;02 42",I:"00 40;20 24;04 44",J:"40 43 34 14 03",K:"00 04;40 02 44",L:"00 04 44",M:"04 00 22 40 44",N:"04 00 44 40",O:"10 30 41 43 34 14 03 01 10",P:"04 00 30 41 32 02",Q:"10 30 41 43 34 14 03 01 10;22 44",R:"04 00 30 41 32 02;22 44",S:"40 10 01 12 32 43 34 04",T:"00 40;20 24",U:"00 03 14 34 43 40",V:"00 24 40",W:"00 14 22 34 40",X:"00 44;40 04",Y:"00 22 40;22 24",Z:"00 40 04 44",
 0:"10 30 41 43 34 14 03 01 10",1:"11 20 24;14 34",2:"01 10 30 41 42 04 44",3:"00 40 22 42 43 34 04",4:"00 02 42;40 44",5:"40 00 02 32 43 34 04",6:"40 10 01 03 14 34 43 32 02",7:"00 40 14",8:"10 30 41 32 12 01 10;12 03 14 34 43 32",9:"42 12 01 10 30 41 43 34 04",
 "-":"02 42","=":"01 41;03 43","+":"02 42;20 24",".":"24 24",",":"24 13",":":"21 21;23 23","?":"00 30 41 22 23;24 24","!":"20 23;24 24","/":"04 40","(":"30 11 13 34",")":"10 31 33 14"
};
const lower={a:"12 32 43 44 14 03 12;42 44",b:"00 04;02 32 43 34 04",c:"42 12 03 14 44",d:"40 44;42 12 03 14 44",e:"03 42 32 12 03 14 44",f:"24 21 30 40;12 42",g:"42 12 03 14 44;42 45 36 16",h:"00 04;02 32 43 44",i:"20 20;22 24",j:"30 30;32 35 26 16",k:"00 04;42 03 44",l:"20 24 34",m:"04 02 12 23 32 43 44;23 24",n:"04 02 32 43 44",o:"12 32 43 34 14 03 12",p:"06 02 32 43 34 04",q:"42 12 03 14 44;42 46",r:"04 02 32 42",s:"42 12 03 33 44 04",t:"20 23 34 44;02 42",u:"02 03 14 34 42 44",v:"02 24 42",w:"02 14 23 34 42",x:"02 44;42 04",y:"02 14 34 42;42 45 26 16",z:"02 42 04 44"};
export function lettering(text,x,y,maxWidth=480,height=30){
 const chars=Array.from(text),step=Math.min(height*.85,maxWidth/Math.max(1,chars.length)),h=Math.min(height,step*1.35);
 if(chars.some(ch=>ch!==" "&&!glyphs[ch.toUpperCase()]))return null;
 const paths=[];chars.forEach((ch,i)=>{if(ch===" ")return;const hh=h;for(const stroke of (lower[ch]||glyphs[ch.toUpperCase()]).split(";"))paths.push(stroke.split(" ").map(p=>[x+i*step+Number(p[0])*step*.18,y-hh+Number(p[1])*hh/4]));});return {paths,width:chars.length*step,height:h};
}
// Split long segments so the teacher can stop and reposition before drawing.
export function chunks(path,max=24){const out=[];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/max));for(let j=0;j<n;j++)out.push([a.map((v,k)=>v+(b[k]-v)*j/n),a.map((v,k)=>v+(b[k]-v)*(j+1)/n)]);}return out;}
export function writingX(point){return Math.max(35,Math.min(650,point[0]+(point[0]>490?-74:74)));}

 // Keep the writing hand on the left of the body in screen coordinates.
 export function writingGrip(q){return [q[0]+8.4,q[1]+6.72];}
 export function writingReach(q,x){const g=writingGrip(q);return Math.hypot(g[0]-(x-36*(1-.32*Math.SQRT1_2)*.84),g[1]-402)<=116*.84;}
 export function writingStation(points,current){const lo=Math.max(...points.map(q=>q[0]+48)),hi=Math.min(...points.map(q=>q[0]+140));const candidates=[current,...Array.from({length:Math.max(0,Math.floor((hi-lo)/2)+1)},(_,i)=>lo+2*i)].filter(x=>x>=35&&x<=715&&points.every(q=>q[0]+46<=x&&writingReach(q,x)));return candidates.sort((a,b)=>Math.abs(a-current)-Math.abs(b-current))[0]??Math.min(715,Math.max(35,points[0][0]+49));}
 export function writingBatches(paths){const groups=[];let g=[];for(const path of paths.flatMap(p=>chunks(p,18))){if(g.length){const pts=[...g.flat(),...path];if(!pts.every(q=>writingReach(q,writingStation(pts,pts[0][0]+80))&&q[0]+46<=writingStation(pts,pts[0][0]+80))){groups.push(g);g=[];}}g.push(path);}if(g.length)groups.push(g);return groups;}
