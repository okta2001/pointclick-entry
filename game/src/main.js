// Warung Kopi Senja — boot and the one loop: input is read every frame, the
// world advances in fixed 1/60 s steps, and the renderer paints what is there.
// The game moves between three screens: title, play and win.
//
// ?seed=N fixes the star field. ?shot=start|play|light|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
// A read-only handle for play-testing and screenshots; the game never reads it.
window.__warung = world;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, null, { x: 640, y: 360 });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Clicks on the title and win screens belong to the screen, not the world:
  // the title starts on a click, and on the win screen the first click only
  // closes the win line. Capture phase, so the world's own click never fires.
  canvas.addEventListener(
    'pointerdown',
    (event) => {
      if (screen === SCREEN_TITLE) {
        startGame();
        event.stopImmediatePropagation();
        event.preventDefault();
      } else if (screen === SCREEN_WIN) {
        if (world.state.dialogue !== null) {
          world.state.dialogue = null;
          event.stopImmediatePropagation();
          event.preventDefault();
        } else {
          startGame();
          event.stopImmediatePropagation();
          event.preventDefault();
        }
      }
    },
    true,
  );

  // Screen readers (and anyone watching the page's text) hear screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Light the lantern before the night bus comes at nine.');
  }

  function endGame() {
    screen = SCREEN_WIN;
    if (best === 0 || world.state.steps < best) {
      best = world.state.steps;
      saveBest(best);
    }
    announce(`The night bus stops. Lit in ${world.state.steps} steps. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (!(actions & ACTION_CONFIRM)) return;
    // A keypress first closes an open dialogue line, then starts the game.
    if (world.state.dialogue !== null) {
      world.state.dialogue = null;
      return;
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN) startGame();
  }

  function step() {
    world.update(STEP);
    if (world.state.flags.won && screen === SCREEN_PLAY) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE) {
      world.update(STEP);
    } else if (screen === SCREEN_PLAY || screen === SCREEN_WIN) {
      while (accumulator >= STEP && (screen === SCREEN_PLAY || screen === SCREEN_WIN)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    const hover = screen === SCREEN_PLAY ? input.getHover() : null;
    const pointer = input.getPointer();
    renderer.draw(world.state, screen, best, hover, pointer);
  }

  // Leaving the tab pauses nothing (a point-and-click waits for you), but the
  // clock for the bus keeps its own time in the world, so nothing is lost.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('Warung Kopi Senja. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
