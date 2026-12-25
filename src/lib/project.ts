export type ProjectFile = { name: string; language: string; code: string };
export type ProjectVersion = { id: string; label: string; createdAt: number; files: ProjectFile[]; messageId?: string };
export type ProjectState = { files: ProjectFile[]; versions: ProjectVersion[] };
export const EXTRA_LANGUAGES = ['typescript', 'go', 'rust', 'php', 'ruby', 'csharp', 'kotlin'] as const;
export const DEVICE_WIDTHS = { phone: 390, tablet: 768, desktop: 1280 } as const;
export const EXTENSIONS: Record<string, string> = {
  html: 'html', css: 'css', javascript: 'js', js: 'js', python: 'py', py: 'py', sql: 'sql',
  'c++': 'cpp', cpp: 'cpp', c: 'c', java: 'java', typescript: 'ts', ts: 'ts', go: 'go',
  rust: 'rs', php: 'php', ruby: 'rb', csharp: 'cs', 'c#': 'cs', kotlin: 'kt', arduino: 'ino',
  ino: 'ino', micropython: 'py', json: 'json', bash: 'sh', sh: 'sh', markdown: 'md', text: 'txt',
};
export function safeFileName(name: string) {
  return name.replace(/\\/g, '/').replace(/^\.\//, '').split('/').filter(p => p && p !== '.' && p !== '..').join('/').replace(/[^a-zA-Z0-9_./-]/g, '_') || 'main.txt';
}
export function parseProjectFiles(text: string): ProjectFile[] {
  const files: ProjectFile[] = [];
  const re = /```([\w+#-]+)(?:[^\S\n]+([^\n]+))?\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    const language = match[1].toLowerCase();
    const hint = match[2]?.trim().replace(/^(?:filename|file|title)=['"]?/, '').replace(/['"]$/, '');
    const ext = EXTENSIONS[language] || 'txt';
    const name = safeFileName(hint || (language === 'html' ? 'index.html' : language === 'css' ? 'style.css' : language === 'javascript' || language === 'js' ? 'script.js' : `main.${ext}`));
    const file = { name, language, code: match[3].replace(/\n$/, '') };
    const i = files.findIndex(f => f.name === name);
    if (i < 0) files.push(file); else files[i] = file;
  }
  return files;
}
export function hasIncompleteProjectBlock(text: string): boolean {
  const opening = /```[\w+#-]+(?:[^\S\n]+[^\n]+)?\n/g;
  while (opening.exec(text)) {
    const closing = /```/g;
    closing.lastIndex = opening.lastIndex;
    const match = closing.exec(text);
    if (!match) return true;
    opening.lastIndex = closing.lastIndex;
  }
  return false;
}
export function mergeFiles(base: ProjectFile[], updates: ProjectFile[]) {
  const next = base.map(f => ({ ...f }));
  for (const file of updates) {
    const i = next.findIndex(f => f.name === file.name);
    if (i < 0) next.push({ ...file }); else next[i] = { ...file };
  }
  return next;
}
export function projectContext(files: ProjectFile[]) {
  return files.map(f => '\n```' + f.language + ' ' + f.name + '\n' + f.code + '\n```').join('\n');
}
export function isHardware(file: ProjectFile) {
  return /\.(ino)$/i.test(file.name) || /^(arduino|micropython)$/i.test(file.language) || /#include\s*[<"](?:Arduino|WiFi|ESP)|\b(?:RPi\.GPIO|machine\s+import|import\s+machine|import\s+board)\b/.test(file.code);
}
function inlineScript(code: string) { return code.replace(/<\/script/gi, '<\\/script'); }
function inlineStyle(code: string) { return code.replace(/<\/style/gi, '<\\/style'); }
export function buildProjectPreview(files: ProjectFile[], token: string, inspect = false): string {
  const html = files.find(f => f.name === 'index.html') || files.find(f => f.language === 'html');
  let doc = html?.code || '<!doctype html><html><head><meta charset="utf-8"></head><body><h1>Başlık</h1><p>Örnek metin</p><button>Buton</button></body></html>';
  const relative = (name: string) => {
    const dir = html?.name.includes('/') ? html.name.slice(0, html.name.lastIndexOf('/') + 1) : '';
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(name)) return undefined;
    const path: string[] = [];
    for (const part of (name.startsWith('/') ? name.slice(1) : dir + name).split(/[?#]/)[0].split('/')) {
      if (part === '..') path.pop(); else if (part && part !== '.') path.push(part);
    }
    return files.find(f => f.name === path.join('/'));
  };
  const used = new Set<string>();
  const linkedScripts: string[] = [];
  doc = doc.replace(/<link\b[^>]*href=["']([^"']+)["'][^>]*>/gi, (tag, name: string) => {
    const f = relative(name); if (!f || f.language !== 'css') return tag;
    used.add(f.name); return `<style>${inlineStyle(f.code)}</style>`;
  });
  doc = doc.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (tag, name: string) => {
    const f = relative(name); if (!f || !/^(javascript|js)$/.test(f.language)) return tag;
    used.add(f.name);
    const module = /\btype\s*=\s*["']module["']/i.test(tag);
    linkedScripts.push(`<script${module ? ' type="module"' : ''}>${inlineScript(f.code)}</script>`);
    return '';
  });
  const styles = files.filter(f => f.language === 'css' && !used.has(f.name)).map(f => `<style>${inlineStyle(f.code)}</style>`).join('');
  const scripts = linkedScripts.join('') + files.filter(f => /^(javascript|js)$/.test(f.language) && !used.has(f.name)).map(f => `<script>${inlineScript(f.code)}</script>`).join('');
  const bridge = `<script>(()=>{const token=${JSON.stringify(token).replace(/</g, '\\u003c')};const send=(kind,data)=>parent.postMessage({channel:'codepilot-preview',token,kind,...data},'*');window.addEventListener('error',e=>send('error',{message:e.message}));window.addEventListener('unhandledrejection',e=>send('error',{message:String(e.reason)}));const log=console.log;console.log=(...args)=>{send('log',{message:args.map(x=>typeof x==='string'?x:(()=>{try{return JSON.stringify(x)}catch{return String(x)}})()).join(' ')});log(...args)};let inspecting=${inspect};window.addEventListener('message',e=>{if(e.source===parent&&e.data?.channel==='codepilot-preview'&&e.data?.token===token&&e.data?.kind==='inspect')inspecting=Boolean(e.data.enabled)});document.addEventListener('click',e=>{if(!inspecting)return;e.preventDefault();e.stopPropagation();const el=e.target;if(!(el instanceof Element))return;let parts=[],node=el;while(node&&node.tagName!=='HTML'){let part=node.tagName.toLowerCase();if(node.id){parts.unshift('#'+CSS.escape(node.id));break}if(node.parentElement){const siblings=Array.from(node.parentElement.children).filter(x=>x.tagName===node.tagName);if(siblings.length>1)part+=':nth-of-type('+(siblings.indexOf(node)+1)+')'}parts.unshift(part);node=node.parentElement}send('select',{selector:parts.join(' > '),text:(el.textContent||'').slice(0,160)});},true);})();</script>`;
  if (/<head[^>]*>/i.test(doc)) doc = doc.replace(/<head[^>]*>/i, tag => tag + bridge + styles);
  else doc = bridge + styles + doc;
  return /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, scripts + '</body>') : doc + scripts;
}