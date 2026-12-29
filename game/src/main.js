"use strict";
/* Curl Clash — HUD, menus, match flow and the main loop. */
/* ---------------- game flow ---------------- */
function updateHUD() {
  $("ptsRed").textContent = score.red;
  $("ptsBlue").textContent = score.blue;
  $("endLabel").textContent = "END " + endNum + (endNum <= MAX_ENDS ? " / " + MAX_ENDS : " (extra)");
  $("hammerLabel").textContent = "🔨 HAMMER: " + (hammer === "red" ? "YOU" : "CPU");
  const dots = (team, cls) => {
    let html = "";
    for (let i = 0; i < STONES_PER_END; i++)
      html += `<span class="${i < STONES_PER_END - thrown[team] ? cls : "off"}">●</span>`;
    return html;
  };
  $("dotsRed").innerHTML = dots("red", "on-red");
  $("dotsBlue").innerHTML = dots("blue", "on-blue");
  $("teamRed").classList.toggle("active", phase !== "over" && turn === "red");
  $("teamBlue").classList.toggle("active", phase !== "over" && turn === "blue");
}
function showBanner(title, text, btn, action) {
  $("bannerTitle").textContent = title;
  $("bannerText").innerHTML = text;
  $("bannerBtn").textContent = btn;
  $("banner").classList.add("show");
  bannerAction = action; phase = "banner";
}
$("bannerBtn").addEventListener("click", () => {
  $("banner").classList.remove("show");
  if (bannerAction) bannerAction();
});

function startEnd() {
  stones = []; thrown = { red: 0, blue: 0 }; brushTrail = [];
  turn = hammer === "red" ? "blue" : "red";   // hammer team throws last
  if (turn === "red") {
    phase = "aim";
    stones.push(newStone("red"));
    msg("End " + endNum + " — your throw. Drag on the ice to aim.");
  } else {
    phase = "aiWait"; aiTimer = 0.85;
    msg("End " + endNum + " — CPU throws first, you hold the hammer 🔨");
  }
  updateHUD();
}
function startChallenge() {
  mode = "challenge";
  $("startScreen").classList.add("hide");
  $("banner").classList.remove("show");
  score = { red: 0, blue: 0 }; endNum = 1;
  thrown = { red: STONES_PER_END - 1, blue: STONES_PER_END };
  turn = "red"; phase = "aim"; hammer = "red"; brushTrail = [];
  const mk = (team, x, y) => { const s = newStone(team); s.x = x; s.y = y; s.fresh = false; s.touched = true; return s; };
  stones = [
    mk("blue", HOUSE.x + 8, HOUSE.y - 6),          // sitting on the button
    mk("blue", HOUSE.x - 66, HOUSE.y + 44),        // second counter
    mk("red",  HOUSE.x + 78, HOUSE.y + 26),        // your stone, not counting yet
    newStone("red")
  ];
  msg("Last stone! Blue owns the button — take it out or draw inside.");
  updateHUD();
}
function resetGame() {
  mode = "match";
  $("startScreen").classList.add("hide");
  score = { red: 0, blue: 0 }; endNum = 1; hammer = "blue";
  $("banner").classList.remove("show");
  startEnd();
}
$("restartBtn").addEventListener("click", () => { ensureAudio(); resetGame(); });
$("challengeBtn").addEventListener("click", () => { ensureAudio(); startChallenge(); });
$("matchBtn").addEventListener("click", () => { ensureAudio(); resetGame(); });
$("slowBtn").addEventListener("click", () => {
  slowmoOn = !slowmoOn; slowmoT = 0;
  $("slowBtn").classList.toggle("sel", slowmoOn);
});

