// Lists every app file, hashes them, and writes sw.js so the whole app is cached for offline use.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const files = ['./', './index.html', './manifest.webmanifest'];
const walk = (d) => fs.readdirSync(path.join(root, d)).forEach((f) => {
  const rel = path.join(d, f); const st = fs.statSync(path.join(root, rel));
  if (st.isDirectory()) walk(rel); else if (!/\.(txt|md)$/.test(f)) files.push('./' + rel.split(path.sep).join('/'));
});
['css', 'js', 'assets'].forEach(walk);
const h = crypto.createHash('sha256');
for (const f of files) if (f !== './') h.update(f).update(fs.readFileSync(path.join(root, f)));
const version = h.digest('hex').slice(0, 10);
const tpl = fs.readFileSync(path.join(root, 'tools/sw.template.js'), 'utf8');
fs.writeFileSync(path.join(root, 'sw.js'), tpl.replace('__VERSION__', version).replace('__ASSETS__', JSON.stringify(files, null, 1)));
console.log('sw.js', version, files.length, 'files');
