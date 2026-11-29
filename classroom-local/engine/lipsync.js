// Estimated visemes driven by browser word boundary timestamps, not phoneme alignment.
const rest={width:11,open:0};
const shapes={closed:{width:10,open:0},round:{width:6,open:7},wide:{width:13,open:4},open:{width:10,open:9},soft:{width:9,open:3},teeth:{width:11,open:2}};
export function visemes(text){
 const units=Array.from(String(text).toLowerCase().normalize("NFC")), out=[];
 for(let i=0;i<units.length;i++){
 const c=units[i],pair=c+(units[i+1]||"");
 if(/[\s.,!?;:।॥]/u.test(c)){out.push({shape:"closed",weight:/[.,!?;:।॥]/u.test(c)?1.8:.35});continue}
 if(["oo","ou","ow","oh"].includes(pair)){out.push({shape:"round",weight:1.4});i++;continue}
 if(["ee","ea","ai","ay"].includes(pair)){out.push({shape:"wide",weight:1.4});i++;continue}
 if(/[bmpबभमपफ]/u.test(c))out.push({shape:"closed",weight:.65});
 else if(/[oouwओऔउऊोौुू]/u.test(c))out.push({shape:"round",weight:1.2});
 else if(/[eiईइएऐिीेै]/u.test(c))out.push({shape:"wide",weight:1.1});
 else if(/[aअआा]/u.test(c))out.push({shape:"open",weight:1.3});
 else if(/[fvफव]/u.test(c))out.push({shape:"teeth",weight:.8});
 else if(c==="्"||c==="़")continue;
 else out.push({shape:"soft",weight:.75});
 }
 return out;
}
export function mouthAt(clock,now){
 if(!clock)return rest;
 const rate=Math.max(.6,Math.min(1.5,Number(clock.rate)||1));
 const age=Math.max(0,(now-clock.at)/1000),tokens=clock.tokens||visemes(clock.text||"");
 let t=age*(10*rate),prev=rest;
 for(const token of tokens){const next=shapes[token.shape]||rest;if(t<token.weight){const mix=Math.min(1,t/Math.min(.28,token.weight*.5));return {width:prev.width+(next.width-prev.width)*mix,open:prev.open+(next.open-prev.open)*mix}}t-=token.weight;prev=next}
 return rest;
}
