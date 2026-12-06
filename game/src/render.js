// Warung Kopi Senja — every pixel the player sees, painted on one canvas:
// the dusk sky over the sea, the wooden warung, Sari, Pak Darma, Miko the cat,
// the lantern (dark, then burning), the night bus, the inventory strip and the
// dialogue bar. No images are loaded: all art is drawn here, so the game
// needs no files beyond its own code.
import { FIELD, ITEM_NAMES, PALETTE } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WIN = 2;

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, radiusX, radiusY) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, value, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function drawSky(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 430);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(0.55, PALETTE.skyMid);
  gradient.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, 430);
  // Stars, twinkling on their own phase.
  for (const star of state.stars) {
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(state.elapsed * 1.4 + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  // Low moon over the sea.
  ctx.fillStyle = '#f0e2c0';
  ellipse(ctx, 1080, 120, 34, 34);
  ctx.fillStyle = PALETTE.skyTop;
  ellipse(ctx, 1092, 112, 30, 30);
}

function drawSeaAndCliff(ctx, state) {
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 400, FIELD.width, 70);
  ctx.fillStyle = PALETTE.seaLight;
  for (let index = 0; index < 9; index += 1) {
    const y = 414 + index * 6;
    const offset = Math.sin(state.elapsed * 0.8 + index * 1.7) * 8;
    ctx.globalAlpha = 0.5 - index * 0.04;
    ctx.fillRect(60 + ((index * 137 + offset) % 1100), y, 90 - index * 6, 2);
  }
  ctx.globalAlpha = 1;
  // The cliff the warung stands on, and the road to the bus stop.
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 720);
  ctx.lineTo(FIELD.width, 720);
  ctx.lineTo(FIELD.width, 470);
  ctx.lineTo(980, 470);
  ctx.lineTo(940, 500);
  ctx.lineTo(60, 500);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.road;
  ctx.fillRect(0, 500, FIELD.width, 60);
  ctx.fillStyle = '#c8b88a';
  for (let x = 20; x < FIELD.width; x += 90) ctx.fillRect(x, 528, 44, 4);
}

