// The screenshot scenes behind ?shot=start|play|light|end. Each one drives the
// real world forward with the real rules, from a fresh state, so the frame is
// what a short game really looks like — and the same seed always gives the same
// frame. Nothing here invents pixels: the renderer paints the staged world.
import { ITEMS, STEP } from './config.js';
import { ACTION_LINES, DARMA_LINES } from './dialogue.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

function settle(world, seconds) {
  for (let index = 0; index < seconds / STEP; index += 1) world.update(STEP);
}

/**
 * Set `world` to the named scene (start, play, light or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'play' && name !== 'light' && name !== 'end') {
    settle(world, 2);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Mid-puzzle: Sari has the warm milk and the matches, Pak Darma has just
    // told her about the cat, and the dialogue is open over the scene.
    world.take(ITEMS.MILK);
    world.take(ITEMS.MATCHES);
    state.flags.metDarma = true;
    state.sari.x = 700;
    state.sari.targetX = 700;
    world.say(DARMA_LINES.needKerosene);
    settle(world, 4);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'light') {
    // The lantern has just caught: warm glow, Sari beneath it, kerosene and
    // matches still in the bag, and her line about the light.
    world.take(ITEMS.KEROSENE);
    world.take(ITEMS.MATCHES);
    state.flags.metDarma = true;
    state.flags.catMoved = true;
    state.flags.lanternFilled = true;
    state.sari.x = 440;
    state.sari.targetX = 440;
    world.lightLantern();
    state.dialogue = null;
    world.say(ACTION_LINES.lightLantern);
    settle(world, 4);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  // The end: the bus has stopped, Pak Darma waves from its door, the lantern
  // burns, and the win line is open.
  world.take(ITEMS.MATCHES);
  state.flags.metDarma = true;
  state.flags.catMoved = true;
  state.flags.lanternFilled = true;
  state.flags.lanternLit = true;
  state.flags.busComing = true;
  state.flags.busArrived = true;
  state.flags.won = true;
  state.busX = 1010;
  state.steps = 7;
  state.sari.x = 440;
  state.sari.targetX = 440;
  world.say(ACTION_LINES.win);
  settle(world, 4);
  return { screen: SCREEN_WIN, best: 7 };
}
