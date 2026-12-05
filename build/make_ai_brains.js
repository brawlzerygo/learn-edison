// Writes the format brains (js/ai/<format>.js, each owned by its format engine) into js/ai.js's BRAINS block, the way the ROLES and
// LEARNED blocks are written, so the game still loads one file. Run after editing a brain: node build/make_ai_brains.js
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const FORMATS = ['edison', 'goat', 'pc'];   // a new format adds its brain here (pc: Perfect Circle, 2026-12-04)
const file = path.join(ROOT, 'js/ai.js'), src = fs.readFileSync(file, 'utf8');
const body = FORMATS.map(f => {
  const t = fs.readFileSync(path.join(ROOT, 'js/ai', f + '.js'), 'utf8').replace(/^\/\*[\s\S]*?\*\/\s*/, '').trim().replace(/;$/, '');
  new Function('return ' + t)();   // must be plain data that parses
  return `  ${f}: ${t},`;
}).join('\n');
const out = src.replace(/(\/\/ BRAINS:BEGIN[^\n]*\n)[\s\S]*?(\/\/ BRAINS:END)/, (_, a, b) => `${a}const BRAINS = {\n${body}\n};\n${b}`);
if (out === src && !/const BRAINS = \{\n/.test(src)) throw new Error('BRAINS block not found in js/ai.js');
fs.writeFileSync(file, out); console.log('BRAINS written:', FORMATS.join(', '));
