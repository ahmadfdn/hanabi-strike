// Hand-inked Ukiyo-e Night Festival Sky renderer & explosive additive Hanabi VFX compositor.
// Pre-bakes static sky/washi/horizon layers to offscreen canvas for silky 60Hz performance.

import { getBossDrumPositions } from './bossPatterns.js';

const W = 1280;
const H = 720;
const INK = '#140d1b';

export function createRenderer(rng) {
  let backdropCanvas = null;

  // Deterministic drifting parallax clouds & festival sky lanterns
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    clouds.push({
      x: (i * 195 + rng() * 90) % (W + 240) - 120,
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
  for (let i = 0; i < 72; i++) {
    stars.push({
      x: rng() * W,
      y: 18 + rng() * 320,
      r: 0.7 + rng() * 1.6,
      phase: rng() * Math.PI * 2,
    });
  }

  function buildBackdrop() {
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const g = off.getContext('2d');

    // 1. Rich Ukiyo-e twilight indigo-to-crimson sky gradient
    const sky = g.createLinearGradient(0, 0, 0, 610);
    sky.addColorStop(0.0, '#0b112c');
    sky.addColorStop(0.32, '#1a1a4a');
    sky.addColorStop(0.62, '#431f4c');
    sky.addColorStop(0.84, '#8b2942');
    sky.addColorStop(1.0, '#d96b38');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, 615);

    // 2. Luminous Full Moon with double halo & gentle woodblock craters
    const mx = 278;
    const my = 178;
    const mr = 86;

    const moonHalo = g.createRadialGradient(mx, my, mr * 0.45, mx, my, mr * 3.1);
    moonHalo.addColorStop(0, 'rgba(255, 240, 200, 0.44)');
    moonHalo.addColorStop(0.38, 'rgba(255, 198, 128, 0.16)');
    moonHalo.addColorStop(1, 'rgba(255, 150, 90, 0)');
    g.fillStyle = moonHalo;
    g.beginPath();
    g.arc(mx, my, mr * 3.1, 0, Math.PI * 2);
    g.fill();

    const moonDisc = g.createRadialGradient(mx - 22, my - 22, 10, mx, my, mr);
    moonDisc.addColorStop(0, '#fffdf5');
    moonDisc.addColorStop(0.68, '#ffecc2');
    moonDisc.addColorStop(1, '#f3c77e');
    g.fillStyle = moonDisc;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.fill();

    // Subtle hand-inked moon mare accents (separate paths for soft painterly edges)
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

    g.strokeStyle = 'rgba(255, 246, 220, 0.72)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.stroke();

    // 3. Distant volcanic peak (Fuji-inspired) & layered twilight ridges
    g.fillStyle = '#241840';
    g.beginPath();
    g.moveTo(0, 610);
    g.lineTo(0, 520);
    g.quadraticCurveTo(210, 485, 420, 515);
    g.quadraticCurveTo(615, 430, 742, 396);
    g.lineTo(790, 396);
    g.quadraticCurveTo(920, 445, 1120, 508);
    g.lineTo(W, 490);
    g.lineTo(W, 610);
    g.closePath();
    g.fill();

    // Moonlit snow cap highlight on peak
    g.fillStyle = 'rgba(255, 228, 188, 0.24)';
    g.beginPath();
    g.moveTo(742, 396);
    g.lineTo(790, 396);
    g.lineTo(836, 434);
    g.lineTo(804, 426);
    g.lineTo(782, 442);
    g.lineTo(758, 426);
    g.lineTo(732, 438);
    g.lineTo(704, 428);
    g.closePath();
    g.fill();

    // Warm horizon mist band
    const mist = g.createLinearGradient(0, 470, 0, 615);
    mist.addColorStop(0, 'rgba(240, 128, 72, 0)');
    mist.addColorStop(0.65, 'rgba(240, 120, 72, 0.22)');
    mist.addColorStop(1, 'rgba(255, 165, 92, 0.36)');
    g.fillStyle = mist;
    g.fillRect(0, 470, W, 145);

    // 4. Silhouetted Pagoda Roofs (left & right flanks) & Crimson Torii Bridge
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
    water.addColorStop(0, '#4d1e3a');
    water.addColorStop(0.32, '#241840');
    water.addColorStop(1, '#0d1026');
    g.fillStyle = water;
    g.fillRect(0, 612, W, H - 612);

    // Moon shimmer reflection column in the lake
    const refl = g.createLinearGradient(mx - 60, 614, mx + 60, H);
    refl.addColorStop(0, 'rgba(255, 224, 152, 0.42)');
    refl.addColorStop(0.6, 'rgba(255, 190, 112, 0.16)');
    refl.addColorStop(1, 'rgba(255, 160, 90, 0)');
    g.fillStyle = refl;
    g.fillRect(mx - 65, 614, 130, H - 614);

    // Torii crimson water reflection
    const toriiRefl = g.createLinearGradient(415, 614, 415, H);
    toriiRefl.addColorStop(0, 'rgba(235, 52, 68, 0.34)');
    toriiRefl.addColorStop(1, 'rgba(235, 52, 68, 0)');
    g.fillStyle = toriiRefl;
    g.fillRect(352, 614, 128, H - 614);

    // Subtle artisanal Washi woodblock fiber grain
    g.save();
    g.fillStyle = 'rgba(255, 240, 210, 0.025)';
    for (let i = 0; i < 420; i++) {
      const fx = ((i * 197) % W);
      const fy = ((i * 113) % H);
      g.fillRect(fx, fy, 18 + (i % 24), 1);
    }
    g.restore();

    return off;
  }

  function drawPagodaSilhouette(g, cx, baseY, scale) {
    g.save();
    g.translate(cx, baseY);
    g.scale(scale, scale);

    // Three curved tiered roofs + spire
    const tiers = [
      { y: -38, w: 118, h: 36 },
      { y: -88, w: 94, h: 34 },
      { y: -134, w: 72, h: 30 },
    ];

    for (const tier of tiers) {
      // Body with glowing shoji paper windows
      g.fillStyle = '#1b1128';
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.fillRect(-tier.w * 0.34, tier.y, tier.w * 0.68, tier.h);
      g.strokeRect(-tier.w * 0.34, tier.y, tier.w * 0.68, tier.h);

      g.fillStyle = '#ffcf70';
      const winCount = 3;
      const spacing = (tier.w * 0.5) / winCount;
      for (let i = 0; i < winCount; i++) {
        const wx = -tier.w * 0.24 + i * spacing + 4;
        g.fillRect(wx, tier.y + 8, spacing * 0.56, tier.h * 0.5);
      }

      // Upturned crimson-inked pagoda eaves
      g.fillStyle = '#4e162c';
      g.strokeStyle = '#d94c4c';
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
    }

    // Golden finial spire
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

    // Arched wooden festival bridge extending rightward from torii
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

    // Bridge posts & tiny warm festival chochin lanterns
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

    // Iconic Crimson Torii Gate
    g.fillStyle = '#b91d34';
    g.strokeStyle = INK;
    g.lineWidth = 2;
    // Pillars
    g.fillRect(-52, -92, 13, 94);
    g.strokeRect(-52, -92, 13, 94);
    g.fillRect(39, -92, 13, 94);
    g.strokeRect(39, -92, 13, 94);
    // Lower crossbeam (nuki)
    g.fillRect(-66, -74, 132, 10);
    g.strokeRect(-66, -74, 132, 10);
    // Curved upper lintel (kasagi)
    g.beginPath();
    g.moveTo(-82, -98);
    g.quadraticCurveTo(0, -84, 82, -98);
    g.lineTo(74, -84);
    g.quadraticCurveTo(0, -75, -74, -84);
    g.closePath();
    g.fill();
    g.stroke();
    // Gold center plaque
    g.fillStyle = '#ffd166';
    g.fillRect(-9, -86, 18, 22);
    g.strokeRect(-9, -86, 18, 22);

    g.restore();
  }

  function drawUkiyoCloud(ctx, x, y, scale, tint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = tint;
    ctx.strokeStyle = 'rgba(255, 214, 148, 0.25)';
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

  function drawParallaxSkyAndWater(ctx, time, vfx, waveNumber) {
    if (!backdropCanvas) {
      backdropCanvas = buildBackdrop();
    }
    ctx.drawImage(backdropCanvas, 0, 0);

    // Subtle Fever crimson atmospheric tint on late waves (e.g. Wave 7 Crimson Fever)
    if (waveNumber >= 7) {
      const feverSky = ctx.createRadialGradient(640, 320, 80, 640, 360, 740);
      feverSky.addColorStop(0, 'rgba(239, 35, 60, 0.14)');
      feverSky.addColorStop(1, 'rgba(130, 12, 42, 0.24)');
      ctx.fillStyle = feverSky;
      ctx.fillRect(0, 0, W, 612);
    }

    // Twinkling festival stars
    for (const s of stars) {
      const alpha = 0.35 + 0.55 * Math.sin(time * 2.2 + s.phase);
      ctx.fillStyle = `rgba(255, 245, 214, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting Ukiyo-e clouds
    for (const c of clouds) {
      const cx = ((c.x - time * c.speed) % (W + 260) + (W + 260)) % (W + 260) - 130;
      drawUkiyoCloud(ctx, cx, c.y, c.scale, c.tint);
    }

    // Floating background paper lanterns drifting gently upward
    for (const l of skyLanterns) {
      const ly = 585 - (((time * l.speedY + l.y) % 510 + 510) % 510);
      const lx = l.x + Math.sin(time * 1.1 + l.swayPhase) * l.swayAmp;
      const lw = 7 * l.depth;
      const lh = 10 * l.depth;

      const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, lw * 2.8);
      glow.addColorStop(0, 'rgba(255, 214, 120, 0.45)');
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

    // Dynamic shimmering lake reflections of active firework blooms
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of vfx.flashes) {
      const alpha = Math.min(0.42, (f.life / f.maxLife) * 0.42);
      const rx = f.x;
      const ry = 635 + (612 - Math.min(612, f.y)) * 0.12;
      const grad = ctx.createRadialGradient(rx, ry, 4, rx, ry, f.radius * 1.1);
      grad.addColorStop(0, hexWithAlpha(f.rim, alpha));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(rx - f.radius * 1.2, 613, f.radius * 2.4, H - 613);
    }
    ctx.restore();

    // Animated ink-and-gold water ripples
    ctx.strokeStyle = 'rgba(255, 224, 160, 0.24)';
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
    for (let i = 0; i < points.length - 1; i++) {
      const ratio = 1 - i / points.length;
      ctx.strokeStyle = outerColor;
      ctx.lineWidth = Math.max(1, maxWidth * ratio);
      ctx.lineCap = 'round';
      ctx.globalAlpha = ratio * 0.72;
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.stroke();

      ctx.strokeStyle = coreColor;
      ctx.lineWidth = Math.max(0.6, maxWidth * ratio * 0.42);
      ctx.globalAlpha = ratio * 0.9;
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawPlayerStriker(ctx, player, time, boss, scoreState) {
    if (!player || !player.alive) return;

    // Wingtip glowing vermilion-gold thruster ribbons
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawRibbonTrail(ctx, player.leftRibbon, '#ef233c', '#ffd166', 7);
    drawRibbonTrail(ctx, player.rightRibbon, '#ff7b3b', '#fff5cc', 7);
    ctx.restore();

    // Blazing Crimson-Gold Counter-Beam when high chain / boss showdown
    if (player.beamPower > 0.08) {
      const cos = Math.cos(player.aimAngle);
      const sin = Math.sin(player.aimAngle);
      const startX = player.x + cos * 28;
      const startY = player.y + sin * 28;
      let beamLen = 960;
      if (boss && boss.alive) {
        const toBoss = Math.hypot(boss.x - startX, boss.y - startY);
        const angleDiff = Math.abs(Math.atan2(boss.y - startY, boss.x - startX) - player.aimAngle);
        if (angleDiff < 0.35) beamLen = Math.max(120, toBoss - 24);
      }
      const endX = startX + cos * beamLen;
      const endY = startY + sin * beamLen;
      const pulse = 1 + Math.sin(time * 36) * 0.16;
      const w = (16 + (scoreState.feverActive ? 6 : 0)) * player.beamPower * pulse;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      grad.addColorStop(0, '#fffdf0');
      grad.addColorStop(0.25, '#ffd166');
      grad.addColorStop(0.75, '#ff4d4d');
      grad.addColorStop(1, 'rgba(239, 35, 60, 0.2)');
      ctx.strokeStyle = grad;
      ctx.lineCap = 'round';
      ctx.lineWidth = w * 1.9;
      ctx.globalAlpha = 0.38;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.lineWidth = w;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = w * 0.36;
      ctx.globalAlpha = 0.96;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Impact flare at beam tip
      const flare = ctx.createRadialGradient(endX, endY, 2, endX, endY, 44);
      flare.addColorStop(0, '#ffffff');
      flare.addColorStop(0.35, 'rgba(255, 209, 102, 0.9)');
      flare.addColorStop(1, 'rgba(239, 35, 60, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(endX, endY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Origami Crane Sky-Striker body
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.aimAngle);
    const wingBeat = Math.sin(player.wingPhase) * 2.5;
    const bankScaleY = 1 - Math.abs(player.bank) * 0.22;
    ctx.scale(1, bankScaleY);

    // Subtle golden spirit aura
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
    aura.addColorStop(0, 'rgba(255, 224, 130, 0.45)');
    aura.addColorStop(1, 'rgba(239, 35, 60, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    // Swept Origami Wings (crimson lacquer + gold fold facets + bold sumi-ink outline)
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;

    // Upper wing
    ctx.fillStyle = '#e6263b';
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(-16, -34 + wingBeat);
    ctx.lineTo(-24, -18 + wingBeat * 0.6);
    ctx.lineTo(-10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper gold fold edge
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(4, -3);
    ctx.lineTo(-14, -27 + wingBeat);
    ctx.lineTo(-17, -14 + wingBeat * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower wing
    ctx.fillStyle = '#c81d34';
    ctx.beginPath();
    ctx.moveTo(10, 2);
    ctx.lineTo(-16, 34 - wingBeat);
    ctx.lineTo(-24, 18 - wingBeat * 0.6);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower gold fold edge
    ctx.fillStyle = '#f4b942';
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.lineTo(-14, 27 - wingBeat);
    ctx.lineTo(-17, 14 - wingBeat * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tail fan
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-30, -9);
    ctx.lineTo(-25, 0);
    ctx.lineTo(-30, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Origami crane fuselage & pointed golden beak
    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.lineTo(2, -10);
    ctx.lineTo(-18, 0);
    ctx.lineTo(2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crimson spine stripe
    ctx.fillStyle = '#ef233c';
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(2, -5.5);
    ctx.lineTo(-14, 0);
    ctx.lineTo(2, 5.5);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan-gold spirit core
    ctx.fillStyle = '#72f3ff';
    ctx.beginPath();
    ctx.arc(3, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(4, -1, 2, 0, Math.PI * 2);
    ctx.fill();

    // Invulnerability ring
    if (player.invulnTimer > 0) {
      ctx.strokeStyle = 'rgba(114, 243, 255, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 34, time * 5, time * 5 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  function drawEntityTag(ctx, x, y, label, borderColor = 'rgba(255, 209, 102, 0.72)') {
    ctx.save();
    ctx.font = '800 10px "Trebuchet MS", "Segoe UI", sans-serif';
    const textW = ctx.measureText(label).width;
    const padX = 7;
    const pillW = textW + padX * 2;
    const pillH = 16;
    ctx.fillStyle = 'rgba(12, 13, 30, 0.8)';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - pillW * 0.5, y - pillH * 0.5, pillW, pillH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff5df';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
  }

  function drawEnemy(ctx, e, time) {
    ctx.save();
    const flash = e.hitFlash > 0.15;

    if (e.kind === 'dragon') {
      // Draw articulated Emerald Paper-Dragon Serpent from tail to head
      for (let i = e.segments.length - 1; i >= 0; i--) {
        const seg = e.segments[i];
        const segR = 22 - i * 2.2;
        ctx.save();
        ctx.translate(seg.x, seg.y);
        // Dorsal golden fin
        ctx.fillStyle = flash ? '#fffdf2' : '#ffd166';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-6, -segR * 0.7);
        ctx.lineTo(4, -segR - 11);
        ctx.lineTo(10, -segR * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Emerald paper-lantern scale body
        ctx.fillStyle = flash ? '#ffffff' : i % 2 === 0 ? '#18b87a' : '#0f8c60';
        ctx.beginPath();
        ctx.arc(0, 0, segR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner gold rib ring
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, segR * 0.62, -1.1, 1.1);
        ctx.stroke();

        // Tail crimson tassel on last segment
        if (i === e.segments.length - 1) {
          ctx.fillStyle = '#ef233c';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(segR * 0.7, 0);
          ctx.lineTo(segR + 22, -10 + Math.sin(time * 9) * 4);
          ctx.lineTo(segR + 18, 0);
          ctx.lineTo(segR + 22, 10 + Math.sin(time * 9) * 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Ornate Emerald Dragon Head
      ctx.translate(e.x, e.y);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      // Golden antler horns
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.lineTo(24, -38);
      ctx.lineTo(14, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, 18);
      ctx.lineTo(22, 34);
      ctx.lineTo(14, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Snout & crest
      ctx.fillStyle = flash ? '#ffffff' : '#1fd68d';
      ctx.beginPath();
      ctx.moveTo(-36, -6);
      ctx.lineTo(-14, -24);
      ctx.lineTo(20, -22);
      ctx.lineTo(26, 0);
      ctx.lineTo(20, 22);
      ctx.lineTo(-14, 24);
      ctx.lineTo(-34, 8);
      ctx.lineTo(-22, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fierce crimson jaw & golden eye
      ctx.fillStyle = '#ef233c';
      ctx.fillRect(-30, 1, 16, 6);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.ellipse(-6, -8, 8, 5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-8, -8, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (e.showTag) {
        drawEntityTag(ctx, e.x + 62, e.y - 50, 'PAPER DRAGON', 'rgba(82, 227, 168, 0.82)');
      }
      return;
    }

    ctx.translate(e.x, e.y);
    ctx.lineJoin = 'round';

    if (e.kind === 'lantern') {
      // Telegraph pulse ring when about to burst
      if (e.chargeGlow > 0.2) {
        ctx.strokeStyle = `rgba(255, 209, 102, ${(e.chargeGlow * 0.8).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 36 + (1 - e.chargeGlow) * 18, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Lantern Bomber body
      const grad = ctx.createRadialGradient(-6, -6, 4, 0, 0, 32);
      grad.addColorStop(0, flash ? '#ffffff' : '#ffcf70');
      grad.addColorStop(0.45, flash ? '#fff4d6' : '#f24236');
      grad.addColorStop(1, '#8c1428');
      ctx.fillStyle = grad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Chochin bamboo ribs
      ctx.strokeStyle = 'rgba(20, 13, 27, 0.55)';
      ctx.lineWidth = 1.8;
      for (const ry of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(-25, ry);
        ctx.quadraticCurveTo(0, ry + 5, 25, ry);
        ctx.stroke();
      }

      // Brass caps top & bottom
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-14, -36, 28, 8);
      ctx.strokeRect(-14, -36, 28, 8);
      ctx.fillRect(-12, 28, 24, 8);
      ctx.strokeRect(-12, 28, 24, 8);

      // Bold golden crest emblem in center
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e.kind === 'kitsune') {
      // Twin cyan spirit tails
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const side of [-1, 1]) {
        const wag = Math.sin(time * 12 + side) * 8;
        ctx.strokeStyle = '#5ef2e6';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(14, side * 7);
        ctx.quadraticCurveTo(32, side * 18 + wag, 48, side * 10 - wag);
        ctx.stroke();
      }
      ctx.restore();

      // Alabaster & crimson Fox-Mask Striker
      ctx.fillStyle = flash ? '#ffffff' : '#fff4e6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(-4, -18);
      ctx.lineTo(22, -26);
      ctx.lineTo(16, -6);
      ctx.lineTo(22, 26);
      ctx.lineTo(-4, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson cheek markings & glowing cyan eyes
      ctx.fillStyle = '#ef233c';
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(6, -12);
      ctx.lineTo(2, 0);
      ctx.lineTo(6, 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#5ef2e6';
      ctx.beginPath();
      ctx.ellipse(-7, -6, 6, 3, -0.35, 0, Math.PI * 2);
      ctx.ellipse(-7, 6, 6, 3, 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bronze Oni-Mask with curved horns & fluttering ofuda streamers
      const flutter = Math.sin(time * 10 + e.phase) * 7;
      ctx.fillStyle = '#fff5d6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, -14);
      ctx.quadraticCurveTo(36, -18 + flutter, 48, -10 + flutter);
      ctx.lineTo(44, -2 + flutter);
      ctx.quadraticCurveTo(32, -8 + flutter, 18, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Curved ivory horns
      ctx.fillStyle = '#ffefc2';
      ctx.lineWidth = 2.6;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-8, s * 18);
        ctx.quadraticCurveTo(-22, s * 36, 4, s * 36);
        ctx.quadraticCurveTo(-6, s * 26, 6, s * 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Burnished bronze-vermilion mask plate
      const maskGrad = ctx.createRadialGradient(-8, -8, 4, 0, 0, 30);
      maskGrad.addColorStop(0, flash ? '#ffffff' : '#f4a259');
      maskGrad.addColorStop(0.55, flash ? '#ffe8b8' : '#b84a27');
      maskGrad.addColorStop(1, '#5e1a24');
      ctx.fillStyle = maskGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, -8);
      ctx.quadraticCurveTo(-18, -26, 8, -24);
      ctx.quadraticCurveTo(28, -14, 24, 0);
      ctx.quadraticCurveTo(28, 14, 8, 24);
      ctx.quadraticCurveTo(-18, 26, -26, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fierce glowing amber eyes & jagged grin
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(-14, -10);
      ctx.lineTo(0, -14);
      ctx.lineTo(-2, -4);
      ctx.closePath();
      ctx.moveTo(-14, 10);
      ctx.lineTo(0, 14);
      ctx.lineTo(-2, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff5e4';
      ctx.beginPath();
      ctx.moveTo(-18, -4);
      ctx.lineTo(-10, -2);
      ctx.lineTo(-15, 0);
      ctx.lineTo(-10, 2);
      ctx.lineTo(-18, 4);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
    if (e.showTag) {
      const meta = e.kind === 'lantern'
        ? { text: 'LANTERN BOMBER', col: 'rgba(255, 132, 86, 0.82)', dy: 48 }
        : e.kind === 'kitsune'
          ? { text: 'KITSUNE', col: 'rgba(114, 243, 255, 0.82)', dy: 38 }
          : { text: 'ONI MASK', col: 'rgba(255, 209, 102, 0.82)', dy: 44 };
      drawEntityTag(ctx, e.x, e.y + meta.dy, meta.text, meta.col);
    }
  }

  function drawRaijinBoss(ctx, boss, time) {
    if (!boss || !boss.alive) return;
    const drums = getBossDrumPositions(boss);
    const flash = boss.hitFlash > 0.12;

    ctx.save();

    // 1. Storm cloud halo & electric aura behind boss
    const aura = ctx.createRadialGradient(boss.x, boss.y, 24, boss.x, boss.y, 210);
    aura.addColorStop(0, 'rgba(114, 243, 255, 0.34)');
    aura.addColorStop(0.5, 'rgba(239, 35, 60, 0.22)');
    aura.addColorStop(1, 'rgba(20, 13, 27, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, 210, 0, Math.PI * 2);
    ctx.fill();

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

    // 3. Crackling cyan-gold lightning ring connecting the 8 Tomoe Thunder-Drums
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < drums.length; i++) {
      const a = drums[i];
      const b = drums[(i + 1) % drums.length];
      const midX = (a.x + b.x) * 0.5 + Math.sin(time * 24 + i * 2.1) * 10;
      const midY = (a.y + b.y) * 0.5 + Math.cos(time * 21 + i * 1.7) * 10;

      ctx.strokeStyle = '#5ef2e6';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(midX, midY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(midX, midY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Orbiting Mitsudomoe Taiko Drums
    for (const d of drums) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle + time * 1.5);

      // Crimson lacquer drum rim
      ctx.fillStyle = '#c81d34';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Parchment drum head
      ctx.fillStyle = '#fff1cf';
      ctx.beginPath();
      ctx.arc(0, 0, d.radius * 0.74, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Triple-comma Mitsudomoe emblem
      ctx.fillStyle = INK;
      for (let k = 0; k < 3; k++) {
        const a = (Math.PI * 2 * k) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 5. Towering Central Raijin Shrine Armor & Oni Visage
    ctx.save();
    ctx.translate(boss.x, boss.y);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;

    // Storm mantle shoulders
    ctx.fillStyle = '#2d1c4d';
    ctx.beginPath();
    ctx.ellipse(0, 26, 86, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lacquer crimson & gold shrine armor chest
    const armorGrad = ctx.createLinearGradient(-70, -78, 70, 78);
    armorGrad.addColorStop(0, flash ? '#ffffff' : '#ef233c');
    armorGrad.addColorStop(0.5, flash ? '#fff6db' : '#a4162c');
    armorGrad.addColorStop(1, '#3b1126');
    ctx.fillStyle = armorGrad;
    ctx.beginPath();
    ctx.moveTo(0, -88);
    ctx.lineTo(66, -42);
    ctx.lineTo(76, 24);
    ctx.lineTo(42, 74);
    ctx.lineTo(-42, 74);
    ctx.lineTo(-76, 24);
    ctx.lineTo(-66, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden lightning crown & twin oni horns
    ctx.fillStyle = '#ffd166';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 24, -68);
      ctx.quadraticCurveTo(s * 62, -118, s * 86, -86);
      ctx.quadraticCurveTo(s * 54, -84, s * 46, -54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, -112);
    ctx.lineTo(18, -72);
    ctx.lineTo(-18, -72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce glowing Raijin eyes, golden brow crest, and fangs above the core
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-48, -44);
    ctx.lineTo(-10, -30);
    ctx.lineTo(-16, -38);
    ctx.lineTo(-44, -52);
    ctx.closePath();
    ctx.moveTo(48, -44);
    ctx.lineTo(10, -30);
    ctx.lineTo(16, -38);
    ctx.lineTo(44, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#72f3ff';
    ctx.beginPath();
    ctx.moveTo(-42, -32);
    ctx.lineTo(-12, -24);
    ctx.lineTo(-22, -12);
    ctx.closePath();
    ctx.moveTo(42, -32);
    ctx.lineTo(12, -24);
    ctx.lineTo(22, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold lacquer shoulder trim plates
    ctx.fillStyle = '#ffd166';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 54, -20);
      ctx.lineTo(s * 84, -2);
      ctx.lineTo(s * 76, 26);
      ctx.lineTo(s * 56, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glowing Weak-Point Heart Core (pulsing cyan-gold mandala)
    const corePulse = 1 + Math.sin(time * 9) * 0.1;
    const coreR = boss.coreRadius * corePulse;
    const coreGrad = ctx.createRadialGradient(0, 14, 3, 0, 14, coreR * 1.45);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.35, '#72f3ff');
    coreGrad.addColorStop(0.75, '#ffd166');
    coreGrad.addColorStop(1, 'rgba(239, 35, 60, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 14, coreR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 14, coreR * 0.85, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 14, coreR * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    drawEntityTag(ctx, boss.x, boss.y + 100, 'RAIJIN CORE', 'rgba(114, 243, 255, 0.88)');
    ctx.restore();
  }

  function drawBullets(ctx, playerBullets, enemyBullets) {
    // Player golden-vermilion spark bolts with ink-brush tails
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

    // High-contrast enemy & boss bullets (crisp dark rim + glowing neon core)
    for (const b of enemyBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, b.radius * 2.4);
      glow.addColorStop(0, hexWithAlpha(b.color, 0.72));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 2.4, 0, Math.PI * 2);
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
        const ang = Math.atan2(b.vy, b.vx);
        ctx.rotate(ang);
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
      ctx.arc(0, 0, b.radius * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawVfxLayer(ctx, vfx, player, time) {
    // 1. High-contrast teal/gold energy pickups with luminous magnetizing tethers
    for (const orb of vfx.pickups) {
      const col = orb.kind === 'teal' ? '#5ef2e6' : '#ffd166';
      if (orb.magnetized && player && player.alive) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hexWithAlpha(col, 0.42);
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
      glow.addColorStop(0, hexWithAlpha(col, 0.85));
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

    // 2. Additive firework blooms, shockwave rings, chrysanthemum streaks & ember sparks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const f of vfx.flashes) {
      const ratio = f.life / f.maxLife;
      const r = f.radius * (1.2 - ratio * 0.4);
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, r);
      g.addColorStop(0, hexWithAlpha(f.color, ratio * 0.92));
      g.addColorStop(0.45, hexWithAlpha(f.rim, ratio * 0.55));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const r of vfx.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.strokeStyle = hexWithAlpha(r.color, alpha * 0.95);
      ctx.lineWidth = Math.max(1.5, r.lineWidth * (0.4 + alpha * 0.9));
      if (r.dashed) ctx.setLineDash([18, 12]);
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(4, r.radius), 0, Math.PI * 2);
      ctx.stroke();

      if (r.isBurst) {
        // Inner fiery halo fill inside Hanabi Burst shockwave
        const ringGlow = ctx.createRadialGradient(
          r.x,
          r.y,
          Math.max(2, r.radius * 0.72),
          r.x,
          r.y,
          Math.max(6, r.radius * 1.06),
        );
        ringGlow.addColorStop(0, 'rgba(255, 209, 102, 0)');
        ringGlow.addColorStop(0.75, hexWithAlpha(r.color, alpha * 0.28));
        ringGlow.addColorStop(1, 'rgba(239, 35, 60, 0)');
        ctx.fillStyle = ringGlow;
        ctx.beginPath();
        ctx.arc(r.x, r.y, Math.max(6, r.radius * 1.06), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.setLineDash([]);
      ctx.strokeStyle = hexWithAlpha(r.innerColor, alpha * 0.9);
      ctx.lineWidth = Math.max(1, r.lineWidth * 0.34 * alpha);
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(4, r.radius), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Chrysanthemum rays
    ctx.lineCap = 'round';
    for (const s of vfx.streaks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      const speed = Math.hypot(s.vx, s.vy) || 1;
      const nx = s.vx / speed;
      const ny = s.vy / speed;
      const len = s.length * (0.45 + alpha * 0.75);
      const tx = s.x - nx * len;
      const ty = s.y - ny * len;

      ctx.strokeStyle = hexWithAlpha(s.color, alpha * 0.92);
      ctx.lineWidth = s.width * (0.5 + alpha * 0.6);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.strokeStyle = hexWithAlpha(s.core, alpha);
      ctx.lineWidth = s.width * 0.36;
      ctx.beginPath();
      ctx.moveTo(s.x - nx * len * 0.45, s.y - ny * len * 0.45);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }

    // Glowing embers & diamond star glints
    for (const p of vfx.sparks) {
      const alpha = Math.max(0, p.life / p.maxLife);
      const sz = p.size * (0.45 + alpha * 0.7);
      ctx.fillStyle = hexWithAlpha(p.color, alpha);
      if (p.kind === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - sz * 1.6);
        ctx.lineTo(p.x + sz * 0.75, p.y);
        ctx.lineTo(p.x, p.y + sz * 1.6);
        ctx.lineTo(p.x - sz * 0.75, p.y);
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

    // 4. Radial Manga / Ukiyo-e Impact Speedlines (framing outer edges cleanly)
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

    // 5. Floating Arcade Score, Damage, Graze & Chain Pops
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
      ctx.font = pop.compact
        ? '900 16px "Trebuchet MS", "Segoe UI", sans-serif'
        : '900 22px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.lineWidth = pop.compact ? 4 : 5;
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

    // Warm golden screen flash on massive Hanabi bursts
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

    drawParallaxSkyAndWater(ctx, state.time, state.vfx, state.wave.waveNumber);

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
