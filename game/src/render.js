"use strict";
/* Curl Clash — canvas rendering: rink, house, stones, brush trail, aim preview. */
const pebbles = [];
for (let i = 0; i < 900; i++) pebbles.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .4, a: Math.random() * .16 + .04 });

function drawRink() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#eef7fd"); g.addColorStop(.5, "#d9ecf8"); g.addColorStop(1, "#c4e0f2");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sheen bands
  ctx.fillStyle = "rgba(255,255,255,.20)";
  ctx.fillRect(0, 240, W, 46); ctx.fillRect(0, 520, W, 34);
  // pebble texture
  for (const p of pebbles) {
    ctx.fillStyle = `rgba(120,170,205,${p.a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  // side boards
  ctx.fillStyle = "#2b5d8a";
  ctx.fillRect(0, 0, WALL_L - 8, H); ctx.fillRect(WALL_R + 8, 0, W - WALL_R - 8, H);
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.fillRect(WALL_L - 10, 0, 2, H); ctx.fillRect(WALL_R + 8, 0, 2, H);
  // center line
  ctx.strokeStyle = "rgba(70,130,180,.4)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(HOUSE.x, 8); ctx.lineTo(HOUSE.x, H - 8); ctx.stroke();
  // house rings
  const ring = (r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 7); ctx.fill(); };
  ring(HOUSE_R, "#3f83c4"); ring(84, "#f4fafd"); ring(54, "#e0524a"); ring(26, "#f4fafd");
  ctx.fillStyle = "#22405e";
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 5, 0, 7); ctx.fill();
  // tee / back / hog lines
  ctx.strokeStyle = "rgba(224,82,74,.75)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(WALL_L, HOUSE.y); ctx.lineTo(WALL_R, HOUSE.y); ctx.stroke();
  ctx.strokeStyle = "rgba(70,130,180,.65)";
  ctx.beginPath(); ctx.moveTo(WALL_L, BACK_Y); ctx.lineTo(WALL_R, BACK_Y); ctx.stroke();
  ctx.strokeStyle = "rgba(224,82,74,.85)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(WALL_L, HOG_Y); ctx.lineTo(WALL_R, HOG_Y); ctx.stroke();
  ctx.fillStyle = "rgba(160,50,44,.8)"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "left";
  ctx.fillText("HOG LINE", WALL_L + 4, HOG_Y - 7);
  // delivery hack
  ctx.fillStyle = "#2b5d8a";
  ctx.fillRect(START.x - 26, START.y + 30, 52, 7);
  ctx.fillStyle = "rgba(43,93,138,.75)"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("DELIVER FROM HERE", START.x, START.y + 56);
}

function drawStone(s) {
  // trail
  if (s.trail.length > 1) {
    ctx.strokeStyle = s.team === "red" ? "rgba(255,90,77,.35)" : "rgba(77,163,255,.35)";
    ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath();
    ctx.moveTo(s.trail[0].x, s.trail[0].y);
    for (const p of s.trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  // shadow
  ctx.fillStyle = "rgba(30,60,90,.28)";
  ctx.beginPath(); ctx.ellipse(s.x + 3, s.y + 5, STONE_R, STONE_R * .82, 0, 0, 7); ctx.fill();
  // granite body
  const g = ctx.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, STONE_R + 2);
  g.addColorStop(0, "#fdfefe"); g.addColorStop(.55, "#c9d6df"); g.addColorStop(1, "#8fa5b5");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(70,95,115,.55)"; ctx.lineWidth = 1.4; ctx.stroke();
  // running band
  ctx.strokeStyle = "rgba(90,115,135,.5)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R - 3.5, 0, 7); ctx.stroke();
  // colored top + handle
  const col = s.team === "red" ? "#e23b2e" : "#2470d8";
  const colDark = s.team === "red" ? "#a81f14" : "#154a94";
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R * .62, 0, 7); ctx.fill();
  ctx.save();
  ctx.translate(s.x, s.y); ctx.rotate(s.angle);
  ctx.fillStyle = colDark;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-STONE_R * .55, -3.4, STONE_R * 1.1, 6.8, 3.4);
  else ctx.rect(-STONE_R * .55, -3.4, STONE_R * 1.1, 6.8);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.5)";
  ctx.fillRect(-STONE_R * .55, -3.4, STONE_R * 1.1, 2);
  ctx.restore();
  // highlight
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.beginPath(); ctx.ellipse(s.x - 6, s.y - 8, 5, 3.2, -.6, 0, 7); ctx.fill();
}

/* equal-mass elastic collision vs a stationary stone: returns both post-hit velocities */
function predictCollision(vx, vy, nx, ny) {
  const imp = (1 + RESTITUTION) / 2 * (vx * nx + vy * ny);
  return { ax: vx - imp * nx, ay: vy - imp * ny, bx: imp * nx, by: imp * ny };
}
function drawArrow(x, y, dx, dy, color) {
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len, uy = dy / len, ex = x + ux * len, ey = y + uy * len;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ex + ux * 9, ey + uy * 9);
  ctx.lineTo(ex - uy * 6, ey + ux * 6);
  ctx.lineTo(ex + uy * 6, ey - ux * 6);
  ctx.closePath(); ctx.fill();
}
function drawAimPreview() {
  const v = aimVector();
  if (!v || phase !== "aim") return;
  // simulate trajectory incl. friction + curl
  let x = START.x, y = START.y;
  let vx = Math.cos(v.angle) * v.power, vy = Math.sin(v.angle) * v.power;
  const pts = [{ x, y }];
  let hit = null;
  const targets = stones.filter(s => !s.dead && !s.fresh);
  const h = 1 / 60;
  for (let i = 0; i < 420; i++) {
    const sp = Math.hypot(vx, vy);
    if (sp < 8) break;
    if (spinSel !== 0) {
      const ca = CURL * Math.min(1, 130 / sp);
      vx += (-vy / sp) * ca * spinSel * h;
      vy += (vx / sp) * ca * spinSel * h;
    }
    const nsp = Math.max(0, sp - FRICTION * h);
    vx *= nsp / sp; vy *= nsp / sp;
    x += vx * h; y += vy * h;
    for (const t of targets) {
      const dx = t.x - x, dy = t.y - y, d = Math.hypot(dx, dy);
      if (d < STONE_R * 2 && d > 0.01) {
        const nx = dx / d, ny = dy / d;
        x = t.x - nx * STONE_R * 2; y = t.y - ny * STONE_R * 2;
        hit = { x, y, tx: t.x, ty: t.y, ...predictCollision(vx, vy, nx, ny) };
        break;
      }
    }
    if (hit) { pts.push({ x, y }); break; }
    if (x < WALL_L + STONE_R || x > WALL_R - STONE_R || y < BACK_Y) break;
    if (i % 5 === 0) pts.push({ x, y });
  }
  ctx.strokeStyle = "rgba(20,70,120,.85)"; ctx.lineWidth = 3;
  ctx.setLineDash([2, 9]); ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.setLineDash([]);
  // ghost stone at predicted rest / first contact point
  const end = pts[pts.length - 1];
  ctx.strokeStyle = "rgba(226,59,46,.9)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R, 0, 7); ctx.stroke();
  ctx.fillStyle = "rgba(226,59,46,.16)";
  ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R, 0, 7); ctx.fill();
  if (hit) {
    const bs = Math.hypot(hit.bx, hit.by), as = Math.hypot(hit.ax, hit.ay);
    if (bs > 8) drawArrow(hit.tx, hit.ty, hit.bx / bs * 52, hit.by / bs * 52, "rgba(255,140,0,.95)");
    if (as > 8) drawArrow(hit.x, hit.y, hit.ax / as * 42, hit.ay / as * 42, "rgba(226,59,46,.95)");
  }
  $("powerFill").style.width = Math.round(v.frac * 100) + "%";
  const band = v.frac < 0.41 ? "lblGuard" : v.frac < 0.57 ? "lblDraw" : "lblTake";
  for (const id of ["lblGuard", "lblDraw", "lblTake"])
    $(id).classList.toggle("hot", id === band);
}

function draw() {
  ctx.setTransform(DPR * viewScale, 0, 0, DPR * viewScale, 0, 0);
  if (camZoom !== 1) {
    ctx.translate(W / 2, 300); ctx.scale(camZoom, camZoom); ctx.translate(-W / 2, -300);
  }
  if (shake > 0) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  drawRink();
  // highlight current counting stones when idle
  if (phase === "aim" || phase === "aiWait" || phase === "banner" || phase === "over") {
    const r = scoreEnd();
    for (const s of r.counting) {
      ctx.strokeStyle = "rgba(255,183,0,.95)"; ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 5, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // brush trail: the swept path stays visible as a polished band on the ice
  if (brushTrail.length > 1) {
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 1; i < brushTrail.length; i++) {
      const a = brushTrail[i - 1], b = brushTrail[i];
      ctx.strokeStyle = `rgba(120,220,170,${Math.min(0.55, b.life * 0.12)})`;
      ctx.lineWidth = 30;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
  }
  for (const s of stones) if (!s.dead) drawStone(s);
  // sweep sparkles
  for (const p of sweepParticles) {
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, p.life * 1.6)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill();
  }
  if (sweeping && phase === "sliding") {
    // badge below the "DELIVER FROM HERE" hack label (baseline H-36), no overlap
    const label = "🧹 SWEEPING!";
    ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center";
    const bw = ctx.measureText(label).width + 28, bh = 28;
    const bx = W / 2 - bw / 2, by = H - 32;
    ctx.fillStyle = "rgba(31,122,77,.92)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 15);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, W / 2, by + 20);
  }
  drawAimPreview();
}
