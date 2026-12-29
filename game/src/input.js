"use strict";
/* Curl Clash — mouse, touch and keyboard input: aim, spin, sweep. */
/* ---------------- input ---------------- */
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  const cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
  const cy = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
  return { x: cx / viewScale, y: cy / viewScale };
}
function aimVector() {
  if (!aim) return null;
  const dx = aim.x - START.x, dy = aim.y - START.y;
  const len = Math.hypot(dx, dy);
  if (len < 14) return null;
  const power = Math.min(MAX_POWER, 120 + len * 1.15);
  return { angle: Math.atan2(dy, dx), power, frac: power / MAX_POWER };
}
canvas.addEventListener("pointerdown", e => {
  ensureAudio();
  if (phase !== "aim") return;
  canvas.setPointerCapture(e.pointerId);
  aim = toLogical(e);
});
canvas.addEventListener("pointermove", e => { if (aim && phase === "aim") aim = toLogical(e); });
function releaseAim() {
  if (!aim || phase !== "aim") { aim = null; return; }
  const v = aimVector(); aim = null;
  $("powerFill").style.width = "0%";
  if (!v) return;
  const stone = stones.find(s => s.fresh && s.team === "red");
  if (!stone) return;
  thrown.red++;
  launch(stone, v.angle, v.power, spinSel);
  updateHUD();
}
canvas.addEventListener("pointerup", releaseAim);
canvas.addEventListener("pointercancel", () => { aim = null; $("powerFill").style.width = "0%"; });

function setSpin(v) {
  spinSel = v;
  $("spinL").classList.toggle("sel", v === -1);
  $("spinN").classList.toggle("sel", v === 0);
  $("spinR").classList.toggle("sel", v === 1);
}
$("spinL").addEventListener("click", () => setSpin(-1));
$("spinN").addEventListener("click", () => setSpin(0));
$("spinR").addEventListener("click", () => setSpin(1));

const sweepBtn = $("sweepBtn");
function setSweep(on) {
  sweeping = on && phase === "sliding" && lastThrowTeam === "red";
  sweepBtn.classList.toggle("sweeping", sweeping);
}
sweepBtn.addEventListener("pointerdown", e => { e.preventDefault(); ensureAudio(); setSweep(true); });
["pointerup", "pointerleave", "pointercancel"].forEach(ev =>
  sweepBtn.addEventListener(ev, () => setSweep(false)));
window.addEventListener("keydown", e => {
  if (e.code === "Space") { e.preventDefault(); ensureAudio(); setSweep(true); }
  if (e.key === "a" || e.key === "A") setSpin(-1);
  if (e.key === "s" || e.key === "S") setSpin(0);
  if (e.key === "d" || e.key === "D") setSpin(1);
});
window.addEventListener("keyup", e => { if (e.code === "Space") setSweep(false); });
$("muteBtn").addEventListener("click", () => {
  muted = !muted;
  $("muteBtn").textContent = muted ? "Sound: Off" : "Sound: On";
  if (slideGain) slideGain.gain.value = 0;
  if (!muted) ensureAudio();
});

/* ---------------- drawing ---------------- */
