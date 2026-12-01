// Moonshade Conservatory — all canvas drawing, procedural art only.
// The beds are the hero: big, readable, with growth stage, moisture, shade and
// compost visible on every bed without opening any menu.

import { MOONSHADE_CROPS, moonshadeCropById, moonshadeStageName } from './moonshade-crops.js';
import { MOONSHADE_SHADE_LABELS, moonshadeMoistureLabel, moonshadeBedComfort } from './moonshade-soil.js';
import { moonshadeTimeOfDay, moonshadeSeasonInfo, moonshadeNearestBed, MOONSHADE_BUILDABLES } from './moonshade-conservatory.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour;
  ctx.font = (weight || '600') + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// One plant, drawn differently at every stage and for every crop.
export function moonshadeDrawPlant(ctx, crop, stage, x, y, scale, glow) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (stage === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 12, 0); ctx.quadraticCurveTo(i * 12, -10, i * 14, -16); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(i * 14, -18, 7, 4, i * 0.4, 0, 6.29); ctx.fill();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 13, 0); ctx.quadraticCurveTo(i * 16, -22, i * 12, -38); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(i * 12 - 6, -26, 10, 5, -0.5, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(i * 12 + 6, -34, 10, 5, 0.5, 0, 6.29); ctx.fill();
    }
  } else if (stage === 3) {
    ctx.fillStyle = crop.leaf;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.ellipse(i * 14, -26, 16, 22, 0, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = crop.colour;
    ctx.beginPath(); ctx.arc(0, -48, 6, 0, 6.29); ctx.fill();
  } else {
    // Ready: full plant + unmistakable fruit / bloom, with a soft glow.
    if (glow) {
      ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
      ctx.beginPath(); ctx.arc(0, -34, 40, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = crop.leaf;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.ellipse(i * 15, -28, 19, 26, 0, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'mooncap') {
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath(); ctx.arc(i * 15, -52, 11, Math.PI, 0); ctx.fill();
        ctx.fillRect(i * 15 - 3, -52, 6, 12);
      }
    } else if (crop.id === 'moonflower') {
      for (let p = 0; p < 6; p += 1) {
        const a = (p / 6) * 6.29;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 12, -54 + Math.sin(a) * 12, 9, 6, a, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -54, 6, 0, 6.29); ctx.fill();
    } else {
      const spots = [[-14, -44], [0, -56], [14, -44], [-7, -34], [7, -34]];
      spots.forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(dx, dy, 7, 0, 6.29); ctx.fill(); });
    }
  }
  ctx.restore();
}

