// All drawing for SALTROAD: terrain, roads, towns, landmarks, the courier
// on foot and on the bicycle, NPCs, weather light, HUD task card, minimap
// and the full world map. Pure canvas, no images, deterministic world.

import { WORLD, TOWNS, LANDMARKS, ROADS } from './world.js';

export function drawWorld(ctx, g, cam, view) {
  // sea + beach + land bands
  ctx.fillStyle = '#2e7d9b'; ctx.fillRect(cam.x - 40, cam.y - 40, view.w + 80, view.h + 80);
  ctx.fillStyle = '#3f9db8';
  for (let i = 0; i < 26; i++) {
    const y = ((i * 173 + g.t * 14) % (WORLD.h + 200)) - 100;
    ctx.fillRect(40 + (i % 5) * 70, y, 46, 5);
  }
  ctx.fillStyle = '#ecd9a0'; ctx.fillRect(WORLD.seaX - 60, 0, 130, WORLD.h);       // beach
  ctx.fillStyle = '#8fce7e'; ctx.fillRect(WORLD.seaX + 70, 0, WORLD.w, WORLD.h);   // grass
  ctx.fillStyle = '#a8d98d'; ctx.fillRect(950, 0, 900, 1050);                      // north meadow
  ctx.fillStyle = '#6fae6b'; ctx.fillRect(1950, 1150, 1250, 900);                  // pine forest floor
  ctx.fillStyle = '#e6cf9a'; ctx.fillRect(2300, 1850, 900, 550);                   // dunes
  ctx.fillStyle = '#b9c4c9'; ctx.fillRect(2050, 380, 1150, 700);                   // quarry rock
  ctx.fillStyle = '#8fce7e'; ctx.fillRect(2050, 980, 1150, 220);

  // roads (coast road pale, lanes sandy) with centre dashes
  for (const road of ROADS) {
    ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 34; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 3; ctx.setLineDash([16, 20]);
    ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.setLineDash([]);
  }

  // route to objective: dashed courier line + pulsing ring
  if (g.objective && g.objective.place) {
    const p = g.objective.place;
    ctx.strokeStyle = 'rgba(201,79,61,.85)'; ctx.lineWidth = 4; ctx.setLineDash([10, 12]);
    ctx.beginPath(); ctx.moveTo(g.player.x, g.player.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]);
    const r = 30 + Math.sin(g.t * 4) * 7;
    ctx.strokeStyle = '#c94f3d'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c94f3d';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 58); ctx.lineTo(p.x - 13, p.y - 82); ctx.lineTo(p.x + 13, p.y - 82); ctx.fill();
  }

  // flowers, rocks, stamps
  for (const f of g.scatter.flowers) { ctx.fillStyle = f.c; ctx.fillRect(f.x, f.y, 5, 5); }
  for (const r of g.scatter.rocks) {
    ctx.fillStyle = '#9aa5ab'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 13 * r.s, 9 * r.s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c3ccd1'; ctx.beginPath(); ctx.ellipse(r.x - 3, r.y - 3, 7 * r.s, 4 * r.s, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of g.scatter.stamps) {
    if (s.taken) continue;
    const bob = Math.sin(g.t * 3 + s.x) * 3;
    ctx.fillStyle = '#fff'; ctx.fillRect(s.x - 11, s.y - 14 + bob, 22, 28);
    ctx.strokeStyle = '#c94f3d'; ctx.lineWidth = 2; ctx.strokeRect(s.x - 11, s.y - 14 + bob, 22, 28);
    ctx.fillStyle = '#c94f3d'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('✉', s.x, s.y + 4 + bob);
  }

  // trees first, so town labels and landmarks stay readable above them
  for (const tr of g.scatter.trees) drawTree(ctx, tr);

  // houses + post offices
  for (const h of g.scatter.houses) drawHouse(ctx, h.x, h.y, h.w, h.roof, h.flip);
  for (const t of TOWNS) {
    drawHouse(ctx, t.x, t.y, 62, '#c94f3d', false, true);
    ctx.fillStyle = 'rgba(23,48,59,.82)';
    const label = t.name;
    ctx.font = 'bold 19px Georgia'; const w = ctx.measureText(label).width + 18;
    roundRect(ctx, t.x - w / 2, t.y - 92, w, 28, 8); ctx.fill();
    ctx.fillStyle = '#fff6dd'; ctx.textAlign = 'center'; ctx.fillText(label, t.x, t.y - 72);
  }

  for (const lm of LANDMARKS) drawLandmark(ctx, lm, g.t);

  // NPC townsfolk
  for (const n of g.npcs) drawPerson(ctx, n.x, n.y, n.colour, n.face, g.t + n.phase, false);
  // the parked bicycle (when not riding)
  if (!g.player.riding) drawBike(ctx, g.bike.x, g.bike.y, g.bike.angle, false);
  // courier
  if (g.player.riding) { drawBike(ctx, g.player.x, g.player.y, g.player.angle, true); drawPerson(ctx, g.player.x, g.player.y - 16, '#c94f3d', g.player.face, g.t * 2, true); }
  else drawPerson(ctx, g.player.x, g.player.y, '#c94f3d', g.player.face, g.t, false);
  // mailbag
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(g.player.x + 10, g.player.y - (g.player.riding ? 22 : 6), 15, 12);
  ctx.fillStyle = '#fff'; ctx.fillRect(g.player.x + 13, g.player.y - (g.player.riding ? 20 : 4), 9, 6);

  // NPC speech bubble
  if (g.bubble) {
    ctx.font = '16px Georgia'; const w = Math.min(360, ctx.measureText(g.bubble.text).width + 24);
    ctx.fillStyle = 'rgba(255,250,235,.96)'; roundRect(ctx, g.bubble.x - w / 2, g.bubble.y - 96, w, 40, 10); ctx.fill();
    ctx.fillStyle = '#17303b'; ctx.textAlign = 'center';
    wrapText(ctx, g.bubble.text, g.bubble.x, g.bubble.y - 72, w - 18, 18);
  }
}