function drawWarung(ctx, state) {
  const flags = state.flags;
  // Back wall and posts.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(110, 190, 640, 280);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(110, 190, 18, 280);
  ctx.fillRect(732, 190, 18, 280);
  ctx.fillRect(110, 190, 640, 14);
  // Striped awning.
  for (let index = 0; index < 8; index += 1) {
    ctx.fillStyle = index % 2 === 0 ? PALETTE.awning : PALETTE.awningStripe;
    ctx.fillRect(96 + index * 82, 150, 82, 44);
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(96, 188, 656, 8);
  // Shelf with cups.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(148, 262, 204, 10);
  drawCupIcon(ctx, 168, 246, 1);
  drawCupIcon(ctx, 206, 246, 1);
  drawCupIcon(ctx, 244, 246, 1);
  drawCupIcon(ctx, 282, 246, 1);
  drawCupIcon(ctx, 320, 246, 1);
  // Coffee jar on the counter.
  ctx.fillStyle = '#3a2418';
  roundRect(ctx, 596, 326, 72, 62, 6);
  ctx.fill();
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(606, 336, 52, 34);
  ctx.fillStyle = '#e8d8b0';
  ctx.fillRect(606, 352, 52, 14);
  text(ctx, 'KOPI', 632, 363, 'bold 10px system-ui, sans-serif', '#3a2418', 'center');
  // Brass kettle on the stove, steaming.
  ctx.fillStyle = '#c8a03c';
  ellipse(ctx, 216, 388, 46, 26);
  ctx.fillRect(196, 352, 40, 26);
  ctx.fillStyle = '#a8822e';
  ctx.beginPath();
  ctx.moveTo(236, 356);
  ctx.lineTo(262, 340);
  ctx.lineTo(262, 352);
  ctx.lineTo(236, 366);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a20';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(216, 352, 18, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 1;
  // Steam curls, drifting with the smoke timer.
  ctx.strokeStyle = 'rgba(244, 234, 216, 0.55)';
  ctx.lineWidth = 3;
  for (let index = 0; index < 3; index += 1) {
    const phase = (state.smoke * 0.6 + index * 0.7) % 1;
    const y = 344 - phase * 46;
    const x = 206 + index * 12 + Math.sin(phase * 9 + index) * 5;
    ctx.globalAlpha = 0.55 * (1 - phase);
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.quadraticCurveTo(x + 6, y + 4, x, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Stove.
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(168, 396, 96, 18);
  // Old radio on its shelf.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(676, 336, 96, 10);
  ctx.fillStyle = '#4a2e1c';
  roundRect(ctx, 686, 278, 76, 58, 6);
  ctx.fill();
  ctx.fillStyle = '#d8c8a0';
  ctx.fillRect(694, 288, 34, 22);
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(734, 288, 20, 8);
  ctx.fillRect(734, 302, 20, 8);
  if (flags.radioOn) {
    ctx.fillStyle = '#7ae08a';
    ellipse(ctx, 694, 322, 4, 4);
  }
  // Counter and drawer.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(120, 414, 620, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(120, 440, 620, 120);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(356, 466, 116, 62);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(404, 490, 20, 8);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(356.5, 466.5, 116, 62);
  // Hanging lantern.
  drawLantern(ctx, state);
  // Miko the cat, or the kerosene can he was hiding.
  if (!flags.catMoved) drawCat(ctx, state, 544, 396, true);
  else {
    drawCat(ctx, state, 596, 548, false);
    if (!state.inventory.includes('kerosene') && !flags.lanternFilled) drawKeroseneCan(ctx, 520, 330);
  }
}

function drawLantern(ctx, state) {
  const flags = state.flags;
  const x = 440;
  const topY = 196;
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(x, 222);
  ctx.stroke();
  if (flags.lanternLit) {
    const glow = ctx.createRadialGradient(x, 262, 8, x, 262, 190);
    glow.addColorStop(0, 'rgba(255, 179, 71, 0.5)');
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 190, 72, 380, 380);
  }
  // Brass cap and glass.
  ctx.fillStyle = '#8a6a20';
  ctx.beginPath();
  ctx.moveTo(x - 26, 226);
  ctx.lineTo(x + 26, 226);
  ctx.lineTo(x + 18, 214);
  ctx.lineTo(x - 18, 214);
  ctx.closePath();
  ctx.fill();
  const glass = ctx.createLinearGradient(x - 20, 226, x + 20, 226);
  if (flags.lanternLit) {
    glass.addColorStop(0, '#ffdf8a');
    glass.addColorStop(0.5, '#fff3c0');
    glass.addColorStop(1, '#ffdf8a');
  } else {
    glass.addColorStop(0, '#5a6a7a');
    glass.addColorStop(0.5, '#7a8a9a');
    glass.addColorStop(1, '#5a6a7a');
  }
  ctx.fillStyle = glass;
  roundRect(ctx, x - 20, 226, 40, 52, 8);
  ctx.fill();
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 20, 240);
  ctx.lineTo(x + 20, 240);
  ctx.moveTo(x - 20, 262);
  ctx.lineTo(x + 20, 262);
  ctx.stroke();
  ctx.fillStyle = '#8a6a20';
  ctx.fillRect(x - 24, 278, 48, 8);
  if (flags.lanternLit) {
    // The flame, flickering.
    const flicker = Math.sin(state.elapsed * 9) * 2;
    ctx.fillStyle = '#ff9d2e';
    ellipse(ctx, x, 254 + flicker, 6, 11);
    ctx.fillStyle = '#fff3c0';
    ellipse(ctx, x, 256 + flicker, 3, 6);
  }
}

function drawCat(ctx, state, x, y, asleep) {
  ctx.fillStyle = PALETTE.catOrange;
  if (asleep) {
    // Curled up asleep on the counter.
    ellipse(ctx, x, y - 6, 42, 20);
    ellipse(ctx, x - 26, y - 18, 16, 14);
    ctx.beginPath();
    ctx.moveTo(x - 38, y - 28);
    ctx.lineTo(x - 30, y - 40);
    ctx.lineTo(x - 24, y - 28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 30);
    ctx.lineTo(x - 10, y - 42);
    ctx.lineTo(x - 4, y - 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.catCream;
    ellipse(ctx, x + 18, y - 2, 18, 8);
    // Slow breathing.
    const breath = Math.sin(state.elapsed * 1.2) * 2;
    ctx.fillStyle = PALETTE.catOrange;
    ellipse(ctx, x + 6, y - 12 + breath, 26, 12);
  } else {
    // Awake at his milk saucer on the floor, tail up.
    ellipse(ctx, x, y - 10, 36, 16);
    ellipse(ctx, x - 26, y - 26, 14, 16);
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 38);
    ctx.lineTo(x - 30, y - 50);
    ctx.lineTo(x - 22, y - 38);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 40);
    ctx.lineTo(x - 10, y - 52);
    ctx.lineTo(x - 4, y - 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 32, y - 8);
    ctx.quadraticCurveTo(x + 52, y - 26, x + 44, y - 44);
    ctx.stroke();
    ctx.lineWidth = 1;
    // Milk saucer.
    ctx.fillStyle = '#e8e0d0';
    ellipse(ctx, x - 4, y + 4, 22, 6);
    ctx.fillStyle = '#fff8e8';
    ellipse(ctx, x - 4, y + 2, 16, 4);
  }
}

