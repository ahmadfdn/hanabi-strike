// Hand-inked Ukiyo-e Night Festival Sky renderer & explosive additive Hanabi VFX compositor (v3).
// Features ornate scaled Paper-Dragon Serpents, Kabuki Oni-Masks, calligraphy Lantern Bombers,
// storm-god Raijin Thunder-Drum with crackling lightning arcs, lantern boats, and live river reflections.

import { getBossDrumPositions } from './bossPatterns.js';

const W = 1280;
const H = 720;
const INK = '#140d1b';

export function createRenderer(rng) {
  let backdropCanvas = null;

  // Deterministic drifting parallax clouds, sky lanterns, stars & river lantern boats
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    clouds.push({
      x: ((i * 195 + rng() * 90) % (W + 240)) - 120,
      y: 95 + (i % 4) * 78 + rng() * 24,
      scale: 0.72 + (i % 3) * 0.28,
      speed: 8 + (i % 3) * 5,
      tint: i % 2 === 0 ? 'rgba(42, 29, 78, 0.56)' : 'rgba(98, 36, 68, 0.44)',
    });
  }

  const skyLanterns = [];
  for (let i = 0; i < 24; i++) {
    const depth = 0.4 + rng() * 0.85;
    skyLanterns.push({
      x: rng() * W,
      y: 120 + rng() * 440,
      depth,
      speedY: 9 + depth * 15,
      swayPhase: rng() * Math.PI * 2,
      swayAmp: 6 + rng() * 10,
      hue: i % 4 === 0 ? '#ff9f5a' : '#ffcf70',
    });
  }

  const stars = [];
  for (let i = 0; i < 76; i++) {
    stars.push({
      x: rng() * W,
      y: 18 + rng() * 320,
      r: 0.7 + rng() * 1.6,
      phase: rng() * Math.PI * 2,
    });
  }

  const lanternBoats = [
    { x: 205, y: 634, scale: 0.88, speed: 6.5, hue: '#ffd166' },
    { x: 342, y: 654, scale: 1.04, speed: 8.2, hue: '#ff9f5a' },
    { x: 548, y: 632, scale: 0.84, speed: 5.8, hue: '#ffd166' },
    { x: 694, y: 658, scale: 1.08, speed: 7.4, hue: '#ffcf70' },
    { x: 856, y: 636, scale: 0.9, speed: 6.2, hue: '#ff9f5a' },
    { x: 1038, y: 652, scale: 1.0, speed: 7.1, hue: '#ffd166' },
  ];

  function buildBackdrop() {
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const g = off.getContext('2d');

    // 1. Rich Ukiyo-e twilight indigo-to-crimson sky gradient
    const sky = g.createLinearGradient(0, 0, 0, 612);
    sky.addColorStop(0.0, '#0a102b');
    sky.addColorStop(0.32, '#1a1a4b');
    sky.addColorStop(0.62, '#451f4e');
    sky.addColorStop(0.84, '#8d2942');
    sky.addColorStop(1.0, '#df6f3a');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, 616);

    // 2. Luminous Full Moon with double halo & soft painterly craters
    const mx = 278;
    const my = 178;
    const mr = 86;

    const moonHalo = g.createRadialGradient(mx, my, mr * 0.45, mx, my, mr * 3.2);
    moonHalo.addColorStop(0, 'rgba(255, 242, 204, 0.48)');
    moonHalo.addColorStop(0.38, 'rgba(255, 202, 130, 0.18)');
    moonHalo.addColorStop(1, 'rgba(255, 150, 90, 0)');
    g.fillStyle = moonHalo;
    g.beginPath();
    g.arc(mx, my, mr * 3.2, 0, Math.PI * 2);
    g.fill();

    const moonDisc = g.createRadialGradient(mx - 22, my - 22, 10, mx, my, mr);
    moonDisc.addColorStop(0, '#fffef7');
    moonDisc.addColorStop(0.68, '#ffedc4');
    moonDisc.addColorStop(1, '#f3c67a');
    g.fillStyle = moonDisc;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.fill();

    g.save();
    g.beginPath();
    g.arc(mx, my, mr - 1, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = 'rgba(186, 134, 86, 0.14)';
    g.beginPath();
    g.ellipse(mx + 22, my - 12, 34, 24, 0.3, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(mx - 26, my + 24, 28, 18, -0.4, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(mx + 14, my + 32, 22, 13, 0.1, 0, Math.PI * 2);
    g.fill();
    g.restore();

    g.strokeStyle = 'rgba(255, 248, 224, 0.78)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.stroke();

    // 3. Silhouetted Mount Fuji peak with richer moonlight rim-glow & layered twilight ridges
    const fujiGlow = g.createRadialGradient(742, 405, 18, 742, 415, 215);
    fujiGlow.addColorStop(0, 'rgba(255, 230, 178, 0.28)');
    fujiGlow.addColorStop(0.55, 'rgba(220, 118, 92, 0.1)');
    fujiGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = fujiGlow;
    g.beginPath();
    g.arc(742, 415, 215, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#23173e';
    g.beginPath();
    g.moveTo(0, 610);
    g.lineTo(0, 520);
    g.quadraticCurveTo(210, 485, 420, 515);
    g.quadraticCurveTo(615, 430, 742, 392);
    g.lineTo(790, 392);
    g.quadraticCurveTo(920, 444, 1120, 508);
    g.lineTo(W, 490);
    g.lineTo(W, 610);
    g.closePath();
    g.fill();

    // Crisp moonlight rim-glow tracing Mount Fuji's moon-facing left ridge & snow cap
    g.save();
    g.strokeStyle = 'rgba(255, 236, 188, 0.68)';
    g.lineWidth = 2.8;
    g.shadowColor = 'rgba(255, 224, 152, 0.75)';
    g.shadowBlur = 10;
    g.beginPath();
    g.moveTo(458, 504);
    g.quadraticCurveTo(622, 432, 742, 392);
    g.lineTo(784, 392);
    g.stroke();
    g.restore();

    const snowGrad = g.createLinearGradient(710, 392, 818, 446);
    snowGrad.addColorStop(0, 'rgba(255, 244, 214, 0.56)');
    snowGrad.addColorStop(0.55, 'rgba(255, 222, 176, 0.34)');
    snowGrad.addColorStop(1, 'rgba(180, 140, 185, 0.14)');
    g.fillStyle = snowGrad;
    g.beginPath();
    g.moveTo(742, 392);
    g.lineTo(790, 392);
    g.lineTo(842, 436);
    g.lineTo(806, 427);
    g.lineTo(782, 444);
    g.lineTo(758, 426);
    g.lineTo(732, 440);
    g.lineTo(700, 428);
    g.closePath();
    g.fill();

    // Warm horizon mist band
    const mist = g.createLinearGradient(0, 470, 0, 615);
    mist.addColorStop(0, 'rgba(240, 128, 72, 0)');
    mist.addColorStop(0.65, 'rgba(240, 120, 72, 0.24)');
    mist.addColorStop(1, 'rgba(255, 168, 96, 0.38)');
    g.fillStyle = mist;
    g.fillRect(0, 470, W, 145);

    // 4. Silhouetted Pagoda Roofs & Crimson Torii Bridge
    drawPagodaSilhouette(g, 118, 606, 1.05);
    drawPagodaSilhouette(g, 1148, 606, 0.96);
    drawToriiAndBridge(g, 415, 608);

    // Distant pine embankment
    g.fillStyle = '#151026';
    g.beginPath();
    g.moveTo(0, 614);
    for (let x = 0; x <= W; x += 40) {
      const bump = Math.sin(x * 0.032) * 8 + Math.cos(x * 0.081) * 5;
      g.lineTo(x, 602 - Math.max(0, bump));
    }
    g.lineTo(W, 616);
    g.closePath();
    g.fill();

    // 5. Shimmering Festival Lake Base (y: 612..720)
    const water = g.createLinearGradient(0, 612, 0, H);
    water.addColorStop(0, '#501f3d');
    water.addColorStop(0.32, '#241840');
    water.addColorStop(1, '#0c0f24');
    g.fillStyle = water;
    g.fillRect(0, 612, W, H - 612);

    // Moon shimmer reflection column in the lake
    const refl = g.createLinearGradient(mx - 60, 614, mx + 60, H);
    refl.addColorStop(0, 'rgba(255, 226, 156, 0.48)');
    refl.addColorStop(0.6, 'rgba(255, 190, 112, 0.18)');
    refl.addColorStop(1, 'rgba(255, 160, 90, 0)');
    g.fillStyle = refl;
    g.fillRect(mx - 66, 614, 132, H - 614);

    // Warm Pagoda lantern reflections beneath both left & right pagodas
    for (const px of [118, 1148]) {
      const pagRefl = g.createLinearGradient(px, 614, px, H);
      pagRefl.addColorStop(0, 'rgba(255, 206, 110, 0.44)');
      pagRefl.addColorStop(0.55, 'rgba(235, 108, 62, 0.18)');
      pagRefl.addColorStop(1, 'rgba(235, 80, 50, 0)');
      g.fillStyle = pagRefl;
      g.fillRect(px - 36, 614, 72, H - 614);
    }

    // Torii crimson water reflection
    const toriiRefl = g.createLinearGradient(415, 614, 415, H);
    toriiRefl.addColorStop(0, 'rgba(235, 52, 68, 0.36)');
    toriiRefl.addColorStop(1, 'rgba(235, 52, 68, 0)');
    g.fillStyle = toriiRefl;
    g.fillRect(352, 614, 128, H - 614);

    // Subtle artisanal Washi woodblock fiber grain
    g.save();
    g.fillStyle = 'rgba(255, 240, 210, 0.025)';
    for (let i = 0; i < 420; i++) {
      g.fillRect((i * 197) % W, (i * 113) % H, 18 + (i % 24), 1);
    }
    g.restore();

    return off;
  }

  function drawPagodaSilhouette(g, cx, baseY, scale) {
    g.save();
    g.translate(cx, baseY);
    g.scale(scale, scale);

    const tiers = [
      { y: -38, w: 118, h: 36 },
      { y: -88, w: 94, h: 34 },
      { y: -134, w: 72, h: 30 },
    ];

    for (const tier of tiers) {
      g.fillStyle = '#1b1128';
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.fillRect(-tier.w * 0.34, tier.y, tier.w * 0.68, tier.h);
      g.strokeRect(-tier.w * 0.34, tier.y, tier.w * 0.68, tier.h);

      // Warm glowing shoji windows
      g.fillStyle = '#ffd57a';
      const winCount = 3;
      const spacing = (tier.w * 0.5) / winCount;
      for (let i = 0; i < winCount; i++) {
        const wx = -tier.w * 0.24 + i * spacing + 4;
        g.fillRect(wx, tier.y + 8, spacing * 0.56, tier.h * 0.5);
      }

      // Upturned crimson-inked pagoda eaves + gold hanging eave lanterns
      g.fillStyle = '#4e162c';
      g.strokeStyle = '#e05252';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-tier.w * 0.62, tier.y + 4);
      g.quadraticCurveTo(-tier.w * 0.42, tier.y + 2, -tier.w * 0.32, tier.y - 16);
      g.lineTo(tier.w * 0.32, tier.y - 16);
      g.quadraticCurveTo(tier.w * 0.42, tier.y + 2, tier.w * 0.62, tier.y + 4);
      g.quadraticCurveTo(tier.w * 0.38, tier.y + 11, 0, tier.y + 8);
      g.quadraticCurveTo(-tier.w * 0.38, tier.y + 11, -tier.w * 0.62, tier.y + 4);
      g.closePath();
      g.fill();
      g.stroke();

      g.fillStyle = '#ffd166';
      g.beginPath();
      g.arc(-tier.w * 0.56, tier.y + 10, 2.4, 0, Math.PI * 2);
      g.arc(tier.w * 0.56, tier.y + 10, 2.4, 0, Math.PI * 2);
      g.fill();
    }

    g.strokeStyle = '#ffd166';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -150);
    g.lineTo(0, -184);
    g.stroke();
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.arc(0, -186, 4.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function drawToriiAndBridge(g, cx, baseY) {
    g.save();
    g.translate(cx, baseY);

    g.strokeStyle = '#a82338';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-140, 0);
    g.quadraticCurveTo(90, -48, 320, 0);
    g.stroke();

    g.strokeStyle = '#ffd166';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-136, -12);
    g.quadraticCurveTo(90, -60, 316, -12);
    g.stroke();

    for (let i = -3; i <= 5; i++) {
      const px = i * 44;
      const t = (px + 140) / 460;
      const py = -48 * 4 * t * (1 - t);
      g.strokeStyle = '#7e1a2d';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(px, py + 2);
      g.lineTo(px, py - 14);
      g.stroke();
      g.fillStyle = '#ffd166';
      g.beginPath();
      g.arc(px, py - 15, 3.2, 0, Math.PI * 2);
      g.fill();
    }

    g.fillStyle = '#b91d34';
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.fillRect(-52, -92, 13, 94);
    g.strokeRect(-52, -92, 13, 94);
    g.fillRect(39, -92, 13, 94);
    g.strokeRect(39, -92, 13, 94);
    g.fillRect(-66, -74, 132, 10);
    g.strokeRect(-66, -74, 132, 10);
    g.beginPath();
    g.moveTo(-82, -98);
    g.quadraticCurveTo(0, -84, 82, -98);
    g.lineTo(74, -84);
    g.quadraticCurveTo(0, -75, -74, -84);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ffd166';
    g.fillRect(-9, -86, 18, 22);
    g.strokeRect(-9, -86, 18, 22);
    g.restore();
  }

  function drawUkiyoCloud(ctx, x, y, scale, tint, rimColor = 'rgba(255, 214, 148, 0.25)') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = tint;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-88, 12);
    ctx.quadraticCurveTo(-96, -8, -68, -10);
    ctx.quadraticCurveTo(-52, -32, -16, -24);
    ctx.quadraticCurveTo(18, -36, 46, -14);
    ctx.quadraticCurveTo(86, -16, 92, 6);
    ctx.quadraticCurveTo(70, 20, 22, 16);
    ctx.quadraticCurveTo(-30, 22, -88, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawDynamicRiverReflections(ctx, time, vfx, boss) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 613, W, H - 613);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Live firework flash reflections
    for (const f of vfx.flashes) {
      const alpha = Math.min(0.48, (f.life / f.maxLife) * 0.48);
      const ry = 634 + (612 - Math.min(612, f.y)) * 0.14;
      const grad = ctx.createRadialGradient(f.x, ry, 4, f.x, ry, f.radius * 1.15);
      grad.addColorStop(0, hexWithAlpha(f.color, alpha * 0.9));
      grad.addColorStop(0.45, hexWithAlpha(f.rim, alpha * 0.6));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(f.x - f.radius * 1.2, 613, f.radius * 2.4, H - 613);
    }

    // 2. Live Hanabi Burst & firework shockwave ring reflections mirrored onto river ripples
    for (const r of vfx.rings) {
      const alpha = Math.max(0, r.life / r.maxLife) * (r.isBurst ? 0.44 : 0.28);
      if (alpha < 0.03) continue;
      const ry = 626 + Math.max(0, (612 - r.y) * 0.16);
      const rx = Math.max(14, r.radius * 0.96);
      const ryRadius = Math.max(8, r.radius * 0.16);
      ctx.strokeStyle = hexWithAlpha(r.color, alpha);
      ctx.lineWidth = r.isBurst ? 6 : 3.5;
      ctx.beginPath();
      ctx.ellipse(r.x, ry, rx, ryRadius, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Broken horizontal shimmer bands inside the ring reflection
      ctx.strokeStyle = hexWithAlpha(r.innerColor, alpha * 0.85);
      ctx.lineWidth = 2;
      for (let k = -2; k <= 2; k++) {
        const sy = ry + k * 9;
        const wSpan = rx * (0.78 - Math.abs(k) * 0.14);
        const jitter = Math.sin(time * 4 + k * 2.1) * 8;
        ctx.beginPath();
        ctx.moveTo(r.x - wSpan * 0.5 + jitter, sy);
        ctx.lineTo(r.x + wSpan * 0.5 + jitter, sy);
        ctx.stroke();
      }
    }

    // 3. Boss Raijin cyan-and-gold electric storm reflection in the river
    if (boss && boss.alive) {
      const bx = boss.x;
      const stormRefl = ctx.createRadialGradient(bx, 646, 12, bx, 658, 220);
      stormRefl.addColorStop(0, 'rgba(114, 243, 255, 0.52)');
      stormRefl.addColorStop(0.45, 'rgba(255, 209, 102, 0.26)');
      stormRefl.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = stormRefl;
      ctx.fillRect(bx - 220, 613, 440, H - 613);

      // Electric cyan shimmer ribbons on the water surface
      for (let i = 0; i < 6; i++) {
        const wy = 620 + i * 15;
        const span = 165 - i * 18;
        const shift = Math.sin(time * 9 + i * 1.9) * 14;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(114, 243, 255, 0.56)' : 'rgba(255, 220, 128, 0.42)';
        ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - span + shift, wy);
        ctx.lineTo(bx + span + shift, wy);
        ctx.stroke();
      }
    }

    // 4. Warm pagoda window shimmer ripples
    for (const px of [118, 1148]) {
      for (let i = 0; i < 5; i++) {
        const wy = 620 + i * 13;
        const span = 34 - i * 4;
        const sway = Math.sin(time * 3.2 + i + px) * 5;
        ctx.strokeStyle = 'rgba(255, 214, 120, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - span + sway, wy);
        ctx.lineTo(px + span + sway, wy);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 5. Drifting Festival Paper-Lantern Boats (toro nagashi) on the distant lake
    for (const b of lanternBoats) {
      const bx = ((b.x + time * b.speed) % (W + 80)) - 40;
      const by = b.y + Math.sin(time * 2.1 + b.x * 0.04) * 1.5;
      const sc = b.scale;

      // Soft warm reflection below the floating boat
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(bx, by + 6, 1, bx, by + 12, 20 * sc);
      glow.addColorStop(0, hexWithAlpha(b.hue, 0.56));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(bx, by + 11, 16 * sc, 7 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Wooden float base & miniature glowing paper lantern
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#2c172e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.lineTo(11, 2);
      ctx.lineTo(8, 5.5);
      ctx.lineTo(-8, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = b.hue;
      ctx.fillRect(-4.5, -7, 9, 9);
      ctx.strokeStyle = '#6b2232';
      ctx.lineWidth = 1;
      ctx.strokeRect(-4.5, -7, 9, 9);
      ctx.fillStyle = '#fffdf2';
      ctx.fillRect(-2, -5, 4, 5);
      ctx.restore();
    }
  }

  function drawParallaxSkyAndWater(ctx, time, vfx, waveNumber, boss) {
    if (!backdropCanvas) {
      backdropCanvas = buildBackdrop();
    }
    ctx.drawImage(backdropCanvas, 0, 0);

    if (waveNumber >= 7) {
      const feverSky = ctx.createRadialGradient(640, 320, 80, 640, 360, 740);
      feverSky.addColorStop(0, 'rgba(239, 35, 60, 0.14)');
      feverSky.addColorStop(1, 'rgba(130, 12, 42, 0.24)');
      ctx.fillStyle = feverSky;
      ctx.fillRect(0, 0, W, 612);
    }

    for (const s of stars) {
      const alpha = 0.35 + 0.55 * Math.sin(time * 2.2 + s.phase);
      ctx.fillStyle = `rgba(255, 245, 214, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const c of clouds) {
      const cx = (((c.x - time * c.speed) % (W + 260)) + (W + 260)) % (W + 260) - 130;
      drawUkiyoCloud(ctx, cx, c.y, c.scale, c.tint);
    }

    for (const l of skyLanterns) {
      const ly = 585 - ((((time * l.speedY + l.y) % 510) + 510) % 510);
      const lx = l.x + Math.sin(time * 1.1 + l.swayPhase) * l.swayAmp;
      const lw = 7 * l.depth;
      const lh = 10 * l.depth;

      const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, lw * 2.8);
      glow.addColorStop(0, 'rgba(255, 214, 120, 0.46)');
      glow.addColorStop(1, 'rgba(255, 130, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, lw * 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = l.hue;
      ctx.beginPath();
      ctx.roundRect(lx - lw * 0.5, ly - lh * 0.5, lw, lh, 3);
      ctx.fill();
    }

    drawDynamicRiverReflections(ctx, time, vfx, boss);

    // Animated ink-and-gold water ripples
    ctx.strokeStyle = 'rgba(255, 224, 160, 0.26)';
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 8; row++) {
      const y = 622 + row * 12;
      const shift = Math.sin(time * 1.8 + row * 1.3) * 16;
      for (let col = 0; col < 10; col++) {
        const x = ((col * 142 + row * 48 + shift) % (W + 80)) - 40;
        const len = 26 + ((col + row) % 3) * 18;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y);
        ctx.stroke();
      }
    }
  }

  function drawRibbonTrail(ctx, points, outerColor, coreColor, maxWidth) {
    if (!points || points.length < 2) return;
    ctx.lineCap = 'round';
    for (let i = 0; i < points.length - 1; i++) {
      const ratio = 1 - i / points.length;
      ctx.strokeStyle = outerColor;
      ctx.lineWidth = Math.max(1.2, maxWidth * ratio * 1.35);
      ctx.globalAlpha = ratio * 0.34;
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.stroke();

      ctx.strokeStyle = outerColor;
      ctx.lineWidth = Math.max(1, maxWidth * ratio * 0.86);
      ctx.globalAlpha = ratio * 0.78;
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.stroke();

      ctx.strokeStyle = coreColor;
      ctx.lineWidth = Math.max(0.6, maxWidth * ratio * 0.38);
      ctx.globalAlpha = ratio * 0.95;
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawPlayerStriker(ctx, player, time, boss, scoreState) {
    if (!player || !player.alive) return;

    // Silkier multi-layered glowing wingtip thruster ribbons
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawRibbonTrail(ctx, player.leftRibbon, '#ef233c', '#ffe9a8', 9.5);
    drawRibbonTrail(ctx, player.rightRibbon, '#ff853b', '#ffffff', 9.5);
    ctx.restore();

    // Blazing Crimson-Gold Counter-Beam when high chain / boss showdown
    if (player.beamPower > 0.08) {
      const cos = Math.cos(player.aimAngle);
      const sin = Math.sin(player.aimAngle);
      const startX = player.x + cos * 30;
      const startY = player.y + sin * 30;
      let beamLen = 960;
      if (boss && boss.alive) {
        const toBoss = Math.hypot(boss.x - startX, boss.y - startY);
        const angleDiff = Math.abs(Math.atan2(boss.y - startY, boss.x - startX) - player.aimAngle);
        if (angleDiff < 0.35) beamLen = Math.max(120, toBoss - 24);
      }
      const endX = startX + cos * beamLen;
      const endY = startY + sin * beamLen;
      const pulse = 1 + Math.sin(time * 36) * 0.16;
      const w = (17 + (scoreState.feverActive ? 6 : 0)) * player.beamPower * pulse;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      grad.addColorStop(0, '#fffef4');
      grad.addColorStop(0.25, '#ffd166');
      grad.addColorStop(0.75, '#ff4d4d');
      grad.addColorStop(1, 'rgba(239, 35, 60, 0.25)');
      ctx.strokeStyle = grad;
      ctx.lineCap = 'round';
      ctx.lineWidth = w * 2.0;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.lineWidth = w;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = w * 0.38;
      ctx.globalAlpha = 0.98;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      const flare = ctx.createRadialGradient(endX, endY, 2, endX, endY, 48);
      flare.addColorStop(0, '#ffffff');
      flare.addColorStop(0.35, 'rgba(255, 209, 102, 0.94)');
      flare.addColorStop(1, 'rgba(239, 35, 60, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(endX, endY, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Upgraded Origami Crane Sky-Striker with sharper layered wings & glowing engine core
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.aimAngle);
    const wingBeat = Math.sin(player.wingPhase) * 2.6;
    const bankScaleY = 1 - Math.abs(player.bank) * 0.2;
    ctx.scale(1.06, 1.06 * bankScaleY);

    // Radiant thruster plume behind tail
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const jet = ctx.createRadialGradient(-20, 0, 2, -26, 0, 28);
    jet.addColorStop(0, '#ffffff');
    jet.addColorStop(0.35, 'rgba(255, 209, 102, 0.9)');
    jet.addColorStop(0.75, 'rgba(239, 35, 60, 0.45)');
    jet.addColorStop(1, 'rgba(239, 35, 60, 0)');
    ctx.fillStyle = jet;
    ctx.beginPath();
    ctx.ellipse(-25, 0, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;

    // Swept multi-layered origami wings (upper & lower symmetrical facets)
    for (const s of [-1, 1]) {
      const wb = s * wingBeat;
      // Outer primary crimson lacquer wing
      ctx.fillStyle = s < 0 ? '#ef233c' : '#c91b34';
      ctx.beginPath();
      ctx.moveTo(14, s * 2);
      ctx.lineTo(-14, s * 36 + wb);
      ctx.lineTo(-27, s * 22 + wb * 0.7);
      ctx.lineTo(-11, s * 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Secondary inner ivory fold facet
      ctx.fillStyle = '#fff3de';
      ctx.beginPath();
      ctx.moveTo(12, s * 2);
      ctx.lineTo(-8, s * 25 + wb * 0.75);
      ctx.lineTo(-16, s * 14 + wb * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Burnished gold leading-edge wing spar
      ctx.fillStyle = s < 0 ? '#ffd873' : '#f2b640';
      ctx.beginPath();
      ctx.moveTo(14, s * 2);
      ctx.lineTo(-14, s * 36 + wb);
      ctx.lineTo(-10, s * 24 + wb * 0.7);
      ctx.lineTo(5, s * 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Feathered gilded origami tail fan
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-33, -11);
    ctx.lineTo(-25, 0);
    ctx.lineTo(-33, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted ivory & vermilion fuselage + sharp golden beak
    ctx.fillStyle = '#fff8eb';
    ctx.beginPath();
    ctx.moveTo(35, 0);
    ctx.lineTo(4, -10.5);
    ctx.lineTo(-19, 0);
    ctx.lineTo(4, 10.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ef233c';
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(3, -5.5);
    ctx.lineTo(-15, 0);
    ctx.lineTo(3, 5.5);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan-gold engine spirit core
    const coreGlow = ctx.createRadialGradient(4, 0, 1, 4, 0, 13);
    coreGlow.addColorStop(0, '#ffffff');
    coreGlow.addColorStop(0.45, '#72f3ff');
    coreGlow.addColorStop(1, 'rgba(114, 243, 255, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(4, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(4, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    if (player.invulnTimer > 0) {
      ctx.strokeStyle = 'rgba(114, 243, 255, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 36, time * 5, time * 5 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawDragonSerpent(ctx, e, time, flash) {
    // 1. Ornate Folded Fan Tail on last segment
    const tail = e.segments[e.segments.length - 1];
    if (tail) {
      ctx.save();
      ctx.translate(tail.x, tail.y);
      const wag = Math.sin(time * 9 + e.phase) * 0.16;
      ctx.rotate(wag);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      const fanGrad = ctx.createLinearGradient(0, 0, 44, 0);
      fanGrad.addColorStop(0, '#ffd166');
      fanGrad.addColorStop(0.55, '#ef233c');
      fanGrad.addColorStop(1, '#ff9f43');
      ctx.fillStyle = fanGrad;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(42, -22);
      ctx.quadraticCurveTo(50, 0, 42, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold fan pleats
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.4;
      for (const fy of [-12, -4, 4, 12]) {
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(40, fy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Layered Emerald-and-Gold Fish-Scaled Body Segments
    for (let i = e.segments.length - 1; i >= 0; i--) {
      const seg = e.segments[i];
      const prev = i === 0 ? e : e.segments[i - 1];
      const ang = Math.atan2(prev.y - seg.y, prev.x - seg.x);
      const segR = 25 - i * 2.1;

      ctx.save();
      ctx.translate(seg.x, seg.y);
      ctx.rotate(ang);

      // Fiery crimson-gold serrated dorsal crest fin
      ctx.fillStyle = i % 2 === 0 ? '#ffd166' : '#ef233c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-segR * 0.55, -segR * 0.72);
      ctx.lineTo(0, -segR - 14);
      ctx.lineTo(segR * 0.35, -segR * 0.82);
      ctx.lineTo(segR * 0.75, -segR - 8);
      ctx.lineTo(segR * 0.72, -segR * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rich jade-to-deep-emerald lacquer body
      const bodyGrad = ctx.createRadialGradient(-3, -segR * 0.35, 3, 0, 0, segR);
      bodyGrad.addColorStop(0, flash ? '#ffffff' : '#52f0b5');
      bodyGrad.addColorStop(0.5, flash ? '#ebfff4' : '#13a871');
      bodyGrad.addColorStop(1, '#084c3e');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, segR * 1.08, segR * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Golden ventral belly rim
      ctx.fillStyle = '#ffe194';
      ctx.beginPath();
      ctx.ellipse(0, segR * 0.58, segR * 0.72, segR * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Layered curved gold-rimmed fish scales
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.6;
      for (const sx of [-segR * 0.34, segR * 0.18]) {
        for (const sy of [-segR * 0.26, segR * 0.14]) {
          ctx.beginPath();
          ctx.arc(sx, sy, segR * 0.3, -1.15, 1.15);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Ornate Fierce Horned Paper-Dragon Head + Flowing Golden Whiskers & Mane
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    // Crimson-and-gold swept mane frill behind jaw
    ctx.fillStyle = '#d9233c';
    ctx.beginPath();
    ctx.moveTo(8, -22);
    ctx.lineTo(36, -30);
    ctx.lineTo(26, -12);
    ctx.lineTo(40, 0);
    ctx.lineTo(26, 14);
    ctx.lineTo(34, 28);
    ctx.lineTo(8, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Branched gilded stag-antler horns
    ctx.fillStyle = '#ffd166';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(2, s * 16);
      ctx.lineTo(18, s * 36);
      ctx.lineTo(30, s * 44);
      ctx.lineTo(22, s * 30);
      ctx.lineTo(32, s * 28);
      ctx.lineTo(14, s * 20);
      ctx.lineTo(12, s * 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sculpted angular jade dragon snout & armored brow
    const headGrad = ctx.createLinearGradient(-40, -24, 24, 24);
    headGrad.addColorStop(0, flash ? '#ffffff' : '#58f2b8');
    headGrad.addColorStop(0.55, flash ? '#ebfff4' : '#16b379');
    headGrad.addColorStop(1, '#095544');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(-42, -5);
    ctx.lineTo(-28, -19);
    ctx.lineTo(-10, -24);
    ctx.lineTo(20, -21);
    ctx.lineTo(25, 0);
    ctx.lineTo(18, 21);
    ctx.lineTo(-12, 23);
    ctx.lineTo(-36, 12);
    ctx.lineTo(-22, 4);
    ctx.lineTo(-34, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roaring crimson jaw & curved ivory fangs
    ctx.fillStyle = '#b91d34';
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.lineTo(-12, 3);
    ctx.lineTo(-14, 14);
    ctx.lineTo(-32, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff9eb';
    for (const fx of [-30, -22]) {
      ctx.beginPath();
      ctx.moveTo(fx, 3);
      ctx.lineTo(fx + 3, 10);
      ctx.lineTo(fx + 6, 3);
      ctx.closePath();
      ctx.fill();
    }

    // Fierce glowing amber slit eye + gold ridge
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath();
    ctx.moveTo(-16, -9);
    ctx.lineTo(-2, -16);
    ctx.lineTo(4, -7);
    ctx.lineTo(-8, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(-7, -9, 2.2, 4.5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Twin flowing golden whiskers streaming in the night breeze
    const whiskWave = Math.sin(time * 8 + e.phase) * 9;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -8);
    ctx.bezierCurveTo(-18, -34 + whiskWave, 14, -36 - whiskWave, 44, -22 + whiskWave * 0.5);
    ctx.moveTo(-28, 12);
    ctx.bezierCurveTo(-12, 34 - whiskWave, 18, 36 + whiskWave, 46, 22 - whiskWave * 0.5);
    ctx.stroke();

    ctx.restore();
  }

  function drawKabukiOniMask(ctx, e, time, flash) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.lineJoin = 'round';

    // Twin fluttering crimson & gold paper tassels (ofuda streamers) behind mask
    const fl = Math.sin(time * 10 + e.phase) * 8;
    for (const side of [-1, 1]) {
      ctx.fillStyle = side < 0 ? '#ef233c' : '#ffd166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(16, side * 12);
      ctx.quadraticCurveTo(36, side * 18 + fl, 56, side * 10 - fl * 0.6);
      ctx.lineTo(51, side * 19 - fl * 0.6);
      ctx.quadraticCurveTo(34, side * 26 + fl, 14, side * 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Painted ivory-and-gold ribbed curved horns
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    for (const s of [-1, 1]) {
      const hornGrad = ctx.createLinearGradient(-12, s * 18, 8, s * 42);
      hornGrad.addColorStop(0, '#ffd166');
      hornGrad.addColorStop(0.45, '#fff4d6');
      hornGrad.addColorStop(1, '#d89b44');
      ctx.fillStyle = hornGrad;
      ctx.beginPath();
      ctx.moveTo(-10, s * 18);
      ctx.quadraticCurveTo(-28, s * 38, 6, s * 42);
      ctx.quadraticCurveTo(-8, s * 30, 8, s * 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sculpted angular Kabuki demon mask silhouette
    const maskGrad = ctx.createRadialGradient(-10, -8, 4, 0, 0, 34);
    maskGrad.addColorStop(0, flash ? '#ffffff' : '#ff9452');
    maskGrad.addColorStop(0.45, flash ? '#ffe8b8' : '#c9382b');
    maskGrad.addColorStop(1, '#4c1122');
    ctx.fillStyle = maskGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28, -11);
    ctx.lineTo(-14, -27);
    ctx.lineTo(12, -25);
    ctx.lineTo(27, -11);
    ctx.lineTo(23, 0);
    ctx.lineTo(27, 11);
    ctx.lineTo(12, 25);
    ctx.lineTo(-14, 27);
    ctx.lineTo(-28, 11);
    ctx.lineTo(-24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold Kabuki kumadori war-paint cheek streaks
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(8, -19);
    ctx.quadraticCurveTo(18, -10, 14, -3);
    ctx.moveTo(8, 19);
    ctx.quadraticCurveTo(18, 10, 14, 3);
    ctx.stroke();

    // Heavy furrowed brow & fierce glowing amber slit eyes
    ctx.fillStyle = '#ffe159';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-16, s * 8);
      ctx.lineTo(2, s * 15);
      ctx.lineTo(-1, s * 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-6, s * 9, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe159';
    }

    // Snarling Kabuki jaw with curved ivory fangs
    ctx.fillStyle = '#1b0915';
    ctx.beginPath();
    ctx.ellipse(-15, 0, 6.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff9ec';
    for (const fy of [-7, 7]) {
      ctx.beginPath();
      ctx.moveTo(-19, fy);
      ctx.lineTo(-11, fy * 0.42);
      ctx.lineTo(-14, fy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLanternBomber(ctx, e, time, flash) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.lineJoin = 'round';

    if (e.chargeGlow > 0.2) {
      ctx.strokeStyle = `rgba(255, 209, 102, ${(e.chargeGlow * 0.85).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38 + (1 - e.chargeGlow) * 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Drifting glowing ember sparks rising from top fuse
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 5; k++) {
      const phase = ((time * 2.2 + k * 0.37) % 1);
      const ex = Math.sin(time * 7 + k * 2.1) * (5 + phase * 10);
      const ey = -40 - phase * 26;
      ctx.fillStyle = hexWithAlpha(k % 2 === 0 ? '#ffd166' : '#ff6b4a', 1 - phase);
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2 * (1 - phase * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Warm inner-lit chochin war-lantern body
    const grad = ctx.createRadialGradient(-4, -6, 5, 0, 0, 34);
    grad.addColorStop(0, flash ? '#ffffff' : '#ffe38c');
    grad.addColorStop(0.48, flash ? '#fff4d6' : '#f03e32');
    grad.addColorStop(1, '#781024');
    ctx.fillStyle = grad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 29, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Intricate dark-wood bamboo ribs wrapping in 3D perspective
    ctx.strokeStyle = 'rgba(20, 13, 27, 0.72)';
    ctx.lineWidth = 1.9;
    for (const ry of [-18, -6, 6, 18]) {
      const rx = Math.sqrt(Math.max(0, 1 - (ry / 34) ** 2)) * 28.5;
      ctx.beginPath();
      ctx.moveTo(-rx, ry);
      ctx.quadraticCurveTo(0, ry + 5.5, rx, ry);
      ctx.stroke();
    }

    // Glowing warm calligraphy parchment panel down the center
    ctx.fillStyle = '#fff3cf';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-10, -21, 20, 42, 4);
    ctx.fill();
    ctx.stroke();

    // Hand-inked brush calligraphy crest (stylized 'hi' fire stroke)
    ctx.strokeStyle = '#2b0d1b';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.quadraticCurveTo(1, 0, -5, 11);
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(2, 5, 6, 11);
    ctx.moveTo(-6, -7);
    ctx.lineTo(-4, -3);
    ctx.moveTo(6, -8);
    ctx.lineTo(3, -3);
    ctx.stroke();

    // Scalloped burnished-brass caps + swinging silk bottom tassel
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-16, -39, 32, 9, 3);
    ctx.roundRect(-14, 30, 28, 8, 3);
    ctx.fill();
    ctx.stroke();

    const sway = Math.sin(time * 6 + e.x * 0.02) * 5;
    ctx.strokeStyle = '#ef233c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.quadraticCurveTo(sway, 48, sway * 1.4, 56);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 40, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawEnemy(ctx, e, time) {
    const flash = e.hitFlash > 0.15;
    if (e.kind === 'dragon') {
      drawDragonSerpent(ctx, e, time, flash);
      return;
    }
    if (e.kind === 'lantern') {
      drawLanternBomber(ctx, e, time, flash);
      return;
    }
    if (e.kind === 'kitsune') {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.lineJoin = 'round';
      // Multi-layered glowing cyan spirit flame tails
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const side of [-1, 1]) {
        const wag = Math.sin(time * 12 + side) * 9;
        ctx.strokeStyle = '#5ef2e6';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(14, side * 7);
        ctx.quadraticCurveTo(34, side * 20 + wag, 54, side * 10 - wag);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.2;
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = flash ? '#ffffff' : '#fff5e8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.lineTo(-4, -19);
      ctx.lineTo(24, -28);
      ctx.lineTo(16, -6);
      ctx.lineTo(24, 28);
      ctx.lineTo(-4, 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson ear tips & cheek markings + golden forehead crest
      ctx.fillStyle = '#ef233c';
      ctx.beginPath();
      ctx.moveTo(11, -17);
      ctx.lineTo(22, -26);
      ctx.lineTo(17, -11);
      ctx.closePath();
      ctx.moveTo(11, 17);
      ctx.lineTo(22, 26);
      ctx.lineTo(17, 11);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(-5, -5);
      ctx.lineTo(2, 0);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#5ef2e6';
      ctx.beginPath();
      ctx.ellipse(-6, -8, 6.5, 3, -0.35, 0, Math.PI * 2);
      ctx.ellipse(-6, 8, 6.5, 3, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    drawKabukiOniMask(ctx, e, time, flash);
  }

  function drawJaggedLightningArc(ctx, x1, y1, x2, y2, seedPhase, widthScale = 1) {
    const segs = 6;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;

    const pts = [{ x: x1, y: y1 }];
    for (let s = 1; s < segs; s++) {
      const t = s / segs;
      const jitter = Math.sin(seedPhase + s * 2.9) * (14 * widthScale) + Math.cos(seedPhase * 1.7 + s * 4.3) * 6;
      pts.push({
        x: x1 + dx * t + nx * jitter,
        y: y1 + dy * t + ny * jitter,
      });
    }
    pts.push({ x: x2, y: y2 });

    // Outer cyan electric bloom
    ctx.strokeStyle = 'rgba(94, 242, 230, 0.55)';
    ctx.lineWidth = 10 * widthScale;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // Bright cyan inner bolt
    ctx.strokeStyle = '#72f3ff';
    ctx.lineWidth = 4.2 * widthScale;
    ctx.stroke();

    // Pure white-hot core + small jagged fork off midpoint
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8 * widthScale;
    ctx.stroke();

    const mid = pts[3];
    const forkDir = Math.sin(seedPhase) >= 0 ? 1 : -1;
    ctx.strokeStyle = '#72f3ff';
    ctx.lineWidth = 2.0 * widthScale;
    ctx.beginPath();
    ctx.moveTo(mid.x, mid.y);
    ctx.lineTo(mid.x + nx * 18 * forkDir + dx * 0.08, mid.y + ny * 18 * forkDir + dy * 0.08);
    ctx.lineTo(mid.x + nx * 28 * forkDir - dx * 0.04, mid.y + ny * 28 * forkDir - dy * 0.04);
    ctx.stroke();
  }

  function drawRaijinBoss(ctx, boss, time) {
    if (!boss || !boss.alive) return;
    const drums = getBossDrumPositions(boss);
    const flash = boss.hitFlash > 0.12;

    ctx.save();

    // 1. Swirling Dark-Indigo Ukiyo-e Storm Clouds billowing behind Raijin
    const aura = ctx.createRadialGradient(boss.x, boss.y, 28, boss.x, boss.y, 240);
    aura.addColorStop(0, 'rgba(114, 243, 255, 0.36)');
    aura.addColorStop(0.45, 'rgba(34, 22, 68, 0.52)');
    aura.addColorStop(1, 'rgba(20, 13, 27, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, 240, 0, Math.PI * 2);
    ctx.fill();

    drawUkiyoCloud(ctx, boss.x - 76, boss.y + 52, 1.05, 'rgba(22, 18, 48, 0.88)', 'rgba(114, 243, 255, 0.45)');
    drawUkiyoCloud(ctx, boss.x + 84, boss.y - 38, 0.98, 'rgba(26, 20, 56, 0.86)', 'rgba(114, 243, 255, 0.42)');
    drawUkiyoCloud(ctx, boss.x + 22, boss.y + 88, 1.15, 'rgba(18, 14, 40, 0.88)', 'rgba(255, 209, 102, 0.36)');

    // 2. Telegraphed lightning sightlines before volley
    if (boss.telegraphTimer > 0 && boss.telegraphAngles.length > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 118, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([12, 8]);
      for (const ang of boss.telegraphAngles) {
        ctx.beginPath();
        ctx.moveTo(boss.x, boss.y);
        ctx.lineTo(boss.x + Math.cos(ang) * 980, boss.y + Math.sin(ang) * 980);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 3. Jagged Crackling Cyan-White Lightning Arcs jumping live between all 8 taiko drums
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < drums.length; i++) {
      const a = drums[i];
      const b = drums[(i + 1) % drums.length];
      drawJaggedLightningArc(ctx, a.x, a.y, b.x, b.y, time * 18 + i * 3.1, 0.95);
      // Radial thunder tendrils snapping from every other drum inward toward Raijin's core/horns
      if (i % 2 === 0) {
        drawJaggedLightningArc(ctx, a.x, a.y, boss.x, boss.y - 6, time * 22 + i * 5.2, 0.62);
      }
    }
    ctx.restore();

    // 4. Ornate Orbiting Mitsudomoe Taiko Drums with brass studs & electric rim aura
    for (const d of drums) {
      ctx.save();
      ctx.translate(d.x, d.y);
      const drumGlow = ctx.createRadialGradient(0, 0, d.radius * 0.5, 0, 0, d.radius * 1.75);
      drumGlow.addColorStop(0, 'rgba(114, 243, 255, 0.45)');
      drumGlow.addColorStop(1, 'rgba(114, 243, 255, 0)');
      ctx.fillStyle = drumGlow;
      ctx.beginPath();
      ctx.arc(0, 0, d.radius * 1.75, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(d.angle + time * 1.5);
      ctx.fillStyle = '#c81d34';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gold brass studs around drum rim
      ctx.fillStyle = '#ffd166';
      for (let st = 0; st < 8; st++) {
        const sa = (Math.PI * 2 * st) / 8;
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * (d.radius - 3.2), Math.sin(sa) * (d.radius - 3.2), 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#fff2d1';
      ctx.beginPath();
      ctx.arc(0, 0, d.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mitsudomoe triple-comma swirl emblem
      ctx.fillStyle = INK;
      for (let k = 0; k < 3; k++) {
        const a = (Math.PI * 2 * k) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6.2, Math.sin(a) * 6.2, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Monumental Hand-Inked Storm-God Mask & Gilded Armor
    ctx.save();
    ctx.translate(boss.x, boss.y);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;

    // Braided indigo-and-gold storm sash & gilded shoulder pauldrons
    ctx.fillStyle = '#251748';
    ctx.beginPath();
    ctx.ellipse(0, 30, 92, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const s of [-1, 1]) {
      const pGrad = ctx.createLinearGradient(s * 48, -28, s * 92, 34);
      pGrad.addColorStop(0, '#ffe38c');
      pGrad.addColorStop(0.55, '#d9962b');
      pGrad.addColorStop(1, '#7a3b14');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(s * 46, -26);
      ctx.lineTo(s * 94, -8);
      ctx.lineTo(s * 86, 32);
      ctx.lineTo(s * 54, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sweeping gilded curved storm-god horns + central thunderbolt crown
    const hornGrad = ctx.createLinearGradient(0, -118, 0, -52);
    hornGrad.addColorStop(0, '#fff7cc');
    hornGrad.addColorStop(0.5, '#ffd166');
    hornGrad.addColorStop(1, '#c87e20');
    ctx.fillStyle = hornGrad;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 22, -64);
      ctx.quadraticCurveTo(s * 68, -124, s * 96, -86);
      ctx.quadraticCurveTo(s * 62, -92, s * 52, -48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, -120);
    ctx.lineTo(14, -84);
    ctx.lineTo(6, -84);
    ctx.lineTo(20, -64);
    ctx.lineTo(-20, -64);
    ctx.lineTo(-6, -84);
    ctx.lineTo(-14, -84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Fierce Raijin Storm-God Visage (replacing hexagon!)
    const faceGrad = ctx.createRadialGradient(-10, -18, 12, 0, 8, 92);
    faceGrad.addColorStop(0, flash ? '#ffffff' : '#ff4757');
    faceGrad.addColorStop(0.52, flash ? '#fff6db' : '#b81730');
    faceGrad.addColorStop(1, '#3b0c22');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.lineTo(54, -56);
    ctx.lineTo(76, -12);
    ctx.lineTo(64, 42);
    ctx.lineTo(36, 78);
    ctx.lineTo(0, 86);
    ctx.lineTo(-36, 78);
    ctx.lineTo(-64, 42);
    ctx.lineTo(-76, -12);
    ctx.lineTo(-54, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gilded Kabuki cheekbone war-paint & furrowed storm brow
    ctx.fillStyle = '#ffd166';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 54, -46);
      ctx.lineTo(s * 10, -28);
      ctx.lineTo(s * 16, -39);
      ctx.lineTo(s * 48, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Fierce glowing cyan-white storm-god eyes
    ctx.fillStyle = '#72f3ff';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 46, -34);
      ctx.lineTo(s * 12, -23);
      ctx.lineTo(s * 24, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Snarling fanged storm-god jaw framing the radiant heart core
    ctx.fillStyle = '#190814';
    ctx.beginPath();
    ctx.roundRect(-42, 40, 84, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff8ea';
    for (const fx of [-30, -14, 14, 30]) {
      ctx.beginPath();
      ctx.moveTo(fx - 6, 40);
      ctx.lineTo(fx, 56);
      ctx.lineTo(fx + 6, 40);
      ctx.closePath();
      ctx.fill();
    }

    // Radiant Pulsing Weak-Point Heart Core
    const corePulse = 1 + Math.sin(time * 9) * 0.1;
    const coreR = boss.coreRadius * corePulse;
    const coreGrad = ctx.createRadialGradient(0, 14, 3, 0, 14, coreR * 1.55);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.35, '#72f3ff');
    coreGrad.addColorStop(0.75, '#ffd166');
    coreGrad.addColorStop(1, 'rgba(239, 35, 60, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 14, coreR * 1.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 14, coreR * 0.86, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 14, coreR * 0.44, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function drawBullets(ctx, playerBullets, enemyBullets) {
    for (const b of playerBullets) {
      if (b.trail && b.trail.length > 1) {
        drawRibbonTrail(ctx, b.trail, b.color, b.core, b.radius * 1.25);
      }
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-4, -5.5);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-4, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = b.core;
      ctx.beginPath();
      ctx.ellipse(2, 0, 6, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const b of enemyBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, b.radius * 2.5);
      glow.addColorStop(0, hexWithAlpha(b.color, 0.78));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = b.color;
      ctx.strokeStyle = b.rim || INK;
      ctx.lineWidth = 2.2;
      if (b.shape === 'diamond') {
        const r = b.radius * 1.25;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (b.shape === 'bolt') {
        ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.beginPath();
        ctx.moveTo(b.radius * 1.6, 0);
        ctx.lineTo(-b.radius, -b.radius * 0.75);
        ctx.lineTo(-b.radius * 0.4, 0);
        ctx.lineTo(-b.radius, b.radius * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = b.core || '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawVfxLayer(ctx, vfx, player, time) {
    // 1. High-contrast teal/gold magnetizing pickups with luminous tethers
    for (const orb of vfx.pickups) {
      const col = orb.kind === 'teal' ? '#5ef2e6' : '#ffd166';
      if (orb.magnetized && player && player.alive) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hexWithAlpha(col, 0.46);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(orb.x, orb.y);
        ctx.quadraticCurveTo(
          (orb.x + player.x) * 0.5,
          (orb.y + player.y) * 0.5 - 24,
          player.x,
          player.y,
        );
        ctx.stroke();
        ctx.restore();
      }
      drawRibbonTrail(ctx, orb.trail, col, '#ffffff', 5.5);

      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.rotate(time * 5 + orb.age * 4);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      glow.addColorStop(0, hexWithAlpha(col, 0.88));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Multi-layered additive Hanabi fireworks, shockwave rings, petal streaks & willow sparks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const f of vfx.flashes) {
      const ratio = f.life / f.maxLife;
      const r = f.radius * (1.24 - ratio * 0.4);
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, r);
      g.addColorStop(0, hexWithAlpha(f.color, ratio * 0.94));
      g.addColorStop(0.45, hexWithAlpha(f.rim, ratio * 0.58));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const r of vfx.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.strokeStyle = hexWithAlpha(r.color, alpha * 0.96);
      ctx.lineWidth = Math.max(1.6, r.lineWidth * (0.42 + alpha * 0.9));
      if (r.dashed) ctx.setLineDash([18, 12]);
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(4, r.radius), 0, Math.PI * 2);
      ctx.stroke();

      if (r.isBurst) {
        const ringGlow = ctx.createRadialGradient(
          r.x,
          r.y,
          Math.max(2, r.radius * 0.72),
          r.x,
          r.y,
          Math.max(6, r.radius * 1.07),
        );
        ringGlow.addColorStop(0, 'rgba(255, 209, 102, 0)');
        ringGlow.addColorStop(0.75, hexWithAlpha(r.color, alpha * 0.3));
        ringGlow.addColorStop(1, 'rgba(239, 35, 60, 0)');
        ctx.fillStyle = ringGlow;
        ctx.beginPath();
        ctx.arc(r.x, r.y, Math.max(6, r.radius * 1.07), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.setLineDash([]);
      ctx.strokeStyle = hexWithAlpha(r.innerColor, alpha * 0.92);
      ctx.lineWidth = Math.max(1, r.lineWidth * 0.34 * alpha);
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(4, r.radius), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Chrysanthemum firework petal rays with glowing tip pearls
    ctx.lineCap = 'round';
    for (const s of vfx.streaks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      const speed = Math.hypot(s.vx, s.vy) || 1;
      const nx = s.vx / speed;
      const ny = s.vy / speed;
      const len = s.length * (0.5 + alpha * 0.8);
      const tx = s.x - nx * len;
      const ty = s.y - ny * len;

      ctx.strokeStyle = hexWithAlpha(s.color, alpha * 0.94);
      ctx.lineWidth = s.width * (0.55 + alpha * 0.65);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.strokeStyle = hexWithAlpha(s.core, alpha);
      ctx.lineWidth = s.width * 0.38;
      ctx.beginPath();
      ctx.moveTo(s.x - nx * len * 0.48, s.y - ny * len * 0.48);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.fillStyle = hexWithAlpha(s.core, alpha * 0.95);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.width * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing willow embers & crisp diamond petal glints
    for (const p of vfx.sparks) {
      const alpha = Math.max(0, p.life / p.maxLife);
      const sz = p.size * (0.5 + alpha * 0.72);
      ctx.fillStyle = hexWithAlpha(p.color, alpha * 0.35);
      ctx.beginPath();
      ctx.arc(p.x, p.y, sz * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hexWithAlpha(p.color, alpha);
      if (p.kind === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - sz * 1.7);
        ctx.lineTo(p.x + sz * 0.8, p.y);
        ctx.lineTo(p.x, p.y + sz * 1.7);
        ctx.lineTo(p.x - sz * 0.8, p.y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const rb of vfx.ribbons) {
      const alpha = Math.max(0, rb.life / rb.maxLife);
      ctx.globalAlpha = alpha;
      drawRibbonTrail(ctx, rb.points, rb.color, '#ffffff', rb.width);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 3. Fluttering origami confetti scraps
    for (const c of vfx.petals) {
      const alpha = Math.max(0, c.life / c.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -c.size);
      ctx.lineTo(c.size * 0.65, 0);
      ctx.lineTo(0, c.size * 0.7);
      ctx.lineTo(-c.size * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 4. Radial Manga / Ukiyo-e Impact Speedlines framing outer edges cleanly
    if (vfx.screen.speedlineAlpha > 0.03) {
      const ox = vfx.screen.speedlineOriginX;
      const oy = vfx.screen.speedlineOriginY;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lineCount = 40;
      for (let i = 0; i < lineCount; i++) {
        const ang = (Math.PI * 2 * i) / lineCount + (i % 3) * 0.025;
        const inner = 370 + (i % 5) * 48;
        const outer = 1040;
        const ix = ox + Math.cos(ang) * inner;
        const iy = oy + Math.sin(ang) * inner;
        const ex = ox + Math.cos(ang) * outer;
        const ey = oy + Math.sin(ang) * outer;
        const grad = ctx.createLinearGradient(ix, iy, ex, ey);
        grad.addColorStop(0, 'rgba(255, 220, 140, 0)');
        grad.addColorStop(
          0.35,
          hexWithAlpha(
            i % 3 === 0 ? '#ffffff' : vfx.screen.speedlineColor,
            vfx.screen.speedlineAlpha * (0.22 + (i % 4) * 0.1),
          ),
        );
        grad.addColorStop(1, 'rgba(255, 220, 140, 0.05)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = i % 4 === 0 ? 2.8 : 1.5;
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Floating Headline Arcade Chain Pops
    for (const pop of vfx.popups) {
      const ratio = Math.max(0, pop.life / pop.maxLife);
      const popIn = Math.min(1, (1 - ratio) * 7 + 0.55);
      const alpha = Math.min(1, ratio * 2.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pop.x, pop.y);
      ctx.scale(pop.scale * popIn, pop.scale * popIn);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 22px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = pop.stroke;
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      if (pop.subtext) {
        ctx.font = '800 13px "Trebuchet MS", "Segoe UI", sans-serif';
        ctx.lineWidth = 3.5;
        ctx.strokeText(pop.subtext, 0, 21);
        ctx.fillStyle = '#fff9e6';
        ctx.fillText(pop.subtext, 0, 21);
      }
      ctx.restore();
    }

    if (vfx.screen.flashAlpha > 0.01) {
      ctx.fillStyle = hexWithAlpha(vfx.screen.flashColor, vfx.screen.flashAlpha);
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawReticle(ctx, input, mode) {
    if (mode !== 'playing' || !input.mouseActive) return;
    ctx.save();
    ctx.translate(input.mouseX, input.mouseY);
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI * i) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7);
      ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#ef233c';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderFrame(ctx, state) {
    ctx.save();
    ctx.translate(state.vfx.screen.shakeX, state.vfx.screen.shakeY);

    drawParallaxSkyAndWater(ctx, state.time, state.vfx, state.wave.waveNumber, state.boss);

    for (const enemy of state.enemies) {
      drawEnemy(ctx, enemy, state.time);
    }

    if (state.boss && state.boss.alive) {
      drawRaijinBoss(ctx, state.boss, state.time);
    }

    drawBullets(ctx, state.playerBullets, state.enemyBullets);
    drawVfxLayer(ctx, state.vfx, state.player, state.time);
    drawPlayerStriker(ctx, state.player, state.time, state.boss, state.score);
    drawReticle(ctx, state.input, state.mode);

    ctx.restore();
  }

  return {
    renderFrame,
  };
}

function hexWithAlpha(hex, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  if (!hex || hex[0] !== '#' || hex.length < 7) {
    return `rgba(255, 209, 102, ${a.toFixed(3)})`;
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}
