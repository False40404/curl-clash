"use strict";
/* Curl Clash — rink constants and shared game state. */
/* ================= Curl Clash — original single-file curling game ================= */
const W = 420, H = 760;                 // logical rink size
const HOUSE = { x: W / 2, y: 158 };     // button (center of house)
const HOUSE_R = 112;                    // outer ring radius
const STONE_R = 17;
const START = { x: W / 2, y: 668 };     // delivery point
const HOG_Y = 330;                      // stones stopping below this are removed
const BACK_Y = 34;                      // stones crossing this are removed
const WALL_L = 26, WALL_R = W - 26;
const FRICTION = 62;                    // px/s^2 deceleration
const SWEEP_FACTOR = 0.42;              // friction multiplier while sweeping
const CURL = 11;                        // lateral accel at full spin effect
const RESTITUTION = 0.92;               // stone-stone bounciness
const WALL_REST = 0.55;
const MAX_POWER = 560;                  // max launch speed px/s
const STONES_PER_END = 4, MAX_ENDS = 3, TARGET = 5;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let DPR = 1, viewScale = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 440;
  viewScale = cssW / W;
  canvas.width = Math.round(W * viewScale * DPR);
  canvas.height = Math.round(H * viewScale * DPR);
  canvas.style.height = (H * viewScale) + "px";
}
window.addEventListener("resize", resize);

/* ---------------- state ---------------- */
let stones = [];            // {x,y,vx,vy,team,spin,angle,trail:[],dead,touched}
let phase = "aim";          // aim | sliding | aiWait | banner | over
let turn = "red";           // whose throw
let thrown = { red: 0, blue: 0 };
let score = { red: 0, blue: 0 };
let endNum = 1;
let spinSel = 0;            // -1 left, 0 straight, 1 right
let aim = null;             // {x,y} current drag point (logical coords)
let sweeping = false;
let sweepParticles = [];
let shake = 0;
let lastThrowTeam = null;
let aiTimer = 0;
let bannerAction = null;
let mode = "match";         // match | challenge
let hammer = "blue";        // team throwing the last stone of the end
let brushTrail = [];        // swept-ice marks {x,y,life} left ahead of a swept stone
let slowmoOn = true, slowmoT = 0, camZoom = 1;
function triggerSlowmo() { if (slowmoOn && slowmoT <= 0 && phase === "sliding") slowmoT = 0.8; }

const $ = id => document.getElementById(id);
const msg = t => { $("message").textContent = t; };
