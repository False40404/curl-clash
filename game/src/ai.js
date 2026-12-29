"use strict";
/* Curl Clash — CPU opponent shot selection. */
/* ---------------- AI ---------------- */
function aiThrow() {
  const stone = newStone("blue");
  stones.push(stone);
  thrown.blue++;
  const live = stones.filter(s => s !== stone && !s.dead);
  const inHouse = live.filter(s => dist(s, HOUSE) <= HOUSE_R + STONE_R)
                      .sort((a, b) => dist(a, HOUSE) - dist(b, HOUSE));
  const redBest = inHouse.find(s => s.team === "red");
  const blueBest = inHouse.find(s => s.team === "blue");
  let target, extraPower = 0, errScale = 1;
  if (redBest && (!blueBest || dist(redBest, HOUSE) < dist(blueBest, HOUSE)) && Math.random() < 0.82) {
    // takeout: aim at the red stone, hit it hard
    target = { x: redBest.x, y: redBest.y };
    extraPower = 130 + Math.random() * 70;
    errScale = 0.55;
    msg("CPU goes for the takeout!");
  } else if (blueBest && Math.random() < 0.5) {
    // guard: stop short in front of the house
    target = { x: HOUSE.x + (Math.random() - .5) * 70, y: HOUSE.y + HOUSE_R + 46 };
    errScale = 1.15;
    msg("CPU lays a guard…");
  } else {
    // draw to the button, slight offset to avoid own stones
    target = { x: HOUSE.x + (Math.random() - .5) * 36, y: HOUSE.y + (Math.random() - .5) * 30 };
    msg("CPU draws to the button…");
  }
  const d = dist(START, target);
  // speed that friction exactly kills at distance d, plus takeout extra
  let power = Math.sqrt(2 * FRICTION * d) + extraPower;
  power *= 1 + (Math.random() - .5) * 0.075 * errScale;         // weight error
  const baseAngle = Math.atan2(target.y - START.y, target.x - START.x);
  const angle = baseAngle + (Math.random() - .5) * 0.028 * errScale;  // line error
  const spin = [-1, 0, 0, 1][Math.floor(Math.random() * 4)];
  // compensate aim for expected curl (rough)
  const comp = -spin * 0.016;
  launch(stone, angle + comp, Math.min(MAX_POWER, power), spin);
  updateHUD();
}