function moonshadeDrawBed(ctx, state, bed, index, selected) {
  const crop = bed.cropId ? moonshadeCropById(bed.cropId) : null;
  // Wooden frame + soil.
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, bed.x - 6, bed.y - 6, bed.w + 12, bed.h + 12, 10); ctx.fill();
  const wet = bed.moisture / 100;
  ctx.fillStyle = bed.rotted ? '#3a2f2a' : 'rgb(' + Math.round(74 - wet * 22) + ',' + Math.round(52 - wet * 10) + ',' + Math.round(38 - wet * 6) + ')';
  rr(ctx, bed.x, bed.y, bed.w, bed.h, 8); ctx.fill();
  // Soil rows.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let r = 1; r < 3; r += 1) {
    ctx.beginPath(); ctx.moveTo(bed.x + 8, bed.y + (bed.h / 3) * r); ctx.lineTo(bed.x + bed.w - 8, bed.y + (bed.h / 3) * r); ctx.stroke();
  }
  if (crop && bed.stage > 0) {
    const positions = [0.22, 0.5, 0.78];
    positions.forEach((fx, i) => {
      moonshadeDrawPlant(ctx, crop, bed.stage, bed.x + bed.w * fx, bed.y + bed.h - 34 + (i % 2) * 8, 0.95, bed.stage === 4);
    });
    if (bed.sparkle > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * bed.sparkle) + ')';
      ctx.beginPath(); ctx.arc(bed.x + bed.w / 2, bed.y + 18, 10 * bed.sparkle + 4, 0, 6.29); ctx.fill();
    }
  } else {
    text(ctx, bed.rotted ? 'Busuk — bersihkan dengan tanam baru' : 'Bedengan kosong — pilih benih, tekan E', bed.x + bed.w / 2, bed.y + bed.h / 2 + 5, 14, '#d8cbb8', 'center');
  }
  // Shade veil over the bed.
  if (bed.shade === 2) {
    ctx.fillStyle = 'rgba(40, 30, 80, 0.30)';
    rr(ctx, bed.x, bed.y, bed.w, bed.h, 8); ctx.fill();
  } else if (bed.shade === 1) {
    ctx.fillStyle = 'rgba(40, 30, 80, 0.13)';
    rr(ctx, bed.x, bed.y, bed.w, bed.h, 8); ctx.fill();
  }
  // Shade cloth lines at the top edge.
  ctx.strokeStyle = 'rgba(220,220,255,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i <= bed.shade * 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(bed.x + 10 + i * 22, bed.y + 4); ctx.lineTo(bed.x + 26 + i * 22, bed.y + 4); ctx.stroke();
  }
  // Label + meters row under the soil, pulled up so the next row's frame
  // (drawn later, starting 6px above its bed) never covers the water bar.
  const label = (index + 1) + '. ' + (crop ? crop.name + ' · ' + moonshadeStageName(bed.stage) + (bed.stage > 0 ? ' ' + Math.round(bed.growth * 100) + '%' : '') : 'Kosong');
  text(ctx, label, bed.x, bed.y + bed.h + 14, 15, '#eef2ff', 'left', '700');
  // Moisture bar.
  ctx.fillStyle = '#1c2433'; rr(ctx, bed.x, bed.y + bed.h + 20, 150, 10, 5); ctx.fill();
  ctx.fillStyle = bed.moisture > 92 ? '#e76f51' : bed.moisture < 25 ? '#e9c46a' : '#4ecdc4';
  rr(ctx, bed.x, bed.y + bed.h + 20, Math.max(8, 150 * bed.moisture / 100), 10, 5); ctx.fill();
  text(ctx, 'Air ' + Math.round(bed.moisture) + '% ' + moonshadeMoistureLabel(bed.moisture), bed.x + 158, bed.y + bed.h + 29, 13, '#cdd6f4');
  // Shade + compost chips on the right of the bed.
  text(ctx, 'Teduh: ' + MOONSHADE_SHADE_LABELS[bed.shade], bed.x + bed.w - 8, bed.y + 18, 13, '#eef2ff', 'right', '700');
  text(ctx, 'Kompos ' + '●'.repeat(bed.compost) + '○'.repeat(3 - bed.compost), bed.x + bed.w - 8, bed.y + 36, 13, '#f4a261', 'right');
  if (bed.sprinkler) text(ctx, '◉ Sprinkler', bed.x + bed.w - 8, bed.y + 54, 13, '#7ec8e3', 'right');
  if (selected) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    rr(ctx, bed.x - 10, bed.y - 10, bed.w + 20, bed.h + 40, 12); ctx.stroke();
  }
  if (crop && bed.stage === 4) {
    // Badge INSIDE the bed, top-left: it can no longer cover the label or
    // water bar of the row above, and it clears the shade/compost chips
    // on the right.
    ctx.fillStyle = '#ffd166';
    rr(ctx, bed.x + 6, bed.y + 4, 104, 20, 10); ctx.fill();
    text(ctx, 'SIAP PANEN (Q)', bed.x + 58, bed.y + 18, 12, '#231f20', 'center', '800');
  }
}

