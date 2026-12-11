import { LETTERS, findPos, clusters, allWords } from '../js/data.js';
const norm = (ch) => ({ 'أ': 'ا', 'إ': 'ا', 'آ': 'ا' }[ch] || ch);
let bad=0;
for (const L of LETTERS) for (const k of ['i','m','f']) {
  const w=L.w[k][0]; const p=findPos(w,L.c,k); const cl=clusters(w);
  if (p<0 || norm(cl[p][0])!==L.c) { bad++; console.log('BAD',L.c,k,w,p); }
}
console.log('letters',LETTERS.length,'bad',bad,'words',allWords().length);
import fs from 'fs';
fs.writeFileSync('/tmp/tts/manifest.json', JSON.stringify({letters:LETTERS.map(l=>({id:l.id,name:l.name,c:l.c})), words:allWords()}));
