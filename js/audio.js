// Audio: bundled clips through Web Audio (works offline from the service-worker cache,
// and avoids Safari range-request issues), teacher recordings from IndexedDB,
// and the device's Arabic voice only as a fallback.
import { idbGet } from './store.js';

let ctx;
const cache = new Map();
let current = null;
let music = null;

export function audioCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function decode(buf) {
  const c = audioCtx();
  return new Promise((res, rej) => c.decodeAudioData(buf, res, rej));
}

export async function loadBuffer(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode);
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
}

export async function blobBuffer(blob) {
  return decode(await blob.arrayBuffer());
}

export function stop() {
  if (current) { try { current.stop(); } catch (e) {} current = null; }
  if (window.speechSynthesis) speechSynthesis.cancel();
}

export function playBuffer(buf, gain = 1) {
  stop();
  const c = audioCtx();
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(g).connect(c.destination);
  current = src;
  return new Promise((res) => { src.onended = () => { if (current === src) current = null; res(); }; src.start(); });
}

export async function fx(name) {
  if (localStorage.getItem('sfx') === 'off') return;
  try {
    const buf = await loadBuffer(`assets/audio/fx/${name}.mp3`);
    const c = audioCtx(); const s = c.createBufferSource(); s.buffer = buf;
    const g = c.createGain(); g.gain.value = 0.6; s.connect(g).connect(c.destination); s.start();
  } catch (e) {}
}

// Arabic voice on the device (fallback only).
let arVoice;
function findVoice() {
  if (!window.speechSynthesis) return null;
  const vs = speechSynthesis.getVoices();
  arVoice = vs.find((v) => /^ar/i.test(v.lang) && v.localService) || vs.find((v) => /^ar/i.test(v.lang)) || null;
  return arVoice;
}
if (window.speechSynthesis) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
export const hasDeviceVoice = () => !!(arVoice || findVoice());

export function speakDevice(text) {
  return new Promise((res) => {
    if (!hasDeviceVoice()) return res(false);
    stop();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = arVoice; u.lang = arVoice.lang; u.rate = 0.8;
    u.onend = () => res(true); u.onerror = () => res(false);
    speechSynthesis.speak(u);
  });
}

// Say an item. key = 'L:<id>', 'S:<id>' (letter sound) or 'W:<id>'. text = Arabic text.
export async function say(key, url, text) {
  const pref = localStorage.getItem('voice') || 'auto';
  if (pref !== 'bundled') {
    const rec = await idbGet('teacher', key).catch(() => null);
    if (rec) { try { return await playBuffer(await blobBuffer(rec.blob)); } catch (e) {} }
  }
  if (pref === 'device' && hasDeviceVoice()) { if (await speakDevice(text)) return; }
  try { return await playBuffer(await loadBuffer(url)); }
  catch (e) { await speakDevice(text); }
}

// Seamless looping music for the speed quiz.
export async function startMusic() {
  if (localStorage.getItem('music') === 'off') return;
  stopMusic();
  try {
    const buf = await loadBuffer('assets/audio/fx/quiz-loop.mp3');
    const c = audioCtx(); const s = c.createBufferSource();
    s.buffer = buf; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(12.8, buf.duration);
    const g = c.createGain(); g.gain.value = 0.35;
    s.connect(g).connect(c.destination); s.start();
    music = { s, g };
  } catch (e) {}
}
export function speedMusic(rate) { if (music) music.s.playbackRate.value = rate; }
export function stopMusic() {
  if (!music) return;
  const { s, g } = music; music = null;
  try { g.gain.setTargetAtTime(0, audioCtx().currentTime, 0.1); setTimeout(() => { try { s.stop(); } catch (e) {} }, 400); } catch (e) {}
}
