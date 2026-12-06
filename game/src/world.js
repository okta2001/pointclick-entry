// Warung Kopi Senja — the game's rules and state, with no drawing and no
// browser in it: Sari's walk, the inventory, the puzzle chain, Pak Darma's
// memory, the lantern and the night bus. The renderer paints this state; the
// input layer feeds it clicks. Nothing here allocates after createWorld returns.
import { FIELD, HOTSPOTS, ITEMS, WALK_SPEED } from './config.js';
import { ACTION_LINES, DARMA_LINES, EXAMINE_LINES } from './dialogue.js';
import {
  playClick,
  playDrawer,
  playHorn,
  playLantern,
  playPour,
  playPurr,
  playRadio,
  playStrike,
  playWin,
} from './audio.js';

/** Seconds after the lantern lights before the night bus rolls in. */
const BUS_DELAY = 3.5;
/** How long the bus takes to drive in from the road's edge. */
const BUS_DRIVE_SECONDS = 2.2;
/** Characters a second the dialogue typewriter reveals. */
const TYPE_SPEED = 42;

const INVENTORY_Y = 648;
const INVENTORY_HEIGHT = 56;

function rectContains(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

export function createWorld(random) {
  const sari = { x: 640, targetX: 640, walking: false, facing: 1 };
  const state = {
    sari,
    inventory: [],
    selected: null,
    dialogue: null,
    flags: {
      metDarma: false,
      catMoved: false,
      lanternFilled: false,
      lanternLit: false,
      radioOn: false,
      busComing: false,
      busArrived: false,
      won: false,
    },
    steps: 0,
    elapsed: 0,
    busTimer: 0,
    busX: 1420,
    stars: [],
    smoke: 0,
  };
  for (let index = 0; index < 70; index += 1) {
    state.stars.push({ x: random() * FIELD.width, y: random() * 240, size: 0.6 + random() * 1.6, phase: random() * 6.28 });
  }

  let pending = null;

  function reset() {
    sari.x = 640;
    sari.targetX = 640;
    sari.walking = false;
    sari.facing = 1;
    state.inventory = [];
    state.selected = null;
    state.dialogue = null;
    state.flags = {
      metDarma: false,
      catMoved: false,
      lanternFilled: false,
      lanternLit: false,
      radioOn: false,
      busComing: false,
      busArrived: false,
      won: false,
    };
    state.steps = 0;
    state.elapsed = 0;
    state.busTimer = 0;
    state.busX = 1420;
    pending = null;
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function say(line) {
    state.dialogue = { speaker: line.speaker, text: line.text, shown: 0 };
  }

  function countStep() {
    state.steps += 1;
  }

  /** Every hotspot the player can click right now, with its verb and label. */
  function hotspots() {
    const list = [
      { id: HOTSPOTS.LANTERN, rect: { x: 396, y: 118, width: 88, height: 118 }, standX: 440, verb: 'Look at', label: 'the hanging lantern' },
      { id: HOTSPOTS.KETTLE, rect: { x: 168, y: 322, width: 96, height: 78 }, standX: 216, verb: 'Use', label: 'the brass kettle' },
      { id: HOTSPOTS.DRAWER, rect: { x: 356, y: 466, width: 116, height: 62 }, standX: 414, verb: 'Open', label: 'the drawer' },
      { id: HOTSPOTS.CUPS, rect: { x: 148, y: 208, width: 204, height: 62 }, standX: 250, verb: 'Take', label: 'a cup' },
      { id: HOTSPOTS.RADIO, rect: { x: 676, y: 268, width: 96, height: 76 }, standX: 724, verb: 'Use', label: 'the old radio' },
      { id: HOTSPOTS.DARMA, rect: { x: 856, y: 372, width: 128, height: 190 }, standX: 830, verb: 'Talk to', label: 'Pak Darma' },
      { id: HOTSPOTS.COFFEE_JAR, rect: { x: 596, y: 326, width: 72, height: 62 }, standX: 632, verb: 'Look at', label: 'the coffee jar' },
      { id: HOTSPOTS.BUS_STOP, rect: { x: 1118, y: 276, width: 96, height: 288 }, standX: 1076, verb: 'Look at', label: 'the bus stop' },
    ];
    if (!state.flags.catMoved) {
      list.push({ id: HOTSPOTS.CAT, rect: { x: 496, y: 322, width: 96, height: 52 }, standX: 544, verb: 'Look at', label: 'Miko the cat' });
    } else if (!has(ITEMS.KEROSENE) && !state.flags.lanternFilled) {
      list.push({ id: HOTSPOTS.KEROSENE, rect: { x: 496, y: 322, width: 96, height: 52 }, standX: 544, verb: 'Take', label: 'the kerosene can' });
    }
    return list;
  }

  function hotspotAt(x, y) {
    const list = hotspots();
    for (let index = list.length - 1; index >= 0; index -= 1) {
      if (rectContains(list[index].rect, x, y)) return list[index];
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    if (y < INVENTORY_Y || y >= INVENTORY_Y + INVENTORY_HEIGHT) return -1;
    const slotWidth = 76;
    const startX = (FIELD.width - state.inventory.length * slotWidth) / 2;
    if (x < startX || x >= startX + state.inventory.length * slotWidth) return -1;
    return Math.floor((x - startX) / slotWidth);
  }

  /** What the cursor should say about the point under it. */
  function hoverAt(x, y) {
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      return { label: state.selected === item ? 'Put away' : 'Use', item, cursor: 'pointer' };
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot === null) return { label: 'Walk here', item: null, cursor: 'default' };
    if (state.selected !== null) return { label: `Use ${itemName(state.selected)} on ${hotspot.label}`, item: null, cursor: 'pointer' };
    return { label: `${hotspot.verb} ${hotspot.label}`, item: null, cursor: 'pointer' };
  }

  function itemName(item) {
    if (item === ITEMS.CUP) return 'the empty cup';
    if (item === ITEMS.MILK) return 'the warm milk';
    if (item === ITEMS.MATCHES) return 'the matches';
    return 'the kerosene can';
  }

  function talkToDarma() {
    const flags = state.flags;
    if (!flags.metDarma) {
      flags.metDarma = true;
      countStep();
      say(DARMA_LINES.first);
      return;
    }
    if (flags.lanternLit) {
      say(flags.won ? DARMA_LINES.afterWin : DARMA_LINES.lanternLit);
      return;
    }
    if (flags.lanternFilled) {
      say(DARMA_LINES.lanternFilled);
      return;
    }
    if (flags.catMoved) {
      say(DARMA_LINES.afterMilk);
      return;
    }
    say(DARMA_LINES.needKerosene);
  }

  function useItemOn(hotspot) {
    const item = state.selected;
    state.selected = null;
    if (item === ITEMS.MILK && hotspot.id === HOTSPOTS.CAT) {
      state.flags.catMoved = true;
      state.inventory = state.inventory.filter((entry) => entry !== ITEMS.MILK);
      take(ITEMS.CUP);
      countStep();
      playPurr();
      say(ACTION_LINES.giveMilk);
      return;
    }
    if (item === ITEMS.KEROSENE && hotspot.id === HOTSPOTS.LANTERN) {
      if (state.flags.lanternLit) {
        say(EXAMINE_LINES.lanternLit);
        return;
      }
      state.flags.lanternFilled = true;
      countStep();
      playPour();
      say(ACTION_LINES.fillLantern);
      return;
    }
    if (item === ITEMS.MATCHES && hotspot.id === HOTSPOTS.LANTERN) {
      if (state.flags.lanternLit) {
        say(EXAMINE_LINES.lanternLit);
        return;
      }
      if (!state.flags.lanternFilled) {
        say(ACTION_LINES.needKeroseneFirst);
        return;
      }
      lightLantern();
      return;
    }
    if (item === ITEMS.CUP && hotspot.id === HOTSPOTS.KETTLE) {
      pourMilk();
      return;
    }
    say(ACTION_LINES.wrongUse);
  }

  function pourMilk() {
    if (!has(ITEMS.CUP)) {
      say(EXAMINE_LINES.kettleNoCup);
      return;
    }
    state.inventory = state.inventory.filter((entry) => entry !== ITEMS.CUP);
    take(ITEMS.MILK);
    countStep();
    playPour();
    say(ACTION_LINES.pourMilk);
  }

  function lightLantern() {
    state.flags.lanternLit = true;
    state.flags.busComing = true;
    state.busTimer = BUS_DELAY;
    countStep();
    playStrike();
    playLantern();
    say(ACTION_LINES.lightLantern);
  }

  function doHotspot(hotspot) {
    const flags = state.flags;
    switch (hotspot.id) {
      case HOTSPOTS.LANTERN: {
        if (flags.lanternLit) {
          say(EXAMINE_LINES.lanternLit);
        } else if (flags.lanternFilled && has(ITEMS.MATCHES)) {
          lightLantern();
        } else if (flags.lanternFilled) {
          say(ACTION_LINES.needMatches);
        } else if (has(ITEMS.KEROSENE)) {
          flags.lanternFilled = true;
          countStep();
          playPour();
          say(ACTION_LINES.fillLantern);
        } else {
          say(EXAMINE_LINES.lanternUnlit);
        }
        break;
      }
      case HOTSPOTS.KETTLE: {
        if (has(ITEMS.MILK)) say(EXAMINE_LINES.kettle);
        else pourMilk();
        break;
      }
      case HOTSPOTS.DRAWER: {
        playDrawer();
        if (!has(ITEMS.MATCHES)) {
          take(ITEMS.MATCHES);
          countStep();
          say(ACTION_LINES.takeMatches);
        } else {
          say(EXAMINE_LINES.drawer);
        }
        break;
      }
      case HOTSPOTS.CUPS: {
        if (!has(ITEMS.CUP) && !has(ITEMS.MILK)) {
          take(ITEMS.CUP);
          countStep();
          playClick();
          say(ACTION_LINES.takeCup);
        } else {
          say(EXAMINE_LINES.cups);
        }
        break;
      }
      case HOTSPOTS.RADIO: {
        flags.radioOn = !flags.radioOn;
        if (flags.radioOn) {
          playRadio();
          say(EXAMINE_LINES.radioOn);
        } else {
          say(EXAMINE_LINES.radio);
        }
        break;
      }
      case HOTSPOTS.DARMA: {
        talkToDarma();
        break;
      }
      case HOTSPOTS.CAT: {
        if (has(ITEMS.MILK)) {
          state.selected = ITEMS.MILK;
          useItemOn(hotspot);
        } else {
          say(flags.catMoved ? EXAMINE_LINES.catAwake : EXAMINE_LINES.catAsleep);
        }
        break;
      }
      case HOTSPOTS.KEROSENE: {
        take(ITEMS.KEROSENE);
        countStep();
        playClick();
        say(ACTION_LINES.takeKerosene);
        break;
      }
      case HOTSPOTS.COFFEE_JAR: {
        say(EXAMINE_LINES.coffeeJar);
        break;
      }
      case HOTSPOTS.BUS_STOP: {
        if (flags.won) say(DARMA_LINES.afterWin);
        else say(EXAMINE_LINES.busStop);
        break;
      }
      default: {
        break;
      }
    }
  }

  /** A click on the scene: walk to it, or answer it at once when it is the inventory. */
  function clickAt(x, y) {
    if (state.dialogue !== null) {
      state.dialogue = null;
      return;
    }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      state.selected = state.selected === item ? null : item;
      playClick();
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot === null) {
      sari.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
      pending = null;
      return;
    }
    sari.targetX = hotspot.standX;
    const job = state.selected !== null ? { kind: 'use', hotspot } : { kind: 'do', hotspot };
    // Sari may already be standing where this hotspot is answered (the cat and
    // the kerosene can share one spot): then the action runs at once instead
    // of waiting for a walk that never starts.
    if (Math.abs(sari.targetX - sari.x) <= 2) {
      if (job.kind === 'use') useItemOn(job.hotspot);
      else doHotspot(job.hotspot);
    } else {
      pending = job;
    }
  }

  function update(dt) {
    state.elapsed += dt;
    state.smoke += dt;
    if (state.dialogue !== null && state.dialogue.shown < state.dialogue.text.length) {
      state.dialogue.shown = Math.min(state.dialogue.text.length, state.dialogue.shown + TYPE_SPEED * dt);
    }
    if (sari.walking || Math.abs(sari.targetX - sari.x) > 2) {
      const direction = sari.targetX > sari.x ? 1 : -1;
      sari.facing = direction;
      sari.walking = true;
      sari.x += direction * WALK_SPEED * dt;
      if ((direction === 1 && sari.x >= sari.targetX) || (direction === -1 && sari.x <= sari.targetX)) {
        sari.x = sari.targetX;
        sari.walking = false;
        if (pending !== null) {
          const job = pending;
          pending = null;
          if (job.kind === 'use') useItemOn(job.hotspot);
          else doHotspot(job.hotspot);
        }
      }
    }
    if (state.flags.busComing && !state.flags.busArrived) {
      state.busTimer -= dt;
      if (state.busTimer <= 0) {
        state.flags.busArrived = true;
        playHorn();
      }
    }
    if (state.flags.busArrived && !state.flags.won) {
      const targetX = 1010;
      const step = (1420 - targetX) / BUS_DRIVE_SECONDS;
      state.busX = Math.max(targetX, state.busX - step * dt);
      if (state.busX <= targetX) {
        state.flags.won = true;
        playWin();
        say(ACTION_LINES.win);
      }
    }
  }

  reset();
  return {
    state,
    reset,
    update,
    clickAt,
    hoverAt,
    hotspots,
    inventorySlotAt,
    has,
    take,
    say,
    lightLantern,
    talkToDarma,
    doHotspot,
    useItemOn,
  };
}