function drawKeroseneCan(ctx, x, y) {
  ctx.fillStyle = '#7a2020';
  roundRect(ctx, x - 18, y - 34, 40, 48, 5);
  ctx.fill();
  ctx.fillStyle = '#5a1818';
  ctx.fillRect(x - 18, y - 34, 40, 10);
  ctx.strokeStyle = '#5a1818';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 26);
  ctx.lineTo(x + 38, y - 40);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 2, y - 34, 10, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 1;
}

function drawDarma(ctx, state) {
  const flags = state.flags;
  if (flags.won) {
    // At the bus door, waving.
    const x = 1226;
    const y = 560;
    const wave = Math.sin(state.elapsed * 6) * 8;
    ctx.fillStyle = PALETTE.darmaShirt;
    roundRect(ctx, x - 20, y - 92, 40, 62, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.darmaStripe;
    ctx.fillRect(x - 20, y - 76, 40, 6);
    ctx.fillRect(x - 20, y - 60, 40, 6);
    ctx.strokeStyle = PALETTE.darmaSkin;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 16, y - 84);
    ctx.lineTo(x + 34, y - 118 + wave);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = PALETTE.darmaSkin;
    ellipse(ctx, x, y - 108, 17, 18);
    ctx.fillStyle = '#f0ead8';
    ctx.beginPath();
    ctx.arc(x, y - 116, 18, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 18, y - 120, 36, 6);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x - 8, y - 112, 12, 3);
    return;
  }
  // Seated on his stool by the counter.
  const x = 920;
  const y = 560;
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(x - 26, y - 52, 52, 10);
  ctx.fillRect(x - 20, y - 42, 8, 42);
  ctx.fillRect(x + 12, y - 42, 8, 42);
  ctx.fillStyle = PALETTE.darmaShirt;
  roundRect(ctx, x - 30, y - 140, 60, 92, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.darmaStripe;
  ctx.fillRect(x - 30, y - 118, 60, 8);
  ctx.fillRect(x - 30, y - 96, 60, 8);
  ctx.fillRect(x - 30, y - 74, 60, 8);
  ctx.strokeStyle = PALETTE.darmaSkin;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 128);
  ctx.lineTo(x - 44, y - 84);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 128);
  ctx.lineTo(x + 40, y - 100);
  ctx.stroke();
  ctx.lineWidth = 1;
  // Head, white cap, kind eyes, moustache.
  ctx.fillStyle = PALETTE.darmaSkin;
  ellipse(ctx, x, y - 158, 21, 22);
  ctx.fillStyle = '#f0ead8';
  ctx.beginPath();
  ctx.arc(x, y - 166, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 22, y - 172, 44, 7);
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(x - 12, y - 152, 24, 6);
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(x - 12, y - 166, 5, 5);
  ctx.fillRect(x + 7, y - 166, 5, 5);
}

