"use strict";
/* Curl Clash — synthesized WebAudio sound effects. */
/* ---------------- audio (WebAudio synth) ---------------- */
let audio = null, muted = false, slideGain = null;
function ensureAudio() {
  if (audio || muted) return;
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    const len = audio.sampleRate * 1.2;
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = last * 3.2; }
    const src = audio.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = audio.createBiquadFilter(); filt.type = "bandpass"; filt.frequency.value = 900; filt.Q.value = 0.6;
    slideGain = audio.createGain(); slideGain.gain.value = 0;
    src.connect(filt).connect(slideGain).connect(audio.destination);
    src.start();
  } catch (e) { audio = null; }
}
function clack(strength) {
  if (!audio || muted) return;
  const t = audio.currentTime;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(1900 + Math.random() * 500, t);
  o.frequency.exponentialRampToValueAtTime(700, t + 0.07);
  g.gain.setValueAtTime(Math.min(0.5, strength), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.11);
}
function chime(win) {
  if (!audio || muted) return;
  const notes = win ? [523, 659, 784, 1047] : [392, 330, 262];
  notes.forEach((f, i) => {
    const t = audio.currentTime + i * 0.14;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.4);
  });
}
