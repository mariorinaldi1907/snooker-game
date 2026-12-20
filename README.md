# Snooker Time

A browser snooker game with real 2D physics, built with p5.js and Matter.js. Aim with the mouse, hold to build power, and release to strike the cue ball.

![Snooker table in triangle formation mode](docs/gameplay.png)

## Features

- Full-size snooker table with cushions, six pockets, the baulk line and the "D"
- Physics-based ball movement and collisions using Matter.js (friction, restitution, bounces off the cushions)
- Four game modes:
  1. Standard triangle formation of the reds
  2. Reds in a random formation
  3. Every ball in a random position
  4. Obstacle mode with moving barriers, plus an extra-hard variant (press `i`)
- Cue stick with pull-back power control
- Cue ball placement inside the "D" before the break
- Live score and collision messages (cue ball hit a wall, a red or a coloured ball)
- In-game tutorials on aiming, game modes and strategy

![Start screen](docs/start-screen.png)

## Controls

| Input | Action |
|-------|--------|
| `1` to `4` | Start a game in that mode |
| Mouse | Aim the cue |
| Hold and release the left button | Set power and shoot |
| `R` | Reset the game |
| `T`, then `A` / `S` / `D` | Open the tutorials and switch between them |
| `I` (mode 4 only) | Toggle the advanced obstacle level |

## Run it

No build step. Serve the folder with any static server and open it in a browser:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Matter.js is loaded from a CDN, so an internet connection is needed the first time.

## Tech stack

- JavaScript
- [p5.js](https://p5js.org/) for drawing and input
- [Matter.js](https://brm.io/matter-js/) for the physics engine

## How it works

`sketch.js` creates a Matter.js engine with gravity turned off (a top-down table). Balls are circular bodies with tuned friction and restitution, and cushions are static rectangles. A ball counts as potted once its centre comes within a pocket's radius. Each frame, p5.js draws the bodies at their current Matter.js positions. When the mouse is released, a force is applied to the cue ball in the aiming direction, scaled by how far the cue was pulled back. A collision listener reports what the cue ball touched, and potted balls update the score.

## What I learned

- Tuning physics constants (friction, restitution, force scaling) until the balls felt right on the cloth
- Keeping game state (modes, placement, tutorials, scoring) manageable in one sketch
- Using collision events to give the player instant feedback

## Background

Built for the Graphics Programming module of my BSc Computer Science (University of London).