function drawSari(ctx, state) {
  const sari = state.sari;
  const x = sari.x;
  const y = FIELD.floorY;
  const walkPhase = sari.walking ? Math.sin(state.elapsed * 11) * 10 : 0;
  const facing = sari.facing;
  // Legs.
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, y - 44);
  ctx.lineTo(x - 8 + walkPhase, y);
  ctx.moveTo(x, y - 44);
  ctx.lineTo(x + 8 - walkPhase, y);
  ctx.stroke();
  ctx.lineWidth = 1;
  // Apron dress.
  ctx.fillStyle = PALETTE.sariApron;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 42);
  ctx.lineTo(x + 16, y - 42);
  ctx.lineTo(x + 22, y - 88);
  ctx.lineTo(x - 22, y - 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8d8b0';
  ctx.fillRect(x - 22, y - 88, 44, 6);
  // Arms.
  ctx.strokeStyle = PALETTE.sariSkin;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 14 * facing, y - 82);
  ctx.lineTo(x - 24 * facing, y - 58 + walkPhase * 0.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 14 * facing, y - 82);
  ctx.lineTo(x + 24 * facing, y - 58 - walkPhase * 0.4);
  ctx.stroke();
  ctx.lineWidth = 1;
  // Head, hair bun, yellow scarf.
  ctx.fillStyle = PALETTE.sariSkin;
  ellipse(ctx, x, y - 104, 15, 16);
  ctx.fillStyle = PALETTE.sariHair;
  ellipse(ctx, x - 3 * facing, y - 112, 14, 10);
  ellipse(ctx, x - 8 * facing, y - 118, 7, 7);
  ctx.fillStyle = PALETTE.sariScarf;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 92);
  ctx.lineTo(x + 14, y - 92);
  ctx.lineTo(x + 10, y - 84);
  ctx.lineTo(x - 10, y - 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(x + 2 * facing, y - 108, 4, 4);
}

function drawBusStop(ctx, state) {
  // The sign by the road.
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(1152, 300, 8, 200);
  ctx.fillStyle = '#e8e0c8';
  roundRect(ctx, 1124, 272, 64, 64, 8);
  ctx.fill();
  ctx.strokeStyle = '#4a4a4a';
  ctx.lineWidth = 3;
  ctx.strokeRect(1124.5, 272.5, 64, 64);
  text(ctx, 'BUS', 1156, 298, 'bold 15px system-ui, sans-serif', '#2a2a2a', 'center');
  text(ctx, '9 PM', 1156, 320, 'bold 12px system-ui, sans-serif', '#2a2a2a', 'center');
  ctx.lineWidth = 1;
  if (state.flags.busArrived || state.flags.busComing) {
    drawBus(ctx, state);
  }
}

