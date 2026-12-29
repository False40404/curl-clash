"use strict";
/* Curl Clash — stone physics: launch, friction, curl, collisions, sweeping. */
/* ---------------- helpers ---------------- */
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const speed = s => Math.hypot(s.vx, s.vy);
const anyMoving = () => stones.some(s => !s.dead && speed(s) > 4);

function newStone(team) {
  return { x: START.x, y: START.y, vx: 0, vy: 0, team, spin: 0, angle: -Math.PI / 2, trail: [], dead: false, touched: false, fresh: true };
}
function launch(stone, angle, power, spin) {
  stone.vx = Math.cos(angle) * power;
  stone.vy = Math.sin(angle) * power;
  stone.spin = spin;
  stone.fresh = false; stone.enteredHouse = false; slowmoT = 0;
  lastThrowTeam = stone.team;
  phase = "sliding";
  $("sweepBtn").disabled = stone.team !== "red";
  msg(stone.team === "red" ? "Sliding… hold SPACE / SWEEP to carry it!" : "CPU stone sliding…");
}

/* ---------------- physics ---------------- */
function stepPhysics(dt) {
  const sub = 4, h = dt / sub;
  for (let k = 0; k < sub; k++) {
    for (const s of stones) {
      if (s.dead) continue;
      const sp = speed(s);
      if (sp <= 0) continue;
      // curl: lateral acceleration, stronger as stone slows; sweeping straightens it
      if (s.spin !== 0 && sp > 6) {
        const curlAmt = CURL * Math.min(1, 130 / sp) * (sweeping && s.team === "red" ? 0.45 : 1);
        const px = -s.vy / sp, py = s.vx / sp;   // perpendicular
        s.vx += px * curlAmt * s.spin * h;
        s.vy += py * curlAmt * s.spin * h;
      }
      // friction
      const fr = FRICTION * (sweeping && s.team === "red" && phase === "sliding" ? SWEEP_FACTOR : 1);
      const nsp = Math.max(0, sp - fr * h);
      if (nsp === 0) { s.vx = 0; s.vy = 0; }
      else { const f = nsp / sp; s.vx *= f; s.vy *= f; }
      s.x += s.vx * h; s.y += s.vy * h;
      s.angle += s.spin * h * 1.6 + (sp > 4 ? h * 0.15 : 0);
      // side walls bounce with decay
      if (s.x < WALL_L + STONE_R) { s.x = WALL_L + STONE_R; s.vx = Math.abs(s.vx) * WALL_REST; clack(0.12); }
      if (s.x > WALL_R - STONE_R) { s.x = WALL_R - STONE_R; s.vx = -Math.abs(s.vx) * WALL_REST; clack(0.12); }
      if (s.y > H - 14 - STONE_R) { s.y = H - 14 - STONE_R; s.vy = -Math.abs(s.vy) * WALL_REST; }
      if (!s.enteredHouse && dist(s, HOUSE) <= HOUSE_R && sp > 25 && sp < 260) {
        s.enteredHouse = true; triggerSlowmo();
      }
      // out of play
      if (s.y < BACK_Y) { s.dead = true; s.vx = s.vy = 0; }
    }
    // stone-stone elastic collisions (equal mass)
    for (let i = 0; i < stones.length; i++) {
      const a = stones[i]; if (a.dead) continue;
      for (let j = i + 1; j < stones.length; j++) {
        const b = stones[j]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy, min = STONE_R * 2;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
        const overlap = (min - d) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap;
        b.x += nx * overlap; b.y += ny * overlap;
        const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const imp = -(1 + RESTITUTION) / 2 * vn;
          a.vx -= imp * nx; a.vy -= imp * ny;
          b.vx += imp * nx; b.vy += imp * ny;
          a.touched = b.touched = true;
          // spin transfer: struck stone picks up a hint of curl
          b.spin = Math.max(-1, Math.min(1, b.spin + a.spin * 0.25));
          clack(Math.min(0.55, Math.abs(vn) / 420));
          if (Math.abs(vn) > 190) shake = Math.min(5, Math.abs(vn) / 90);
          if (Math.abs(vn) > 75 && a.team !== b.team &&
              (dist(a, HOUSE) < HOUSE_R + 60 || dist(b, HOUSE) < HOUSE_R + 60)) triggerSlowmo();
        }
      }
    }
  }
  // trails
  for (const s of stones) {
    if (s.dead) continue;
    if (speed(s) > 12) {
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 46) s.trail.shift();
    } else if (s.trail.length) s.trail.shift();
  }
  // sweep particles
  if (sweeping && phase === "sliding") {
    const mv = stones.filter(s => !s.dead && s.team === "red" && speed(s) > 20)
                     .sort((a, b) => speed(b) - speed(a))[0];
    if (mv) for (let i = 0; i < 3; i++) {
      sweepParticles.push({
        x: mv.x + (Math.random() - .5) * 44, y: mv.y - 20 - Math.random() * 26,
        vx: (Math.random() - .5) * 60, vy: 30 + Math.random() * 50, life: 0.45
      });
    }
  }
  // brush trail: polished-ice marks where the brooms worked, fading slowly
  if (sweeping && phase === "sliding") {
    const mv = stones.filter(s => !s.dead && s.team === "red" && speed(s) > 20)
                     .sort((a, b) => speed(b) - speed(a))[0];
    if (mv) brushTrail.push({ x: mv.x, y: mv.y - 24, life: 6 });
    if (brushTrail.length > 220) brushTrail.shift();
  }
  brushTrail = brushTrail.filter(p => (p.life -= dt) > 0);
  sweepParticles = sweepParticles.filter(p => (p.life -= dt) > 0);
  for (const p of sweepParticles) { p.x += p.vx * dt; p.y += p.vy * dt; }
  if (shake > 0) shake = Math.max(0, shake - dt * 14);
}
