# Curl Clash

A complete curling game for the desktop browser: top-down sheet, house and
button, red vs blue stones, sweeping with a visible brush trail, ends, hammer
and score on screen. No build step and no network requests — open
`game/index.html` in Chrome (or serve `game/` with any static file server) and
play with mouse and keyboard.

## How to play

- **Aim:** press and drag on the ice. The dotted line previews direction and
  curl, the ghost ring marks the predicted stop, and the power bar carries
  GUARD / DRAW / TAKEOUT reference marks. Release to throw.
- **Spin:** Left / Straight / Right buttons, or the A / S / D keys. Spin makes
  the stone curl sideways as it slows down.
- **Sweep:** while your stone slides, hold Space or the SWEEP button. Sweeping
  cuts friction, carries the stone further and straightens its line; the swept
  path stays on the ice as a polished brush trail.
- **Scoring:** you and the CPU alternate, 4 stones each per end. Only the team
  with the stone closest to the button scores, one point per stone closer than
  the opponent's best. Stones stopping short of the hog line or sliding past
  the back line are removed. Take-outs, guards and draws all matter.
- **Hammer:** the hammer team throws the last stone of the end. After each end
  the hammer passes to the team that did not score; a blank end keeps it.
- **Match:** first to 5 points, otherwise the higher score after 3 ends, with
  extra ends while tied. The CPU draws, guards and takes out your counters.
- **Last-Stone Challenge:** a one-stone opener — blue sits on the button and
  you hold the hammer. Knock it out or sneak inside it.
- Slow-motion close-ups on big shots (toggleable), synthesized sound effects
  with a mute button, and touch input for smaller screens.

## Layout

- `game/index.html` — page, scoreboard and controls.
- `game/src/config.js` — rink constants and shared game state.
- `game/src/physics.js` — launch, friction, curl, collisions, sweeping.
- `game/src/scoring.js` — end scoring and turn flow.
- `game/src/ai.js` — CPU shot selection.
- `game/src/input.js` — mouse, touch and keyboard input.
- `game/src/render.js` — canvas rendering of sheet, house, stones and trails.
- `game/src/audio.js` — WebAudio-synthesized sound effects.
- `game/src/main.js` — HUD, menus, match flow and the main loop.
- `screenshots/` — renders of the game itself.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes the entry dossier.

## License

MIT — see `LICENSE`.