function drawBus(ctx, state) {
  const x = state.busX;
  const y = 452;
  // Headlight beams while it drives in.
  if (!state.flags.won) {
    const beam = ctx.createLinearGradient(x, y + 60, x - 260, y + 60);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.35)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, y + 44);
    ctx.lineTo(x - 260, y + 20);
    ctx.lineTo(x - 260, y + 110);
    ctx.lineTo(x, y + 86);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.busYellow;
  roundRect(ctx, x, y, 250, 108, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.busDark;
  ctx.fillRect(x, y + 84, 250, 24);
  // Windows, warm inside.
  ctx.fillStyle = '#ffe9a8';
  for (let index = 0; index < 4; index += 1) {
    roundRect(ctx, x + 14 + index * 56, y + 16, 42, 34, 5);
    ctx.fill();
  }
  // Door, open once it has stopped.
  ctx.fillStyle = state.flags.won ? '#3a2a18' : '#ffe9a8';
  roundRect(ctx, x + 196, y + 14, 40, 94, 5);
  ctx.fill();
  // Wheels and headlights.
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x + 52, y + 108, 24, 24);
  ellipse(ctx, x + 198, y + 108, 24, 24);
  ctx.fillStyle = '#c8c8c8';
  ellipse(ctx, x + 52, y + 108, 10, 10);
  ellipse(ctx, x + 198, y + 108, 10, 10);
  ctx.fillStyle = '#fff3c0';
  ellipse(ctx, x + 6, y + 66, 7, 7);
  text(ctx, 'BUS MALAM', x + 110, y + 76, 'bold 13px system-ui, sans-serif', '#5a4020', 'center');
}

function drawCupIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f0ead8';
  ctx.fillRect(-9, -12, 18, 16);
  ctx.strokeStyle = '#f0ead8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(11, -4, 6, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

function drawItemIcon(ctx, item, x, y) {
  if (item === 'cup') {
    drawCupIcon(ctx, x, y, 1.6);
    return;
  }
  if (item === 'milk') {
    drawCupIcon(ctx, x, y, 1.6);
    ctx.fillStyle = '#fff3c0';
    ellipse(ctx, x, y - 22, 11, 4);
    ctx.strokeStyle = 'rgba(244, 234, 216, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 24);
    ctx.quadraticCurveTo(x, y - 32, x + 2, y - 38);
    ctx.stroke();
    ctx.lineWidth = 1;
    return;
  }
  if (item === 'matches') {
    ctx.fillStyle = '#a03d2d';
    roundRect(ctx, x - 16, y - 12, 32, 24, 3);
    ctx.fill();
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(x - 16, y - 4, 32, 8);
    ctx.strokeStyle = '#f0ead8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 12);
    ctx.lineTo(x - 8, y - 22);
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x, y - 22);
    ctx.moveTo(x + 8, y - 12);
    ctx.lineTo(x + 8, y - 22);
    ctx.stroke();
    ctx.lineWidth = 1;
    return;
  }
  // kerosene
  drawKeroseneCan(ctx, x, y + 8);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 648, FIELD.width, 72);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 648, FIELD.width, 3);
  text(ctx, 'SARI\u2019S BAG', 24, 688, 'bold 13px system-ui, sans-serif', PALETTE.muted);
  const slotWidth = 76;
  const startX = (FIELD.width - Math.max(1, state.inventory.length) * slotWidth) / 2;
  if (state.inventory.length === 0) {
    text(ctx, 'empty \u2014 click the world to pick things up', 300, 688, '13px system-ui, sans-serif', PALETTE.muted);
    return;
  }
  state.inventory.forEach((item, index) => {
    const centreX = startX + index * slotWidth + slotWidth / 2;
    const selected = state.selected === item;
    ctx.fillStyle = selected ? '#3a2e1e' : '#2e2418';
    roundRect(ctx, startX + index * slotWidth + 6, 656, 64, 56, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.hotspot : '#5a4a30';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(startX + index * slotWidth + 6.5, 656.5, 64, 56);
    ctx.lineWidth = 1;
    drawItemIcon(ctx, item, centreX, 684);
  });
  // The selected item's name, beside the strip.
  if (state.selected !== null) {
    text(ctx, ITEM_NAMES[state.selected], 1060, 688, 'bold 13px system-ui, sans-serif', PALETTE.hotspot);
  }
}

