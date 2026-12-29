# Curl Clash

A complete, original, single-file browser curling game. No dependencies, no build step — open `index.html` in any modern browser (desktop or mobile) and play.

## How to play

- **Aim & throw:** press and drag on the ice. The dotted line previews the trajectory (including curl), the ghost circle marks the predicted resting spot, and the power bar fills as you drag further. Release to throw.
- **Spin:** choose Left / Straight / Right (or keys A / S / D) before throwing. Spin curls the stone sideways, more strongly as it slows down.
- **Sweep:** while your stone is sliding, hold **Space** or the **HOLD TO SWEEP** button to reduce ice friction — the stone travels further and straighter, with sparkle feedback.
- **Match format:** you (red) alternate throws with the CPU (blue), 4 stones each per end. Only the team with the stone closest to the button scores: 1 point per stone closer than the opponent's best. First to **5 points** wins; otherwise the higher score after **3 ends** (extra ends break ties).
- Stones stopping short of the hog line or sliding past the back line are removed. Stones currently counting are highlighted with a gold dashed ring.
- **Restart** button resets the match; 🔊 toggles sound.

## Features

- Canvas rink with ice gradient, pebble texture, house rings, hog/back/tee lines, and delivery hack.
- Physics: friction deceleration, spin-induced curl, elastic stone–stone collisions with momentum transfer and slight spin transfer, side-wall bounces with energy loss, screen shake on hard hits.
- AI opponent that draws to the button, lays guards, and attempts takeouts of your counting stone, with human-like line/weight errors.
- Sliding-stone trails, stone shadows/highlights, rotating handles, sweep particles.
- Synthesized WebAudio sound: sliding rumble that follows stone speed, collision clacks, win/lose chimes. No audio files.
- Responsive layout with HiDPI rendering and full touch support; 60 fps via `requestAnimationFrame` with sub-stepped physics.

## Tech

One HTML file with embedded CSS/JS (~31 KB). All code and artwork are original; no external assets, fonts, or libraries.

## Update (v2)
- Start screen with animated title; **Last-Stone Challenge** mode (blue sits on the button, you have one stone) plus full match.
- Slow-motion close-up (0.35x, camera push-in) on house entries and solid takeouts; toggleable.
- Power bar Guard / Draw / Takeout reference ticks with live band highlight.
- Aim preview now stops at first contact and shows predicted deflection arrows for both stones.
