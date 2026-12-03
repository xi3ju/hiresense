/* HireSense analysis worker (TRACEN: heavy work off the main thread).
   Runs the pure analysis core in a Web Worker so scoring never blocks the
   page. Loads analysis-core.js with importScripts, listens for messages,
   runs runAnalysis, and posts the result (or an error) back. The main page
   falls back to synchronous runAnalysis if Workers are unavailable or this
   worker errors, so the page still works everywhere. */
importScripts("analysis-core.js");

self.onmessage = function(e){
  var d = e.data || {};
  try{
    var result = runAnalysis(d.resumeText || "", d.jdText || "", d.fileName || "Pasted resume text");
    self.postMessage({ ok: true, result: result });
  }catch(err){
    self.postMessage({ ok: false, error: (err && err.message) ? err.message : String(err) });
  }
};
