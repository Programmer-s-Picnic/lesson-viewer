/* Browser Java controller. Each run starts a separate disposable JVM frame. */
(() => {
  "use strict";
  function splitArgs(s) {
    const result = []; let word = "", quote = "", active = false;
    for(let i=0;i<s.length;i++) {
      const ch=s[i];
      if(ch === "\\" && i+1<s.length && (s[i+1] === quote || s[i+1] === "\\" || (!quote && /[\s"']/.test(s[i+1])))) { word+=s[++i]; active=true; }
      else if(quote) { if(ch===quote) quote=""; else word+=ch; active=true; }
      else if(ch==="'" || ch==='"') { quote=ch; active=true; }
      else if(/\s/.test(ch)) { if(active){result.push(word); word=""; active=false;} }
      else {word+=ch;active=true;}
    }
    if(quote) throw new Error("Unclosed quote in compiler options or program arguments.");
    if(active) result.push(word);
    if(result.some(x=>/[\r\n]/.test(x))) throw new Error("Line breaks inside individual arguments are not supported.");
    return result;
  }
  function run(payload, signal, progress) {
    if(signal.aborted) return Promise.reject(new DOMException("Stopped","AbortError"));
    return new Promise((resolve, reject) => {
      const frame=document.createElement("iframe");
      frame.title="Java browser runtime";
      frame.style.cssText="position:fixed;left:-10000px;top:0;width:2px;height:2px;border:0;";
      frame.setAttribute("sandbox","allow-scripts allow-same-origin");
      frame.src=new URL("browser-frame.html?v=1", location.href).href;
      let finished=false, timer;
      function deadline(ms, message) {
        clearTimeout(timer); timer=setTimeout(()=>finish(new Error(message)),ms);
      }
      function finish(error, result) {
        if(finished)return; finished=true;clearTimeout(timer);
        window.removeEventListener("message",onMessage);signal.removeEventListener("abort",onAbort);
        frame.remove(); if(error)reject(error);else resolve(result);
      }
      function onAbort(){finish(new DOMException("Stopped","AbortError"));}
      function onMessage(event){
        if(event.source!==frame.contentWindow || event.origin!==location.origin)return;
        const d=event.data;
        if(d?.type==="lwc-java-ready") frame.contentWindow.postMessage({type:"lwc-java-start",...payload},location.origin);
        else if(d?.type==="lwc-java-progress"){progress(d.message);if(d.executing)deadline(60000,"Browser compilation or execution timed out (60 seconds).");}
        else if(d?.type==="lwc-java-result")finish(null,d.result);
        else if(d?.type==="lwc-java-error")finish(new Error(d.message));
      }
      window.addEventListener("message",onMessage);signal.addEventListener("abort",onAbort,{once:true});
      deadline(150000,"The browser runtime could not start within 150 seconds. Check internet access to the CheerpJ CDN.");
      document.body.append(frame);
    });
  }
  window.LwcBrowserJava={run,splitArgs};
})();