function drawHouse(ctx, x, y, w, roof, flip, post = false) {
  const h = w * 0.72;
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(x - w / 2 + 4, y + h / 2 - 4, w, 10);
  ctx.fillStyle = post ? '#fff3d6' : '#fdf6e3'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 6, y - h / 2); ctx.lineTo(x, y - h / 2 - w * 0.42); ctx.lineTo(x + w / 2 + 6, y - h / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 7, y + h / 2 - 24, 14, 24);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - w / 2 + 8, y - 8, 11, 11); ctx.fillRect(x + w / 2 - 19, y - 8, 11, 11);
  if (post) {
    ctx.fillStyle = '#c94f3d'; ctx.fillRect(x - 30, y - h / 2 - 34, 60, 20);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('✉ POST', x, y - h / 2 - 20);
  }
}

function drawTree(ctx, tr) {
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(tr.x + 5, tr.y + 12 * tr.s, 17 * tr.s, 6 * tr.s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(tr.x - 3, tr.y, 6, 14 * tr.s);
  if (tr.pine) {
    ctx.fillStyle = '#2f5d43';
    for (let i = 0; i < 3; i++) {
      const w = (30 - i * 8) * tr.s, y = tr.y - i * 17 * tr.s;
      ctx.beginPath(); ctx.moveTo(tr.x - w / 2, y); ctx.lineTo(tr.x, y - 30 * tr.s); ctx.lineTo(tr.x + w / 2, y); ctx.closePath(); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#4e8f52'; ctx.beginPath(); ctx.arc(tr.x, tr.y - 18 * tr.s, 21 * tr.s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#67ab63'; ctx.beginPath(); ctx.arc(tr.x - 8 * tr.s, tr.y - 26 * tr.s, 13 * tr.s, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLandmark(ctx, lm, t) {
  const { x, y } = lm;
  ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
  const label = () => {
    const w = ctx.measureText(lm.name).width + 16;
    ctx.fillStyle = 'rgba(23,48,59,.8)'; roundRect(ctx, x - w / 2, y - 118, w, 25, 8); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(lm.name, x, y - 100);
  };
  if (lm.kind === 'lighthouse') {
    ctx.fillStyle = 'rgba(255,233,168,.28)';
    ctx.beginPath(); ctx.moveTo(x, y - 92);
    ctx.lineTo(x - 330, y - 150 + Math.sin(t * 0.7) * 60); ctx.lineTo(x - 330, y - 40 + Math.sin(t * 0.7) * 60); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#c94f3d' : '#fdf6e3'; ctx.fillRect(x - 17 + i, y - 88 + i * 19, 34 - i * 2, 19); }
    ctx.fillStyle = '#17303b'; ctx.fillRect(x - 13, y - 106, 26, 18);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y - 97, 7, 0, Math.PI * 2); ctx.fill();
    label();
  } else if (lm.kind === 'windmill') {
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.moveTo(x - 24, y + 34); ctx.lineTo(x - 13, y - 58); ctx.lineTo(x + 13, y - 58); ctx.lineTo(x + 24, y + 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a9e43'; ctx.beginPath(); ctx.moveTo(x - 16, y - 58); ctx.lineTo(x, y - 82); ctx.lineTo(x + 16, y - 58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      const a = t * 0.9 + i * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(x, y - 62); ctx.lineTo(x + Math.cos(a) * 52, y - 62 + Math.sin(a) * 52); ctx.stroke();
    }
    label();
  } else if (lm.kind === 'pier') {
    ctx.fillStyle = '#8a6238'; ctx.fillRect(x - 130, y - 14, 180, 28);
    ctx.fillStyle = '#6b4a2b'; for (let i = 0; i < 6; i++) ctx.fillRect(x - 120 + i * 32, y - 18, 7, 36);
    ctx.fillStyle = '#2e7d8c'; ctx.beginPath(); ctx.moveTo(x - 118, y + 34); ctx.lineTo(x - 58, y + 34); ctx.lineTo(x - 70, y + 52); ctx.lineTo(x - 106, y + 52); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 88, y + 34); ctx.lineTo(x - 88, y - 22); ctx.stroke();
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.moveTo(x - 88, y - 22); ctx.lineTo(x - 62, y + 26); ctx.lineTo(x - 88, y + 26); ctx.closePath(); ctx.fill();
    label();
  } else if (lm.kind === 'shrine') {
    ctx.fillStyle = '#d9c49a'; ctx.fillRect(x - 34, y + 16, 68, 12);
    ctx.fillStyle = '#b84a6e'; ctx.fillRect(x - 30, y - 46, 10, 62); ctx.fillRect(x + 20, y - 46, 10, 62); ctx.fillRect(x - 42, y - 58, 84, 13);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y - 6, 11 + Math.sin(t * 3) * 2, 0, Math.PI * 2); ctx.fill();
    label();
  } else if (lm.kind === 'station') {
    ctx.fillStyle = '#5b6b74'; ctx.fillRect(x - 130, y + 26, 260, 8);
    ctx.fillStyle = '#8a6238'; for (let i = 0; i < 9; i++) ctx.fillRect(x - 124 + i * 30, y + 22, 14, 16);
    drawHouse(ctx, x, y - 16, 86, '#6b7f8e', false);
    ctx.fillStyle = '#17303b'; ctx.font = 'bold 15px Georgia'; ctx.fillText('STATION', x, y - 78);
    label();
  } else if (lm.kind === 'oak') {
    ctx.fillStyle = '#5d3d20'; ctx.fillRect(x - 10, y - 30, 20, 66);
    ctx.fillStyle = '#3e7d46'; ctx.beginPath(); ctx.arc(x, y - 74, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#52985a'; ctx.beginPath(); ctx.arc(x - 34, y - 96, 38, 0, Math.PI * 2); ctx.arc(x + 36, y - 92, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 7; i++) ctx.fillRect(x - 44 + i * 15, y - 52 + (i % 3) * 12, 10, 7);
    label();
  }
}

export function drawPerson(ctx, x, y, colour, face, t, riding) {
  const step = riding ? 0 : Math.sin(t * 9) * 5;
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, y + 20, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (!riding) {
    ctx.strokeStyle = '#33424e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x - 6 + step, y + 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + 6 - step, y + 20); ctx.stroke();
  }
  ctx.fillStyle = colour; roundRect(ctx, x - 11, y - 16, 22, 26, 8); ctx.fill();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y - 30, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + (face >= 0 ? 2 : -16), y - 31, 14, 4);   // cap brim
}