function moonshadeDrawPlayer(ctx, state) {
  const p = state.player;
  const bob = p.walking ? Math.sin(p.walking) * 3 : 0;
  // Full body, drawn large and in the foreground layer (called last in the
  // garden), so beds and panels never cover it. Feet sit at p.y.
  ctx.save();
  ctx.translate(p.x, p.y + bob * 0.3);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 36, 30, 8, 0, 0, 6.29); ctx.fill();
  // Legs + boots.
  ctx.fillStyle = '#3d405b';
  ctx.fillRect(-16, 8, 13, 24); ctx.fillRect(3, 8, 13, 24);
  ctx.fillStyle = '#231f20';
  ctx.fillRect(-17, 30, 15, 7); ctx.fillRect(2, 30, 15, 7);
  // Coat.
  ctx.fillStyle = '#2a9d8f';
  rr(ctx, -24, -22, 48, 34, 10); ctx.fill();
  ctx.fillStyle = '#f4a261'; ctx.fillRect(-24, 8, 48, 4);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-4, -22, 8, 34);
  // Head + straw hat.
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(0, -38, 16, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#231f20';
  ctx.beginPath(); ctx.arc(-5, -40, 2, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -40, 2, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(0, -48, 31, 8, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(-13, -66, 26, 18);
  ctx.fillStyle = '#e76f51'; ctx.fillRect(-13, -52, 26, 4);
  // Arm + BIG watering can in hand, beside the body in a contrasting
  // orange, with a clear can body, spout, rose head and handle.
  const raise = p.canRaise > 0 ? -10 : 0;
  const side = p.facing || 1;
  ctx.strokeStyle = '#f2c29b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(side * 18, -10); ctx.lineTo(side * 32, 0 + raise); ctx.stroke();
  // Can body fully beside the coat on the facing side (mirrored for -1).
  const canX = side > 0 ? 30 : -66;
  ctx.fillStyle = '#ff9f1c';
  ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 3;
  rr(ctx, canX, -20 + raise, 36, 30, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(canX + 4, -20 + raise + 5, 28, 7);
  // Spout pointing outwards, away from the body.
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath();
  ctx.moveTo(side * 62, -10 + raise);
  ctx.lineTo(side * 76, -2 + raise);
  ctx.lineTo(side * 76, 6 + raise);
  ctx.lineTo(side * 62, 0 + raise);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Rose head at the spout tip.
  ctx.fillStyle = '#e76f51';
  ctx.beginPath(); ctx.arc(side * 78, 2 + raise, 7, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(side * 78, 2 + raise, 7, 0, 6.29); ctx.stroke();
  // Handle above the can.
  ctx.strokeStyle = '#eef2ff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(side * 48, -20 + raise, 10, Math.PI, 0); ctx.stroke();
  if (p.canRaise > 0) {
    ctx.fillStyle = '#7ec8e3';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.arc(side * (80 + i * 3), 12 + raise + i * 6, 3, 0, 6.29); ctx.fill();
    }
  }
  ctx.restore();
  // "Kamu" label in its own pill ABOVE the hat, with a gap, so it covers
  // neither the player nor (at the staged foreground spot) any bed.
  const labelY = p.y - 78;
  ctx.fillStyle = 'rgba(20, 26, 44, 0.92)';
  rr(ctx, p.x - 32, labelY - 14, 64, 19, 9); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1;
  rr(ctx, p.x - 32, labelY - 14, 64, 19, 9); ctx.stroke();
  text(ctx, 'Kamu', p.x, labelY, 12, '#eef2ff', 'center', '700');
}

function moonshadeDrawCalendar(ctx, state) {
  const info = moonshadeSeasonInfo(state);
  const x0 = 690, y0 = 8;
  ctx.fillStyle = 'rgba(20, 26, 44, 0.92)';
  rr(ctx, x0, y0, 360, 50, 10); ctx.fill();
  text(ctx, info.season.name, x0 + 14, y0 + 21, 15, '#ffd166', 'left', '800');
  text(ctx, 'Hari ' + state.day + ' · hari ke-' + info.dayInSeason + '/' + info.season.days + ' musim', x0 + 14, y0 + 41, 13, '#cdd6f4');
  // 6 day pips for the season.
  for (let i = 0; i < info.season.days; i += 1) {
    const cx = x0 + 240 + i * 18, cy = y0 + 25;
    ctx.fillStyle = i + 1 === info.dayInSeason ? '#ffd166' : i + 1 < info.dayInSeason ? '#2a9d8f' : '#3d405b';
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 6.29); ctx.fill();
    if (i + 1 === info.dayInSeason) { ctx.fillStyle = '#231f20'; text(ctx, String(i + 1), cx, cy + 4, 11, '#231f20', 'center', '800'); }
  }
  // Clock bar: dawn / day / dusk / night.
  const tod = moonshadeTimeOfDay(state);
  text(ctx, 'Waktu: ' + tod.toUpperCase(), 1070, 22, 14, '#eef2ff', 'left', '700');
  ctx.fillStyle = '#1c2433'; rr(ctx, 1070, 30, 180, 10, 5); ctx.fill();
  ctx.fillStyle = tod === 'night' ? '#5b6ee1' : tod === 'dusk' ? '#e76f51' : '#e9c46a';
  rr(ctx, 1070, 30, 180 * state.clock, 10, 5); ctx.fill();
  text(ctx, 'N = akhiri hari', 1070, 56, 12, '#cdd6f4');
}

export function moonshadeDrawHud(ctx, state) {
  // Top bar.
  ctx.fillStyle = '#141a2c';
  ctx.fillRect(0, 0, 1280, 66);
  text(ctx, '🌙 MOONSHADE CONSERVATORY', 18, 28, 20, '#f4eefc', 'left', '800');
  text(ctx, 'Rumah kaca teduh · @dreamwv', 18, 50, 13, '#a8b2d1');
  text(ctx, '🪙 ' + state.coins + ' koin', 400, 30, 19, '#ffd166', 'left', '800');
  text(ctx, 'Kompos: ' + state.compostStock + ' · Panen: ' + state.harvests, 400, 51, 13, '#cdd6f4');
  moonshadeDrawCalendar(ctx, state);
  // Message line. Suppressed in build mode: the contained build panel
  // occupies the same top strip and would cover it.
  if (state.messageTimer > 0 && !state.buildMode) {
    ctx.fillStyle = 'rgba(20, 26, 44, 0.9)';
    rr(ctx, 18, 72, Math.min(760, 24 + state.message.length * 7.5), 26, 8); ctx.fill();
    text(ctx, state.message, 30, 90, 14, '#eef2ff');
  }
  if (state.daySummary) {
    text(ctx, state.daySummary, 1262, 90, 13, '#ffd166', 'right', '700');
  }
}

function moonshadeDrawInventory(ctx, state) {
  const y0 = 612;
  ctx.fillStyle = 'rgba(20, 26, 44, 0.95)';
  rr(ctx, 16, y0, 880, 96, 10); ctx.fill();
  text(ctx, 'BENIH  (1–5 pilih · E tanam · Space siram · Q panen · C kompos · R teduh)', 28, y0 + 20, 12, '#a8b2d1', 'left', '700');
  MOONSHADE_CROPS.forEach((crop, i) => {
    const x = 28 + i * 172;
    const sel = state.selectedCrop === crop.id;
    ctx.fillStyle = sel ? 'rgba(255, 209, 102, 0.22)' : 'rgba(255,255,255,0.05)';
    rr(ctx, x, y0 + 28, 160, 56, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; rr(ctx, x, y0 + 28, 160, 56, 8); ctx.stroke(); }
    moonshadeDrawPlant(ctx, crop, 3, x + 24, y0 + 66, 0.55, false);
    text(ctx, crop.key + ' ' + crop.name, x + 44, y0 + 50, 13, '#eef2ff', 'left', '700');
    text(ctx, 'Benih ' + (state.seeds[crop.id] || 0) + ' · Panen ' + (state.harvest[crop.id] || 0) + ' · ' + crop.seedCost + ' koin', x + 44, y0 + 68, 12, '#cdd6f4');
  });
  // Harvest + build summary on the right. Built names wrap to two short
  // lines so the list never runs past the panel / canvas right edge.
  ctx.fillStyle = 'rgba(20, 26, 44, 0.95)';
  rr(ctx, 908, y0, 356, 96, 10); ctx.fill();
  text(ctx, 'BANGUNAN  (Tab/B · klik / 6–9 beli)', 920, y0 + 20, 12, '#a8b2d1', 'left', '700');
  const builtNames = [];
  if (state.built.compostbin) builtNames.push('Compost Bin');
  if (state.built.shadehouse) builtNames.push('Shade House');
  if (state.built.lantern) builtNames.push('Night Lantern');
  const sprinklers = state.beds.filter((b) => b.sprinkler).length;
  if (sprinklers) builtNames.push('Sprinkler ×' + sprinklers);
  const builtLines = [];
  for (let i = 0; i < builtNames.length; i += 2) builtLines.push(builtNames.slice(i, i + 2).join(' · '));
  if (!builtLines.length) builtLines.push('Belum ada — Tab untuk membangun');
  builtLines.forEach((line, li) => {
    text(ctx, (li === 0 ? 'Terbangun: ' : '') + line, 920, y0 + 44 + li * 16, 12, '#eef2ff');
  });
  text(ctx, 'WASD/panah gerak · klik bedengan · N akhiri hari', 920, y0 + 82, 12, '#cdd6f4');
}

export function moonshadeDrawGarden(ctx, state) {
  const tod = moonshadeTimeOfDay(state);
  // Dusk glasshouse backdrop: gradient sky through glass, teal-violet.
  const sky = ctx.createLinearGradient(0, 66, 0, 610);
  if (tod === 'night') { sky.addColorStop(0, '#1b1b3a'); sky.addColorStop(1, '#2d2a4a'); }
  else if (tod === 'dusk') { sky.addColorStop(0, '#6d597a'); sky.addColorStop(1, '#3d405b'); }
  else if (tod === 'dawn') { sky.addColorStop(0, '#8e7cc3'); sky.addColorStop(1, '#4a6b6b'); }
  else { sky.addColorStop(0, '#7fb3a8'); sky.addColorStop(1, '#3f6b5e'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 66, 1280, 544);
  // Glasshouse frame: roof arches + posts.
  ctx.strokeStyle = 'rgba(238, 242, 255, 0.55)'; ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i += 1) {
    const x = 40 + i * 400;
    ctx.beginPath(); ctx.moveTo(x, 610); ctx.lineTo(x, 150); ctx.quadraticCurveTo(x + 200, 66, x + 400, 150); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(40, 150); ctx.lineTo(1240, 150); ctx.stroke();
  // Ground path.
  ctx.fillStyle = tod === 'night' ? '#2a2f3a' : '#5b6b52';
  ctx.fillRect(0, 560, 1280, 50);
  // Built structures at the edges.
  if (state.built.compostbin) {
    ctx.fillStyle = '#6b4a2f'; rr(ctx, 24, 470, 62, 52, 6); ctx.fill();
    ctx.fillStyle = '#8b5a2b'; ctx.beginPath(); ctx.ellipse(55, 470, 30, 12, 0, 0, 6.29); ctx.fill();
    text(ctx, 'KOMPOS', 55, 540, 11, '#f4eefc', 'center', '800');
  }
  if (state.built.lantern) {
    [190, 1090].forEach((lx) => {
      ctx.strokeStyle = '#231f20'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, 560); ctx.lineTo(lx, 500); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(lx, 492, 10, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255, 209, 102, 0.25)'; ctx.beginPath(); ctx.arc(lx, 492, 30, 0, 6.29); ctx.fill();
    });
    text(ctx, 'LENTERA', 1090, 600, 11, '#f4eefc', 'center', '800');
  }
  if (state.built.shadehouse) {
    ctx.fillStyle = 'rgba(40, 30, 80, 0.35)';
    ctx.fillRect(40, 150, 1200, 60);
    text(ctx, 'SHADE HOUSE — teduh merata', 640, 190, 14, '#eef2ff', 'center', '700');
  }
  // Beds, hero of the frame.
  const nearest = moonshadeNearestBed(state);
  state.beds.forEach((bed, i) => moonshadeDrawBed(ctx, state, bed, i, i === state.selectedBed || i === nearest));
  // Fireflies + particles.
  if (tod === 'night' || tod === 'dusk') {
    state.fireflies.forEach((f) => {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(f.phase));
      ctx.fillStyle = 'rgba(241, 250, 140, ' + a.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(f.x, f.y, 3, 0, 6.29); ctx.fill();
    });
  }
  state.particles.forEach((pt) => {
    ctx.fillStyle = pt.colour;
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.5, 0, 6.29); ctx.fill();
    ctx.globalAlpha = 1;
  });
  // Night veil before the detail strip and the player, so neither is dimmed.
  if (tod === 'night') {
    ctx.fillStyle = 'rgba(20, 16, 48, 0.22)';
    ctx.fillRect(0, 66, 1280, 544);
  }
  // Selected bed detail strip.
  const bed = state.beds[state.selectedBed];
  const crop = bed && bed.cropId ? moonshadeCropById(bed.cropId) : null;
  ctx.fillStyle = 'rgba(20, 26, 44, 0.92)';
  rr(ctx, 330, 568, 620, 40, 8); ctx.fill();
  if (crop) {
    const comfort = Math.round(moonshadeBedComfort(bed, crop) * 100);
    text(ctx, 'Bedengan ' + (state.selectedBed + 1) + ': ' + crop.name + ' · ' + moonshadeStageName(bed.stage) + ' ' + Math.round(bed.growth * 100) + '% · Kenyamanan ' + comfort + '% · ' + crop.blurb, 640, 593, 13, '#eef2ff', 'center');
  } else {
    text(ctx, 'Bedengan ' + (state.selectedBed + 1) + ' kosong · pilih benih 1–5 lalu E untuk menanam', 640, 593, 13, '#eef2ff', 'center');
  }
  // Player LAST in the garden, in the front layer: beds, veil and the
  // detail strip can never cover the body or the watering can.
  moonshadeDrawPlayer(ctx, state);
}

