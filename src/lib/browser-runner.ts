import type { RunResult } from './runners';

// Each run gets an isolated worker: user code cannot access the app's DOM/storage
// or lock its main thread. Discard the worker and its state after completion.
export function runInWorker(language: 'python' | 'sql', code: string): Promise<RunResult> {
  return new Promise(resolve => {
    const source = `
const cap = text => String(text).slice(-100000);
self.onmessage = async ({data}) => {
 let stdout = '', stderr = '';
 try {
  if (data.language === 'python') {
   importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
   const runtime = await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'});
   runtime.setStdout({batched: s => {stdout = cap(stdout + s + '\\n')}});
   runtime.setStderr({batched: s => {stderr = cap(stderr + s + '\\n')}});
   await runtime.loadPackagesFromImports(data.code);
   self.postMessage({kind:'running'});
   await runtime.runPythonAsync(data.code);
  } else {
   importScripts('https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js');
   const SQL = await initSqlJs({locateFile:f=>'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/'+f});
   self.postMessage({kind:'running'});
   const db = new SQL.Database();
   try {
    const results = db.exec(data.code);
    stdout = cap(results.length ? results.map(r => {
     const rows = r.values.slice(0,500);
     const widths = r.columns.map((c,i) => rows.reduce((w,row)=>Math.max(w,String(row[i]??'').length),c.length));
     const lines = [r.columns.map((c,i)=>c.padEnd(widths[i])).join(' | '), widths.map(w=>'-'.repeat(w)).join('-+-'), ...rows.map(row=>row.map((v,i)=>String(v??'').padEnd(widths[i])).join(' | '))];
     if (r.values.length>500) lines.push('İlk 500 satır gösterildi.');
     return lines.join('\\n');
    }).join('\\n\\n') : '(boş — sorgu çalıştı, satır döndürmedi)');
   } finally { db.close(); }
  }
  self.postMessage({kind:'result',result:{ok:true,stdout,stderr}});
 } catch(error) {self.postMessage({kind:'result',result:{ok:false,stdout,stderr:cap(stderr+(error.message||String(error)))}});}
};`;
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    let worker: Worker;
    try { worker = new Worker(url); }
    catch { URL.revokeObjectURL(url); resolve({ ok: false, stdout: '', stderr: 'Çalıştırıcı başlatılamadı. Tarayıcı izinlerini kontrol et.' }); return; }
    URL.revokeObjectURL(url);
    let finished = false;
    const finish = (result: RunResult) => {
      if (finished) return;
      finished = true; clearTimeout(timer); worker.terminate(); resolve(result);
    };
    let timer = setTimeout(() => finish({ ok: false, stdout: '', stderr: 'Çalıştırıcı yüklenemedi. Bağlantını kontrol edip tekrar dene.' }), 60_000);
    worker.onmessage = event => {
      if (event.data?.kind === 'running') {
        clearTimeout(timer);
        timer = setTimeout(() => finish({ ok: false, stdout: '', stderr: 'Kod 15 saniyede tamamlanmadığı için durduruldu. Sonsuz döngüleri kontrol et.' }), 15_000);
      } else if (event.data?.kind === 'result') finish(event.data.result);
    };
    worker.onerror = () => finish({ ok: false, stdout: '', stderr: 'Çalıştırıcı yüklenemedi. Bağlantını kontrol edip tekrar dene.' });
    worker.postMessage({ language, code });
  });
}