function drawDialogue(ctx, state) {
  const dialogue = state.dialogue;
  if (dialogue === null) return;
  const shownText = dialogue.text.slice(0, Math.floor(dialogue.shown));
  ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
  roundRect(ctx, 80, 540, 1120, 100, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(80.5, 540.5, 1120, 100);
  ctx.lineWidth = 1;
  if (dialogue.speaker !== '') {
    text(ctx, dialogue.speaker.toUpperCase(), 104, 568, 'bold 13px system-ui, sans-serif', PALETTE.lanternGlass);
  }
  // Word-wrapped body text, two lines at most.
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.text;
  const words = shownText.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] === '' ? word : `${lines[lines.length - 1]} ${word}`;
    if (ctx.measureText(trial).width > 1060 && lines[lines.length - 1] !== '') lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, 104, 594 + index * 22);
  });
  text(ctx, 'click to continue \u25b8', 1176, 628, '12px system-ui, sans-serif', PALETTE.muted, 'right');
}

function drawHover(ctx, state, hover, pointer) {
  if (hover === null || hover.label === '') return;
  // A soft ring where the mouse rests, and the verb beside it.
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pointer.x, pointer.y, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
  const label = hover.label;
  ctx.font = 'bold 14px system-ui, sans-serif';
  const width = ctx.measureText(label).width + 20;
  const labelX = Math.min(FIELD.width - width - 8, Math.max(8, pointer.x + 18));
  const labelY = Math.max(8, pointer.y - 34);
  ctx.fillStyle = 'rgba(20, 14, 8, 0.9)';
  roundRect(ctx, labelX, labelY, width, 26, 6);
  ctx.fill();
  text(ctx, label, labelX + 10, labelY + 18, 'bold 14px system-ui, sans-serif', PALETTE.hotspot);
}

function drawTitle(ctx, state, best) {
  ctx.fillStyle = 'rgba(12, 10, 24, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'WARUNG KOPI SENJA', FIELD.width / 2, 250, 'bold 64px Georgia, serif', '#f4ead8', 'center');
  text(ctx, 'a point-and-click tale of one lantern, one cat, and the night bus', FIELD.width / 2, 292, 'italic 20px Georgia, serif', '#d8c8a8', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(state.elapsed * 2.4);
  ctx.globalAlpha = pulse;
  text(ctx, 'click to begin', FIELD.width / 2, 345, 'bold 22px system-ui, sans-serif', PALETTE.lanternGlass, 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'Light the lantern before nine, or the night bus will pass in the dark.', FIELD.width / 2, 430, '16px system-ui, sans-serif', PALETTE.muted, 'center');
  if (best > 0) text(ctx, `Fewest steps so far: ${best}`, FIELD.width / 2, 470, '15px system-ui, sans-serif', PALETTE.muted, 'center');
  text(ctx, 'An original game \u00b7 click to walk, click to talk, use what you carry', FIELD.width / 2, 625, '13px system-ui, sans-serif', PALETTE.muted, 'center');
}

function drawWinBanner(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
  roundRect(ctx, 340, 24, 600, 76, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.lanternGlass;
  ctx.lineWidth = 2;
  ctx.strokeRect(340.5, 24.5, 600, 76);
  ctx.lineWidth = 1;
  text(ctx, 'THE NIGHT BUS STOPS', 640, 56, 'bold 24px Georgia, serif', PALETTE.lanternGlass, 'center');
  const stepsLine = best > 0 && state.steps <= best ? `Lit in ${state.steps} steps \u2014 a new best!` : `Lit in ${state.steps} steps.`;
  text(ctx, stepsLine, 640, 84, '15px system-ui, sans-serif', PALETTE.text, 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(state, screen, best, hover, pointer) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    ctx.save();
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const offsetX = (canvas.width - FIELD.width * scale) / 2;
    const offsetY = (canvas.height - FIELD.height * scale) / 2;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    drawSky(ctx, state);
    drawSeaAndCliff(ctx, state);
    drawWarung(ctx, state);
    drawBusStop(ctx, state);
    drawDarma(ctx, state);
    drawSari(ctx, state);
    drawInventory(ctx, state);
    drawDialogue(ctx, state);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
    if (screen === SCREEN_WIN || state.flags.won) drawWinBanner(ctx, state, best);
    if (screen === SCREEN_PLAY) drawHover(ctx, state, hover, pointer);
    ctx.restore();
  }

  return { draw };
}
