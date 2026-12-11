import { LETTERS, RIGHT_JOIN_ONLY, clusters, findPos, allWords } from './data.js';
import { STR } from './i18n.js';
import * as A from './audio.js';
import { idbGet, idbSet, idbDel, idbKeys, idbClear } from './store.js';

const VERSION = '1.0.0';
const IN_APK = /HuroufiApp/.test(navigator.userAgent); // Android app: files are already inside the APK
const ZWJ = '‍';
const WORDS = allWords();
const WORD_BY_AR = new Map(WORDS.map((w) => [w.ar, w]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view');
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

/* ---------- settings ---------- */
let lang = localStorage.getItem('lang') || 'ar';
const t = (k) => STR[lang][k] ?? STR.en[k] ?? k;
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
}
function applyTheme() {
  const th = localStorage.getItem('theme') || 'light';
  const dark = th === 'dark' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const base = (cl) => cl[0];
const joinsLeft = (ch) => !RIGHT_JOIN_ONLY.has(ch);
const normL = (ch) => ({ 'أ': 'ا', 'إ': 'ا', 'آ': 'ا' }[ch] || ch);
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }

// Render a word with one letter coloured, keeping the letters joined (ZWJ on both sides of the colour change).
function wordHTML(word, idx) {
  const cl = clusters(word);
  if (idx < 0) return esc(word);
  const before = cl.slice(0, idx).join(''), cur = cl[idx], after = cl.slice(idx + 1).join('');
  const jp = idx > 0 && joinsLeft(base(cl[idx - 1]));
  const jn = idx < cl.length - 1 && joinsLeft(base(cur));
  return `${esc(before)}${jp ? ZWJ : ''}<span class="hl">${jp ? ZWJ : ''}${esc(cur)}${jn ? ZWJ : ''}</span>${jn ? ZWJ : ''}${esc(after)}`;
}
function forms(c) {
  const jl = joinsLeft(c);
  return { iso: c, ini: jl ? c + ZWJ : c, med: jl ? ZWJ + c + ZWJ : ZWJ + c, fin: ZWJ + c };
}
const sayLetter = (L) => A.say('L:' + L.id, `assets/audio/letters/${L.id}.mp3`, L.name);
const saySound = (L) => A.say('S:' + L.id, `assets/audio/letters/${L.id}-s.mp3`, L.c + 'َ');
const sayWord = (w) => A.say('W:' + w.id, `assets/audio/words/${w.id}.mp3`, w.ar);
const firstLetter = (w) => normL(base(clusters(w.ar)[0]));

/* ---------- router ---------- */
const routes = { home, letters, listen, read, quiz, record, settings };
let cleanup = null;
function go() {
  if (cleanup) { cleanup(); cleanup = null; }
  A.stop();
  const [name, arg] = (location.hash.slice(1) || 'home').split('/');
  const fn = routes[name] || home;
  $$('#rail button').forEach((b) => { if (b.dataset.go === (routes[name] ? name : 'home')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  view.scrollTop = 0;
  fn(arg);
}
$('#rail').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) location.hash = b.dataset.go; });
addEventListener('hashchange', go);

/* ---------- home ---------- */
function home() {
  const learned = ls.get('learned', []);
  const best = ls.get('best', 0);
  const tile = (go, em, bg, k) => `<button class="tile" style="background:${bg}" data-go="${go}"><span class="em">${em}</span>${t('t_' + k)}<small>${t('t_' + k + '_s')}</small></button>`;
  view.innerHTML = `<div class="page">
    <section class="hero"><img src="assets/logo-160.png" alt="Froggy logo"><div><h1>${t('hello')}</h1><p>${t('hello_sub')}</p></div></section>
    <div class="tiles">
      ${tile('letters', '<span class="ar" style="font-weight:800">أ ب ت</span>', 'var(--sky)', 'letters')}
      ${tile('listen', '👂', 'var(--green)', 'listen')}
      ${tile('read', '📖', 'var(--yellow)', 'read')}
      ${tile('quiz', '⚡', 'var(--coral)', 'quiz')}
      ${tile('record', '🎤', '#C9B8EE', 'record')}
    </div>
    <div class="card"><div class="head"><h3 style="flex:1">${t('learned')}: ${learned.length} / 28</h3><span class="pill">🏆 ${t('best')}: ${best}</span></div>
      <div class="progress" style="margin-top:12px"><i style="width:${(learned.length / 28) * 100}%"></i></div></div>
    <p class="foot">${t('copyright')}</p>
  </div>`;
  view.onclick = (e) => { const b = e.target.closest('[data-go]'); if (b) location.hash = b.dataset.go; };
}

/* ---------- letters ---------- */
function letters(arg) {
  let i = Math.max(0, LETTERS.findIndex((L) => L.id === arg));
  const heard = ls.get('heard', {});
  function render(autoplay) {
    const L = LETTERS[i]; const learned = new Set(ls.get('learned', []));
    const f = forms(L.c);
    const wcard = (k) => {
      const [ar, en, pic] = L.w[k]; const w = WORD_BY_AR.get(ar);
      return `<button class="word" data-word="${w.id}"><span class="tag ${k}">${t('p_' + k)}</span><span class="pic">${pic}</span>
        <span class="ar-word">${wordHTML(ar, findPos(ar, L.c, k))}</span><span class="en">${esc(en)}</span></button>`;
    };
    view.innerHTML = `<div class="page"><div class="head"><h1>${t('letters_title')}</h1><span class="pill">⭐ ${learned.size} / 28</span></div>
      <div class="two">
        <div class="card" style="padding:16px"><div class="grid28">${LETTERS.map((X, k) => `<button class="lt" data-i="${k}" aria-current="${k === i}" aria-label="${X.en}">${X.c}${learned.has(X.id) ? '<span class="star">⭐</span>' : ''}</button>`).join('')}</div></div>
        <div class="detail">
          <div class="card big-row"><div class="big-letter" aria-hidden="true">${L.c}</div>
            <div class="big-info"><h2><span class="ar">${L.name}</span> <small style="font-size:20px;color:var(--muted)">· ${L.en}</small></h2>
              <div class="btn-row"><button class="btn" data-act="name">🔊 ${t('name')}</button><button class="btn alt" data-act="sound">🔈 ${t('sound')} <span class="ar">${L.c}َ</span></button></div></div></div>
          <div class="forms">${[['iso', f.iso], ['ini', f.ini], ['med', f.med], ['fin', f.fin]].map(([k, s]) => `<div class="form"><b>${s}</b><span>${t('f_' + k)}</span></div>`).join('')}</div>
          <div class="words">${['i', 'm', 'f'].map(wcard).join('')}</div>
          <div class="nav-row"><button class="btn alt small" data-act="prev">${lang === 'ar' ? '→' : '←'} ${t('prev')}</button><button class="btn small" data-act="next">${t('next')} ${lang === 'ar' ? '←' : '→'}</button></div>
        </div></div></div>`;
    if (autoplay) sayLetter(L);
  }
  function mark(wid) {
    const L = LETTERS[i]; const s = new Set(heard[L.id] || []); s.add(wid); heard[L.id] = [...s]; ls.set('heard', heard);
    if (s.size >= 3) { const l = new Set(ls.get('learned', [])); if (!l.has(L.id)) { l.add(L.id); ls.set('learned', [...l]); A.fx('correct'); render(false); } }
  }
  view.onclick = (e) => {
    const lt = e.target.closest('[data-i]'); if (lt) { i = +lt.dataset.i; history.replaceState(null, '', '#letters/' + LETTERS[i].id); render(true); return; }
    const wb = e.target.closest('[data-word]'); if (wb) { const w = WORDS.find((x) => x.id === wb.dataset.word); sayWord(w); mark(w.id); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const L = LETTERS[i];
    if (b.dataset.act === 'name') sayLetter(L);
    if (b.dataset.act === 'sound') saySound(L);
    if (b.dataset.act === 'prev' || b.dataset.act === 'next') { i = (i + (b.dataset.act === 'next' ? 1 : 27)) % 28; history.replaceState(null, '', '#letters/' + LETTERS[i].id); render(true); }
  };
  render(!!arg);
}

/* ---------- question engine (listen, read, quiz) ---------- */
function makeQ(type) {
  if (type === 'letter' || type === 'sound') {
    const L = pick(LETTERS); const opts = shuffle([L, ...shuffle(LETTERS.filter((x) => x !== L)).slice(0, 3)]);
    return { type, prompt: t('q_hear_letter'), play: () => (type === 'sound' ? saySound(L) : sayLetter(L)), show: '',
      choices: opts.map((o) => ({ html: o.c, ok: o === L })), cls: '' };
  }
  const w = pick(WORDS);
  const others = shuffle(WORDS.filter((x) => x.pic !== w.pic && x.ar !== w.ar));
  if (type === 'word') {
    const opts = shuffle([w, ...others.slice(0, 3)]);
    return { type, prompt: t('q_hear_word'), play: () => sayWord(w), choices: opts.map((o) => ({ html: o.pic, ok: o === w })), cls: 'pic', after: () => {} };
  }
  if (type === 'w2p') {
    const opts = shuffle([w, ...others.slice(0, 2)]);
    return { type, prompt: t('q_read_w2p'), show: `<div class="q-show">${esc(w.ar)}</div>`, choices: opts.map((o) => ({ html: o.pic, ok: o === w })), cls: 'pic', three: true, after: () => sayWord(w) };
  }
  if (type === 'p2w') {
    const opts = shuffle([w, ...others.slice(0, 2)]);
    return { type, prompt: t('q_read_p2w'), show: `<div class="q-pic">${w.pic}</div>`, choices: opts.map((o) => ({ html: esc(o.ar), ok: o === w })), cls: 'wordc', three: true, after: () => sayWord(w) };
  }
  if (type === 'first') {
    const fl = firstLetter(w); const L = LETTERS.find((x) => x.c === fl);
    const opts = shuffle([L, ...shuffle(LETTERS.filter((x) => x !== L)).slice(0, 3)]);
    return { type, prompt: t('q_first'), show: `<div class="q-pic" style="font-size:72px">${w.pic}</div><div class="q-show">${esc(w.ar)}</div>`, choices: opts.map((o) => ({ html: o.c, ok: o === L })), cls: '', after: () => sayWord(w) };
  }
}
function qHTML(q) {
  return `${q.play ? `<button class="round" data-act="replay" aria-label="${t('play_again')}" style="width:96px;height:96px;font-size:44px">🔊</button>` : ''}
    <div class="q-prompt">${q.prompt}</div>${q.show || ''}
    <div class="choices ${q.three ? 'three' : ''}">${q.choices.map((c, k) => `<button class="choice ${q.cls}" data-c="${k}">${c.html}</button>`).join('')}</div>`;
}

function practice(kind) {
  const modes = kind === 'listen' ? ['letter', 'sound', 'word'] : ['w2p', 'p2w', 'first'];
  const labels = kind === 'listen' ? { letter: 'mode_letter', sound: 'mode_sound', word: 'mode_word' } : { w2p: 'mode_w2p', p2w: 'mode_p2w', first: 'mode_first' };
  let mode = ls.get(kind + 'Mode', modes[0]); if (!modes.includes(mode)) mode = modes[0];
  let right = 0, total = 0, q, locked = false, timer;
  function next() {
    locked = false; q = makeQ(mode);
    $('#qa').innerHTML = qHTML(q) + `<div class="feedback" id="fb"></div>`;
    $('#sc').textContent = `✅ ${right} / ${total}`;
    if (q.play) setTimeout(q.play, 250);
  }
  view.innerHTML = `<div class="page"><div class="head"><h1>${t(kind + '_title')}</h1>
    <div class="seg" role="group">${modes.map((m) => `<button data-mode="${m}" aria-pressed="${m === mode}">${t(labels[m])}</button>`).join('')}</div>
    <span class="pill score" id="sc"></span></div>
    <div class="card q-card" id="qa"></div></div>`;
  view.onclick = (e) => {
    const m = e.target.closest('[data-mode]'); if (m) { mode = m.dataset.mode; ls.set(kind + 'Mode', mode); $$('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode)); next(); return; }
    if (e.target.closest('[data-act="replay"]')) { q.play && q.play(); return; }
    const c = e.target.closest('[data-c]'); if (!c || locked) return;
    const ch = q.choices[+c.dataset.c];
    if (ch.ok) {
      locked = true; c.classList.add('ok'); total++; right++; A.fx('correct'); $('#fb').textContent = t('great');
      $('#sc').textContent = `✅ ${right} / ${total}`;
      Promise.resolve(q.after && q.after()).then(() => { timer = setTimeout(next, 700); });
    } else {
      total++; c.classList.add('no'); A.fx('wrong'); $('#fb').textContent = t('try_again'); $('#sc').textContent = `✅ ${right} / ${total}`;
      setTimeout(() => c.classList.remove('no'), 400); if (q.play) setTimeout(q.play, 500);
    }
  };
  cleanup = () => clearTimeout(timer);
  next();
}
function listen() { practice('listen'); }
function read() { practice('read'); }

/* ---------- speed quiz ---------- */
function quiz() {
  const DUR = 60; let score, combo, left, q, tick, locked, ended = false;
  const types = ['letter', 'first', 'p2w', 'word', 'w2p'];
  function startScreen() {
    view.innerHTML = `<div class="page"><div class="card quiz-start"><div class="em">⚡🐸⏱️</div><h1 style="font-size:40px">${t('quiz_title')}</h1>
      <p class="sub" style="max-width:560px;font-size:18px">${t('quiz_desc')}</p><span class="pill">🏆 ${t('best')}: ${ls.get('best', 0)}</span>
      <button class="btn yellow" data-act="start" style="min-width:240px;font-size:24px">▶ ${t('start')}</button></div></div>`;
  }
  async function countdown() {
    A.audioCtx();
    const card = $('.quiz-start');
    for (const n of [3, 2, 1]) { if (ended) return; card.innerHTML = `<div class="count">${n}</div>`; A.fx('beep'); await new Promise((r) => setTimeout(r, 750)); }
    if (ended) return;
    A.fx('go'); run();
  }
  function run() {
    score = 0; combo = 0; left = DUR;
    view.innerHTML = `<div class="page"><div class="quiz-top"><span class="pill score">⏱️ <span id="tl">${left}</span></span><div class="timer" id="tb"><i style="width:100%"></i></div>
      <span class="pill score">⭐ <span id="qs">0</span></span><span class="pill score combo" id="cb" hidden></span></div>
      <div class="card q-card" id="qa"></div></div>`;
    A.startMusic();
    nextQ();
    const t0 = performance.now();
    tick = setInterval(() => {
      left = Math.max(0, DUR - Math.floor((performance.now() - t0) / 1000));
      $('#tl').textContent = left; $('#tb > i').style.width = (left / DUR) * 100 + '%';
      if (left <= 10) { $('#tb').classList.add('hot'); A.speedMusic(1.12); }
      if (left === 0) end();
    }, 250);
  }
  function nextQ() {
    locked = false; q = makeQ(pick(types)); $('#qa').innerHTML = qHTML(q);
    if (q.play) setTimeout(q.play, 150);
  }
  function end() {
    clearInterval(tick); A.stopMusic(); A.stop(); A.fx('fanfare');
    const best = ls.get('best', 0); const nb = score > best; if (nb) ls.set('best', score);
    const stars = score >= 200 ? 3 : score >= 100 ? 2 : score >= 30 ? 1 : 0;
    view.innerHTML = `<div class="page"><div class="card quiz-start"><img src="assets/logo-160.png" alt="" style="width:160px;height:160px"><h1 style="font-size:40px">${t('time_up')}</h1>
      <div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <h2 style="font-size:32px">${t('your_score')}: ${score}</h2>${nb ? `<span class="pill" style="background:var(--yellow);color:#1B1F3B">🏆 ${t('new_best')}</span>` : `<span class="pill">🏆 ${t('best')}: ${best}</span>`}
      <button class="btn" data-act="start" style="min-width:240px">🔁 ${t('play_more')}</button></div></div>`;
  }
  view.onclick = (e) => {
    if (e.target.closest('[data-act="start"]')) { if (!$('.quiz-start')) startScreen(); countdown(); return; }
    if (e.target.closest('[data-act="replay"]')) { q && q.play && q.play(); return; }
    const c = e.target.closest('[data-c]'); if (!c || locked || !q) return;
    if (q.choices[+c.dataset.c].ok) {
      locked = true; combo++; score += 10 + Math.min(combo - 1, 5) * 2; c.classList.add('ok'); A.fx('correct');
      $('#qs').textContent = score; const cb = $('#cb'); cb.hidden = combo < 2; cb.textContent = `🔥 ${t('combo')} ×${combo}`;
      setTimeout(() => { if (left > 0) nextQ(); }, 350);
    } else {
      combo = 0; $('#cb').hidden = true; c.classList.add('no'); A.fx('wrong'); setTimeout(() => c.classList.remove('no'), 350);
    }
  };
  cleanup = () => { ended = true; clearInterval(tick); A.stopMusic(); };
  startScreen();
}

/* ---------- record ---------- */
function record() {
  let tab = ls.get('recTab', 'letters'); let sel = 0; let mediaRec = null, stream = null, stopT;
  let teacher = ls.get('teacherMode', false);
  const items = () => (tab === 'letters'
    ? LETTERS.map((L) => ({ key: 'L:' + L.id, label: L.c, big: `<span>${L.c}</span>`, model: () => A.loadBuffer(`assets/audio/letters/${L.id}.mp3`), say: () => sayLetter(L), text: L.name }))
    : WORDS.map((w) => ({ key: 'W:' + w.id, label: w.ar, big: `<span class="pic">${w.pic}</span><span>${esc(w.ar)}</span>`, model: () => A.loadBuffer(`assets/audio/words/${w.id}.mp3`), say: () => sayWord(w), text: w.ar })));
  let mineKeys = new Set();
  async function render() {
    mineKeys = new Set(await idbKeys('mine').catch(() => []));
    const list = items(); const it = list[sel];
    view.innerHTML = `<div class="page"><div class="head"><h1>${t('record_title')}</h1>
      <div class="seg"><button data-tab="letters" aria-pressed="${tab === 'letters'}">${t('rec_letters')}</button><button data-tab="words" aria-pressed="${tab === 'words'}">${t('rec_words')}</button></div>
      <button class="btn small ${teacher ? '' : 'alt'}" data-act="teacher" aria-pressed="${teacher}">🧑‍🏫 ${t('teacher_mode')}: ${teacher ? t('on') : t('off')}</button></div>
      ${teacher ? `<p class="sub">${t('teacher_mode_s')}</p>` : ''}
      <div class="two"><div class="card"><div class="chips">${list.map((x, k) => `<button class="chip" data-s="${k}" aria-current="${k === sel}">${esc(x.label)}${mineKeys.has(x.key) ? ' <span class="ok">✅</span>' : ''}</button>`).join('')}</div></div>
        <div class="card rec-stage ${teacher ? 'teacher' : ''}">
          <div class="rec-item">${it.big}</div>
          <p class="sub" id="hint">${t('rec_hint')}</p>
          <div class="btn-row" style="justify-content:center;align-items:center">
            <button class="btn alt" data-act="model">🔊 ${t('listen_model')}</button>
            <button class="rec-btn" data-act="rec" aria-label="${t('rec')}">🎤</button>
            <button class="btn green" data-act="mine" id="bm">▶ ${t('play_mine')}</button>
          </div>
          <button class="btn yellow" data-act="compare" id="bc">🔁 ${t('compare')}</button>
          <div class="waves"><div class="wave"><b>🧑‍🏫 ${t('model')}</b><canvas id="cv1" width="400" height="72"></canvas></div>
            <div class="wave"><b>🧒 ${t('mine')}</b><canvas id="cv2" width="400" height="72"></canvas><small id="nr" class="sub"></small></div></div>
          ${teacher ? `<button class="btn coral small" data-act="delteacher">🗑 ${t('del_teacher')}</button>` : ''}
        </div></div></div>`;
    drawModel(); drawMine();
  }
  const cur = () => items()[sel];
  async function modelBuf() {
    const it = cur(); const tr = await idbGet('teacher', it.key).catch(() => null);
    if (tr && (localStorage.getItem('voice') || 'auto') !== 'bundled') return A.blobBuffer(tr.blob);
    return it.model();
  }
  async function mineBuf() { const r = await idbGet(teacher ? 'teacher' : 'mine', cur().key).catch(() => null); return r ? A.blobBuffer(r.blob) : null; }
  function draw(cv, buf, color) {
    if (!cv) return; const g = cv.getContext('2d'); const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
    if (!buf) { g.fillStyle = 'rgba(128,128,128,.3)'; g.fillRect(0, H / 2 - 1, W, 2); return; }
    const d = buf.getChannelData(0); const n = 80; const step = Math.floor(d.length / n); let max = 0.01; const vals = [];
    for (let k = 0; k < n; k++) { let s = 0; for (let j = 0; j < step; j += 8) s = Math.max(s, Math.abs(d[k * step + j] || 0)); vals.push(s); max = Math.max(max, s); }
    g.fillStyle = color; const bw = W / n;
    vals.forEach((v, k) => { const h = Math.max(2, (v / max) * (H - 8)); g.beginPath(); g.roundRect ? g.roundRect(k * bw + 1, (H - h) / 2, bw - 2, h, 2) : g.rect(k * bw + 1, (H - h) / 2, bw - 2, h); g.fill(); });
  }
  async function drawModel() { try { draw($('#cv1'), await modelBuf(), '#1268B5'); } catch (e) { draw($('#cv1'), null); } }
  async function drawMine() { const b = await mineBuf().catch(() => null); draw($('#cv2'), b, '#9BCB3B'); const nr = $('#nr'); if (nr) nr.textContent = b ? '' : t('no_rec'); }
  function pickMime() {
    const c = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];
    return window.MediaRecorder ? c.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '' : null;
  }
  async function startRec(btn) {
    const mime = pickMime();
    if (mime === null || !navigator.mediaDevices?.getUserMedia) { toast(t('mic_none')); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast(t('mic_denied')); return; }
    A.stop();
    const chunks = []; const key = cur().key; const store = teacher ? 'teacher' : 'mine';
    mediaRec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    mediaRec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mediaRec.onstop = async () => {
      stream.getTracks().forEach((tr) => tr.stop()); stream = null;
      const blob = new Blob(chunks, { type: mediaRec.mimeType || mime || 'audio/webm' }); mediaRec = null;
      await idbSet(store, key, { blob, at: Date.now() });
      btn.classList.remove('on'); btn.textContent = '🎤';
      if (teacher) toast(t('saved_teacher'));
      const chip = $(`.chip[data-s="${sel}"]`); if (chip && !teacher && !chip.querySelector('.ok')) chip.insertAdjacentHTML('beforeend', ' <span class="ok">✅</span>');
      drawMine(); if (teacher) drawModel();
      try { A.playBuffer(await A.blobBuffer(blob)); } catch (e) {}
    };
    mediaRec.start(); btn.classList.add('on'); btn.textContent = '⏹';
    stopT = setTimeout(stopRec, tab === 'letters' ? 4000 : 6000);
  }
  function stopRec() { clearTimeout(stopT); if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop(); }
  view.onclick = async (e) => {
    const tb = e.target.closest('[data-tab]'); if (tb) { stopRec(); tab = tb.dataset.tab; ls.set('recTab', tab); sel = 0; render(); return; }
    const s = e.target.closest('[data-s]'); if (s) { stopRec(); sel = +s.dataset.s; render(); setTimeout(() => cur().say(), 100); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'teacher') { teacher = !teacher; ls.set('teacherMode', teacher); render(); }
    if (act === 'model') { cur().say(); }
    if (act === 'rec') { if (mediaRec) stopRec(); else startRec(b); }
    if (act === 'mine') { const m = await mineBuf(); if (m) A.playBuffer(m); else toast(t('no_rec')); }
    if (act === 'compare') { const m = await mineBuf(); await cur().say(); await new Promise((r) => setTimeout(r, 300)); if (m) A.playBuffer(m); else toast(t('no_rec')); }
    if (act === 'delteacher') { await idbDel('teacher', cur().key); drawModel(); drawMine(); }
  };
  cleanup = () => { stopRec(); if (stream) stream.getTracks().forEach((tr) => tr.stop()); };
  render();
}

/* ---------- settings + about ---------- */
async function settings() {
  const seg = (key, opts, val) => `<div class="seg" data-key="${key}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === val}">${l}</button>`).join('')}</div>`;
  const get = (k, d) => localStorage.getItem(k) || d;
  view.innerHTML = `<div class="page"><div class="head"><h1>${t('settings_title')}</h1></div>
    <div class="card">
      <div class="set-row"><h3>🌐 ${t('s_lang')}</h3>${seg('lang', [['ar', 'العربية'], ['en', 'English']], lang)}</div>
      <div class="set-row"><h3>🌓 ${t('s_theme')}</h3>${seg('theme', [['light', t('light')], ['dark', t('dark')], ['auto', t('auto')]], get('theme', 'light'))}</div>
      <div class="set-row"><div><h3>🗣️ ${t('s_voice')}</h3><p>${t('s_voice_s')}</p></div>${seg('voice', [['auto', t('v_auto')], ['bundled', t('v_bundled')], ['device', t('v_device')]], get('voice', 'auto'))}</div>
      <div class="set-row"><h3>🎵 ${t('s_music')}</h3>${seg('music', [['on', t('on')], ['off', t('off')]], get('music', 'on'))}</div>
      <div class="set-row"><h3>🔔 ${t('s_sfx')}</h3>${seg('sfx', [['on', t('on')], ['off', t('off')]], get('sfx', 'on'))}</div>
      <div class="set-row"><h3>📴 ${t('s_offline')}</h3><span class="pill" id="off">…</span></div>
      <div class="set-row"><div><h3>♻️ ${t('s_reset')}</h3><p>${t('s_reset_s')}</p></div><button class="btn coral small" data-act="reset">${t('reset')}</button></div>
    </div>
    <div class="card about"><img src="assets/logo-160.png" alt="Froggy logo"><div><h2 style="font-size:28px"><span class="ar">حُرُوفِي</span> · My Arabic Letters</h2>
      <p class="sub">${t('version')} ${VERSION} · ${t('owner')}: ${lang === 'ar' ? 'علي' : 'Ali'}</p><p class="sub">${t('made_for')}</p><p class="sub">${t('copyright')}</p></div></div>
    <p class="foot">${t('copyright')}</p></div>`;
  view.onclick = async (e) => {
    const b = e.target.closest('[data-v]');
    if (b) {
      const key = b.closest('[data-key]').dataset.key; const v = b.dataset.v;
      if (key === 'voice' && v === 'device' && !A.hasDeviceVoice()) toast(t('device_voice_missing'));
      localStorage.setItem(key, v);
      if (key === 'lang') { lang = v; applyLang(); }
      if (key === 'theme') applyTheme();
      settings(); return;
    }
    if (e.target.closest('[data-act="reset"]')) { ['learned', 'heard', 'best'].forEach((k) => localStorage.removeItem(k)); await idbClear('mine').catch(() => {}); toast(t('reset_done')); }
  };
  const off = $('#off');
  if (IN_APK) { off.textContent = t('offline_ok'); return; }
  if (!('serviceWorker' in navigator) || !isSecureContext) { off.textContent = t('offline_no'); return; }
  const names = await caches.keys().catch(() => []);
  off.textContent = names.some((n) => n.startsWith('huroufi-')) && navigator.serviceWorker.controller ? t('offline_ok') : t('offline_wait');
}

/* ---------- boot ---------- */
applyTheme(); applyLang();
if (!IN_APK && 'serviceWorker' in navigator && isSecureContext) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'cached' && location.hash.startsWith('#settings')) settings(); });
}
navigator.storage?.persist?.();
setTimeout(() => {
  const sp = $('#splash'); sp.style.opacity = '0'; $('#app').hidden = false; go();
  setTimeout(() => sp.remove(), 300);
}, 1500);
