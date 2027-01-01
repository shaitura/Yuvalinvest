// Runs before a change is merged: this page has no build step, so a broken file would go live as it is.
// Usage: node scripts/check-site.mjs [folder]   (no dependencies)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import vm from 'node:vm';

const root = process.argv[2] || '.';
const errors = [];
const read = f => readFileSync(join(root, f), 'utf8');
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(e => e.isFile())
  .map(e => relative(root, join(e.parentPath, e.name)).replaceAll('\\', '/'))
  .filter(f => !/^(\.git|node_modules|vendor)\//.test(f));

let scripts = 0;
for (const f of files.filter(f => extname(f) === '.html')) {
  const html = read(f).replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' ')); // keeps line numbers
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const src = m[1].match(/\bsrc="([^"]+)"/)?.[1];
    if (src) {
      if (!/^https?:/.test(src) && !existsSync(join(root, src.split('?')[0]))) errors.push(`${f}: missing file ${src}`);
      continue;
    }
    scripts++;
    const line = html.slice(0, m.index).split('\n').length;
    try { new vm.Script(m[2], { filename: f, lineOffset: line - 1 }); }
    catch (e) { errors.push(`${e.stack.split('\n')[0]}: ${e.message}`); }
  }
}
if (existsSync(join(root, 'index.html')) && scripts === 0) errors.push('no inline script found: the check is not seeing the page');

for (const f of files.filter(f => extname(f) === '.json')) {
  try { JSON.parse(read(f)); } catch (e) { errors.push(`${f}: ${e.message}`); }
}

// The repository and the page are public. A child's key must exist only in the private link.
for (const f of files.filter(f => /\.(html|js|mjs|json|md|yml|svg)$/.test(f))) {
  read(f).split('\n').forEach((l, i) => {
    if (/[?&]child=[a-z0-9]{8,}/i.test(l)) errors.push(`${f}:${i + 1}: a real child link must never be committed`);
  });
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${scripts} page scripts parse, JSON files are valid, no private link in ${files.length} files`);