export function moonshadeRender(ctx, state) {
  ctx.clearRect(0, 0, 1280, 720);
  moonshadeDrawGarden(ctx, state);
  moonshadeDrawInventory(ctx, state);
  moonshadeDrawHud(ctx, state);
  if (state.buildMode) {
    // One contained panel directly under the HUD: it never leaves the
    // 1280-wide canvas, never overlaps the HUD, the message line (suppressed
    // in build mode), the Shade House label at y=178, or the top beds.
    ctx.fillStyle = 'rgba(255, 209, 102, 0.10)';
    ctx.fillRect(0, 66, 1280, 544);
    ctx.fillStyle = 'rgba(20, 26, 44, 0.95)';
    rr(ctx, 290, 74, 700, 96, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    rr(ctx, 290, 74, 700, 96, 10); ctx.stroke();
    text(ctx, 'MODE BUILD — Tab / B untuk tutup', 310, 100, 15, '#ffd166', 'left', '800');
    const shorts = { compostbin: '+2 kompos tiap pagi', shadehouse: 'teduh gratis', sprinkler: 'air otomatis', lantern: 'bonus Moonflower' };
    MOONSHADE_BUILDABLES.forEach((b, i) => {
      const owned = b.id === 'sprinkler' ? state.beds[state.selectedBed].sprinkler : state.built[b.id];
      const x = 310 + (i % 2) * 340;
      const y = 126 + Math.floor(i / 2) * 26;
      text(ctx, (i + 6) + '. ' + b.name + ' — ' + b.cost + ' koin · ' + shorts[b.id] + (owned ? ' · SUDAH' : ''), x, y, 13, '#eef2ff', 'left');
    });
  }
}
