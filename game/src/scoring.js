"use strict";
/* Curl Clash — end scoring and turn flow after stones settle. */
function scoreEnd() {
  const inHouse = stones.filter(s => !s.dead && dist(s, HOUSE) <= HOUSE_R + STONE_R)
                        .sort((a, b) => dist(a, HOUSE) - dist(b, HOUSE));
  if (!inHouse.length) return { team: null, pts: 0, counting: [] };
  const winner = inHouse[0].team;
  const oppBest = inHouse.find(s => s.team !== winner);
  const limit = oppBest ? dist(oppBest, HOUSE) : Infinity;
  const counting = inHouse.filter(s => s.team === winner && dist(s, HOUSE) < limit);
  return { team: winner, pts: counting.length, counting };
}

function afterThrowSettles() {
  // remove stones that never crossed the hog line (and hit nothing)
  for (const s of stones) {
    if (!s.dead && !s.touched && s.y > HOG_Y && speed(s) === 0) s.dead = true;
  }
  stones = stones.filter(s => !s.dead);
  $("sweepBtn").disabled = true; sweeping = false;
  $("sweepBtn").classList.remove("sweeping");

  if (mode === "challenge") {
    const r = scoreEnd();
    updateHUD();
    if (r.team === "red") {
      chime(true);
      showBanner("🎯 You stole the end!",
        `Your last stone counts <b>${r.pts}</b>. Ice-cold nerve.<br>Ready for a full match?`,
        "▶ Full Match vs CPU", resetGame);
    } else {
      chime(false);
      showBanner("So close!",
        `Blue still owns the button.<br>Try a heavier takeout — aim at the <b>TAKEOUT</b> mark.`,
        "↻ Try again", startChallenge);
    }
    phase = "over";
    return;
  }
  if (thrown.red >= STONES_PER_END && thrown.blue >= STONES_PER_END) {
    const r = scoreEnd();
    if (r.team) { score[r.team] += r.pts; hammer = r.team === "red" ? "blue" : "red"; }
    updateHUD();
    const who = r.team === "red" ? "🔴 You score" : r.team === "blue" ? "🔵 CPU scores" : "Blank end — no score";
    const line = r.team ? `${who} <b>${r.pts}</b> point${r.pts > 1 ? "s" : ""}.` : who + ".";
    const total = `Score — You <b>${score.red}</b> : <b>${score.blue}</b> CPU`;
    const decided = score.red >= TARGET || score.blue >= TARGET ||
                    (endNum >= MAX_ENDS && score.red !== score.blue);
    if (decided) {
      const youWin = score.red > score.blue;
      chime(youWin);
      showBanner(youWin ? "🏆 You win!" : "CPU wins",
        `${line}<br>${total}<br>${youWin ? "Champion of the ice!" : "Rematch?"}`,
        "Play again", resetGame);
      phase = "over";
    } else {
      showBanner("End " + endNum + " complete", `${line}<br>${total}`,
        "Start end " + (endNum + 1), () => { endNum++; startEnd(); });
    }
    return;
  }
  // next thrower alternates
  turn = lastThrowTeam === "red" ? "blue" : "red";
  if (turn === "red") {
    stones.push(newStone("red"));
    phase = "aim";
    msg("Your throw — drag to aim, release to throw.");
  } else {
    phase = "aiWait"; aiTimer = 0.85;
    msg("CPU is lining up…");
  }
  updateHUD();
}