/* ---------------- main loop ---------------- */
let lastT = performance.now();
function frame(now) {
  let dt = Math.min(0.033, (now - lastT) / 1000);
  lastT = now;
  const zoomTarget = slowmoT > 0 ? 1.35 : 1;
  camZoom += (zoomTarget - camZoom) * Math.min(1, dt * 7);
  if (Math.abs(camZoom - 1) < 0.002 && zoomTarget === 1) camZoom = 1;
  if (slowmoT > 0) { slowmoT -= dt; dt *= 0.35; }
  if (phase === "sliding") {
    stepPhysics(dt);
    if (!anyMoving()) {
      for (const s of stones) { s.vx = 0; s.vy = 0; }
      phase = "settling";
      setTimeout(afterThrowSettles, 420);
    }
  } else if (phase === "aiWait") {
    aiTimer -= dt;
    if (aiTimer <= 0) aiThrow();
  } else {
    stepPhysics(dt); // trails/particles decay while idle
  }
  // slide sound follows fastest stone
  if (slideGain && audio) {
    const mv = Math.max(0, ...stones.filter(s => !s.dead).map(speed));
    const target = muted ? 0 : Math.min(0.16, mv / 2600) * (sweeping ? 1.7 : 1);
    slideGain.gain.setTargetAtTime(target, audio.currentTime, 0.08);
  }
  draw();
  requestAnimationFrame(frame);
}

/* Demo scenes (?shot=cover|aim|banner) pose a mid-match board for screenshots. */
function setupShotScene(name) {
  const mk = (team, x, y) => { const s = newStone(team); s.x = x; s.y = y; s.fresh = false; s.touched = true; return s; };
  $("startScreen").classList.add("hide");
  mode = "match"; endNum = 2; score = { red: 2, blue: 1 }; hammer = "red";
  thrown = { red: 3, blue: 3 }; turn = "red";
  stones = [
    mk("red", HOUSE.x - 14, HOUSE.y + 10),      // shot stone, near the button
    mk("blue", HOUSE.x + 34, HOUSE.y - 26),     // blue counter
    mk("red", HOUSE.x - 62, HOUSE.y + 52),
    mk("blue", HOUSE.x + 70, HOUSE.y + 44),
    mk("blue", HOUSE.x - 30, HOUSE.y + 150),    // guard
    mk("red", HOUSE.x + 46, HOUSE.y + 205)
  ];
  if (name === "cover") {
    // your last stone sliding in, brooms working: brush trail up the sheet
    const s = mk("red", HOUSE.x - 6, 470); s.vy = -150; s.spin = 1; s.fresh = false;
    stones.push(s); thrown.red = 4; lastThrowTeam = "red";
    phase = "sliding"; sweeping = true;
    brushTrail = [];
    for (let y = 640; y >= 446; y -= 8) brushTrail.push({ x: HOUSE.x - 6 + Math.sin(y / 90) * 7, y, life: 6 });
    msg("Sweep! Carry it into the house…");
  } else if (name === "aim") {
    stones.push(newStone("red"));
    phase = "aim"; setSpin(1);
    aim = { x: HOUSE.x - 26, y: START.y - 132 };
    msg("Your throw — drag to aim, release to throw.");
  } else if (name === "banner") {
    phase = "banner";
    showBanner("End 2 complete", "🔴 You score <b>2</b> points.<br>Score — You <b>4</b> : <b>1</b> CPU",
      "Start end 3", () => {});
    msg("End 2 complete.");
  }
  updateHUD();
}

resize();
const shotScene = new URLSearchParams(location.search).get("shot");
if (shotScene) setupShotScene(shotScene);
if (!shotScene) {
  mode = "match"; phase = "menu";
  const mk = (team, x, y) => { const s = newStone(team); s.x = x; s.y = y; s.fresh = false; s.touched = true; return s; };
  stones = [mk("blue", HOUSE.x + 8, HOUSE.y - 6), mk("blue", HOUSE.x - 66, HOUSE.y + 44),
            mk("red", HOUSE.x + 78, HOUSE.y + 26)];
  updateHUD();
  msg("Pick a mode to start.");
}
requestAnimationFrame(frame);