export function drawBike(ctx, x, y, angle, riding) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.strokeStyle = '#17303b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-20, 12, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(22, 12, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#c94f3d'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-20, 12); ctx.lineTo(-4, -8); ctx.lineTo(16, -8); ctx.lineTo(22, 12);
  ctx.moveTo(-4, -8); ctx.lineTo(2, 12); ctx.lineTo(22, 12); ctx.stroke();
  ctx.strokeStyle = '#17303b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(20, -18); ctx.moveTo(13, -19); ctx.lineTo(27, -19); ctx.stroke();
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(-14, -17, 17, 9);   // saddle + parcel rack
  ctx.fillStyle = '#f2d492'; ctx.fillRect(-30, -6, 15, 11);   // parcel on the rack
  ctx.restore();
}

export function drawHUD(ctx, g, view) {
  // task card
  ctx.fillStyle = 'rgba(23,48,59,.88)'; roundRect(ctx, 18, 16, 430, 108, 14); ctx.fill();
  ctx.strokeStyle = '#e09a2b'; ctx.lineWidth = 2; roundRect(ctx, 18, 16, 430, 108, 14); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e09a2b'; ctx.font = 'bold 15px Georgia';
  ctx.fillText(`✉ DELIVERY ${Math.min(g.quest.delivered + 1, 9)} OF 9   ·   ${g.quest.coins} coins   ·   ${g.stampsGot}/24 stamps`, 36, 42);
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 23px Georgia';
  ctx.fillText(g.objective.title, 36, 72);
  ctx.font = '16px Georgia'; ctx.fillStyle = '#cfe3ea';
  wrapText(ctx, g.objective.text, 36, 96, 398, 19, 'left');
  if (g.objective.place) {
    const d = Math.round(Math.hypot(g.objective.place.x - g.player.x, g.objective.place.y - g.player.y) * 1.33);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'right';
    ctx.fillText(`${d} m`, 432, 42);
  }
  // stamina + mode
  ctx.fillStyle = 'rgba(23,48,59,.8)'; roundRect(ctx, 18, view.h - 58, 300, 42, 10); ctx.fill();
  ctx.fillStyle = '#fff6dd'; ctx.font = '15px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(g.player.riding ? 'Riding — E to hop off' : 'On foot — E at the bike to ride', 32, view.h - 40);
  ctx.fillStyle = '#3d5a68'; ctx.fillRect(32, view.h - 32, 160, 8);
  ctx.fillStyle = '#8fce7e'; ctx.fillRect(32, view.h - 32, 160 * g.player.stamina, 8);
  ctx.fillStyle = 'rgba(23,48,59,.8)'; roundRect(ctx, 330, view.h - 46, 330, 30, 9); ctx.fill();
  ctx.fillStyle = '#cfe3ea'; ctx.font = '14px Georgia';
  ctx.fillText('WASD move · SHIFT hurry · M map · T talk', 344, view.h - 26);
  if (g.quest.toastT > 0) {
    ctx.font = 'bold 25px Georgia'; const w = ctx.measureText(g.quest.toast).width + 44;
    ctx.fillStyle = 'rgba(201,79,61,.94)'; roundRect(ctx, view.w / 2 - w / 2, 140, w, 48, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(g.quest.toast, view.w / 2, 172);
  }
  drawMinimap(ctx, g, view);
}

function drawMinimap(ctx, g, view) {
  const w = 232, h = 174, x0 = view.w - w - 18, y0 = 16, sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.fillStyle = 'rgba(23,48,59,.9)'; roundRect(ctx, x0 - 6, y0 - 6, w + 12, h + 12, 12); ctx.fill();
  ctx.fillStyle = '#2e7d9b'; ctx.fillRect(x0, y0, WORLD.seaX * sx, h);
  ctx.fillStyle = '#8fce7e'; ctx.fillRect(x0 + WORLD.seaX * sx, y0, w - WORLD.seaX * sx, h);
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 2;
  for (const road of ROADS) { ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x0 + x * sx, y0 + y * sy) : ctx.moveTo(x0 + x * sx, y0 + y * sy)); ctx.stroke(); }
  for (const t of TOWNS) { ctx.fillStyle = t.roof; ctx.beginPath(); ctx.arc(x0 + t.x * sx, y0 + t.y * sy, 4, 0, Math.PI * 2); ctx.fill(); }
  if (g.objective.place) {
    ctx.fillStyle = '#c94f3d'; ctx.beginPath();
    ctx.arc(x0 + g.objective.place.x * sx, y0 + g.objective.place.y * sy, 6 + Math.sin(g.t * 5) * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#17303b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x0 + g.player.x * sx, y0 + g.player.y * sy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

export function drawFullMap(ctx, g, view) {
  ctx.fillStyle = 'rgba(16,36,46,.96)'; ctx.fillRect(0, 0, view.w, view.h);
  const w = 960, h = 580, x0 = (view.w - w) / 2, y0 = 30, sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.fillStyle = '#2e7d9b'; ctx.fillRect(x0, y0, WORLD.seaX * sx, h);
  ctx.fillStyle = '#ecd9a0'; ctx.fillRect(x0 + (WORLD.seaX - 60) * sx, y0, 130 * sx, h);
  ctx.fillStyle = '#8fce7e'; ctx.fillRect(x0 + (WORLD.seaX + 70) * sx, y0, w - (WORLD.seaX + 70) * sx, h);
  ctx.fillStyle = '#6fae6b'; ctx.fillRect(x0 + 1950 * sx, y0 + 1150 * sy, 1250 * sx, 900 * sy);
  ctx.fillStyle = '#e6cf9a'; ctx.fillRect(x0 + 2300 * sx, y0 + 1850 * sy, 900 * sx, 550 * sy);
  ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  for (const road of ROADS) { ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x0 + x * sx, y0 + y * sy) : ctx.moveTo(x0 + x * sx, y0 + y * sy)); ctx.stroke(); }
  ctx.textAlign = 'center';
  for (const t of TOWNS) {
    ctx.fillStyle = t.roof; ctx.beginPath(); ctx.arc(x0 + t.x * sx, y0 + t.y * sy, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#17303b'; ctx.font = 'bold 19px Georgia';
    ctx.fillText(t.name, x0 + t.x * sx, y0 + t.y * sy - 16);
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#e09a2b'; ctx.font = '20px Georgia';
    ctx.fillText('★', x0 + lm.x * sx, y0 + lm.y * sy + 6);
    ctx.fillStyle = '#5a4326'; ctx.font = 'italic 15px Georgia'; ctx.textAlign = 'left';
    ctx.fillText(lm.name, x0 + lm.x * sx + 14, y0 + lm.y * sy + 24); ctx.textAlign = 'center';
  }
  if (g.objective.place) {
    ctx.strokeStyle = '#c94f3d'; ctx.lineWidth = 4; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(x0 + g.player.x * sx, y0 + g.player.y * sy);
    ctx.lineTo(x0 + g.objective.place.x * sx, y0 + g.objective.place.y * sy); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.fillStyle = '#c94f3d'; ctx.beginPath(); ctx.arc(x0 + g.player.x * sx, y0 + g.player.y * sy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 34px Georgia';
  ctx.fillText('SALTROAD — 9 towns, 1 courier, 2.4 km of coast', view.w / 2, view.h - 34);
  ctx.font = '17px Georgia'; ctx.fillStyle = '#cfe3ea';
  ctx.fillText('Coast road west · inland lanes east · M to close the map', view.w / 2, view.h - 10);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function wrapText(ctx, text, x, y, maxW, lh, align = 'center') {
  const words = text.split(' '); let line = '', yy = y;
  const prev = ctx.textAlign; ctx.textAlign = align;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  ctx.textAlign = prev;
}
