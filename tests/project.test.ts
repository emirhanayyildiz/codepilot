import { describe, expect, test } from 'bun:test';
import { buildProjectPreview, DEVICE_WIDTHS, EXTRA_LANGUAGES, hasIncompleteProjectBlock, isHardware, mergeFiles, parseProjectFiles, safeFileName } from '../src/lib/project';
describe('CodePilot projects', () => {
  test('keeps HTML CSS and JS as separately named files', () => {
    const files = parseProjectFiles('```html index.html\n<h1>Hello</h1>\n```\n```css style.css\nh1{color:red}\n```\n```javascript script.js\nconsole.log(42)\n```');
    expect(files.map(f => f.name)).toEqual(['index.html', 'style.css', 'script.js']);
    expect(files[2]?.code).toBe('console.log(42)');
  });
  test('ignores incomplete streamed blocks', () => {
    expect(parseProjectFiles('```html index.html\n<div>still streaming')).toEqual([]);
  });
  test('detects a truncated final file instead of applying a partial project update', () => {
    const response = '```html index.html\n<h1>Tam</h1>\n```\n```javascript script.js\nconsole.log("yarım")';
    expect(parseProjectFiles(response).map(file => file.name)).toEqual(['index.html']);
    expect(hasIncompleteProjectBlock(response)).toBe(true);
    expect(hasIncompleteProjectBlock('```html index.html\n<h1>Tam</h1>\n```')).toBe(false);
  });
  test('replaces a corrected file without deleting other project files or mutating a snapshot', () => {
    const before = [{ name: 'index.html', language: 'html', code: '<button>Old</button>' }, { name: 'style.css', language: 'css', code: 'button{color:red}' }];
    const after = mergeFiles(before, [{ name: 'style.css', language: 'css', code: 'button{color:green}' }]);
    expect(before[1]?.code).toBe('button{color:red}');
    expect(after[0]?.code).toBe('<button>Old</button>');
    expect(after[1]?.code).toBe('button{color:green}');
  });
  test('runs linked local CSS and JavaScript together only once', () => {
    const doc = buildProjectPreview([{ name: 'index.html', language: 'html', code: '<html><head><link rel="stylesheet" href="./style.css"></head><body><button>Go</button><script src="script.js"></script></body></html>' }, { name: 'style.css', language: 'css', code: 'button{color:red}' }, { name: 'script.js', language: 'javascript', code: 'console.log("linked-once")' }], 'test-token');
    expect(doc).toContain('<style>button{color:red}</style>');
    expect(doc.match(/linked-once/g)?.length).toBe(1);
    expect(doc).not.toContain('src="script.js"');
  });
  test('closes the preview bridge before the visible page content', () => {
    const doc = buildProjectPreview([{ name: 'index.html', language: 'html', code: '<!doctype html><html><head></head><body><main id="ready">Hazır</main></body></html>' }], 'test-token');
    expect(doc).toContain('})();</script>');
    expect(doc.indexOf('})();</script>')).toBeLessThan(doc.indexOf('<main id="ready">'));
  });
  test('prevents project file path traversal', () => {
    expect(safeFileName('../../index.html')).toBe('index.html');
    expect(safeFileName('/src/../main.py')).toBe('src/main.py');
  });
  test('resolves parent-relative project files and runs head scripts after page elements', () => {
    const doc = buildProjectPreview([
      { name: 'pages/index.html', language: 'html', code: '<html><head><script defer src="../script.js"></script><link rel="stylesheet" href="../style.css?v=1"></head><body><button id="go">Go</button></body></html>' },
      { name: 'script.js', language: 'javascript', code: 'document.getElementById("go").onclick=()=>42;' },
      { name: 'style.css', language: 'css', code: 'button{color:green}' },
    ], 'token');
    expect(doc).toContain('<style>button{color:green}</style>');
    expect(doc.indexOf('document.getElementById("go")')).toBeGreaterThan(doc.indexOf('<button id="go">'));
    expect(doc.match(/onclick/g)?.length).toBe(1);
  });
  test('Arduino requires a physical board', () => {
    expect(isHardware({ name: 'main.ino', language: 'arduino', code: 'void setup(){}' })).toBe(true);
  });
  test('ESP32 requires a physical board', () => {
    expect(isHardware({ name: 'main.cpp', language: 'cpp', code: '#include <WiFi.h>' })).toBe(true);
  });
  test('Raspberry Pi GPIO requires a physical board', () => {
    expect(isHardware({ name: 'main.py', language: 'python', code: 'import RPi.GPIO as GPIO' })).toBe(true);
  });
  test('normal Python remains executable', () => {
    expect(isHardware({ name: 'main.py', language: 'python', code: 'print(42)' })).toBe(false);
  });
  test('adds exactly seven languages', () => {
    expect([...EXTRA_LANGUAGES]).toEqual(['typescript', 'go', 'rust', 'php', 'ruby', 'csharp', 'kotlin']);
  });
  test('phone uses a 390 pixel viewport', () => { expect(DEVICE_WIDTHS.phone).toBe(390); });
  test('tablet uses a 768 pixel viewport', () => { expect(DEVICE_WIDTHS.tablet).toBe(768); });
  test('desktop uses a 1280 pixel viewport', () => { expect(DEVICE_WIDTHS.desktop).toBe(1280); });
});