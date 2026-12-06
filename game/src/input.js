// Mouse, touch and keyboard input for Warung Kopi Senja: pointer position in
// logical field coordinates, hover labels for the cursor, and clicks handed to
// the world. Touch taps behave like clicks; Space or Enter closes dialogue.
import { FIELD } from './config.js';
import { unlockAudio } from './audio.js';

export const ACTION_CONFIRM = 1;

export function createInput(canvas, world) {
  let pointerX = FIELD.width / 2;
  let pointerY = FIELD.height / 2;
  let hover = { label: '', cursor: 'default' };
  let actions = 0;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function refreshHover() {
    hover = world.hoverAt(pointerX, pointerY);
    canvas.style.cursor = hover.cursor;
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toField(event);
    pointerX = point.x;
    pointerY = point.y;
    refreshHover();
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const point = toField(event);
    pointerX = point.x;
    pointerY = point.y;
    world.clickAt(point.x, point.y);
    refreshHover();
  });

  canvas.addEventListener('pointerleave', () => {
    hover = { label: '', cursor: 'default' };
    canvas.style.cursor = 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      unlockAudio();
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    }
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function getHover() {
    return hover;
  }

  function getPointer() {
    return { x: pointerX, y: pointerY };
  }

  return { takeActions, getHover, getPointer };
}
