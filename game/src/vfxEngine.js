// Explosive Hanabi fireworks, ink-brush ribbons, speedlines, magnetizing pickups, and arcade popups.

const FIREWORK_PALETTES = {
  crimsonGold: ['#fff7d6', '#ffd166', '#ff6b4a', '#ef233c'],
  cyanGold: ['#e8ffff', '#72f3ff', '#ffd166', '#2ec4b6'],
  emeraldGold: ['#ebfff4', '#52e3a8', '#ffd166', '#10b981'],
  feverBlaze: ['#fff9e6', '#ffdd57', '#ff3b6b', '#ff8c42'],
};

export function createVfxEngine(rng) {
  const rings = [];
  const sparks = [];
  const streaks = [];
  const petals = [];
  const popups = [];
  const pickups = [];
  const ribbons = [];
  const flashes = [];

  const screen = {
    shakeMag: 0,
    shakeX: 0,
    shakeY: 0,
    flashAlpha: 0,
    flashColor: '#ffd166',
    speedlineAlpha: 0,
    speedlineColor: '#ffd166',
    speedlineOriginX: 640,
    speedlineOriginY: 360,
    hitstop: 0,
  };

  function randRange(min, max) {
    return min + rng() * (max - min);
  }

  function pickPalette(name) {
    return FIREWORK_PALETTES[name] || FIREWORK_PALETTES.crimsonGold;
  }

  function addShake(amount) {
    screen.shakeMag = Math.min(20, Math.max(screen.shakeMag, amount));
  }

  function triggerFlash(color, alpha) {
    screen.flashColor = color;
    screen.flashAlpha = Math.max(screen.flashAlpha, alpha);
  }

  function triggerSpeedlines(x, y, alpha = 0.72, color = '#ffd166') {
    screen.speedlineOriginX = x;
    screen.speedlineOriginY = y;
    screen.speedlineAlpha = Math.max(screen.speedlineAlpha, alpha);
    screen.speedlineColor = color;
  }

  function triggerHitstop(duration = 0.045) {
    screen.hitstop = Math.max(screen.hitstop, duration);
  }

  function spawnFireworkBloom(x, y, opts = {}) {
    const palette = pickPalette(opts.palette || 'crimsonGold');
    const radius = opts.radius || 96;
    const sparkCount = opts.sparks || 34;
    const petalCount = opts.petals || 18;
    const heavy = Boolean(opts.heavy);

    // Core glow flash
    flashes.push({
      x,
      y,
      radius: radius * 0.72,
      life: heavy ? 0.34 : 0.22,
      maxLife: heavy ? 0.34 : 0.22,
      color: palette[0],
      rim: palette[2],
    });

    // Expanding layered Hanabi shockwave rings
    rings.push({
      x,
      y,
      radius: radius * 0.14,
      maxRadius: radius * 1.15,
      lineWidth: heavy ? 8 : 5,
      color: palette[1],
      innerColor: palette[0],
      life: heavy ? 0.56 : 0.38,
      maxLife: heavy ? 0.56 : 0.38,
      dashed: false,
    });
    rings.push({
      x,
      y,
      radius: radius * 0.08,
      maxRadius: radius * 1.5,
      lineWidth: heavy ? 4.5 : 2.8,
      color: palette[3],
      innerColor: palette[2],
      life: heavy ? 0.68 : 0.46,
      maxLife: heavy ? 0.68 : 0.46,
      dashed: true,
    });

    // Chrysanthemum firework petal rays
    for (let i = 0; i < petalCount; i++) {
      const angle = (Math.PI * 2 * i) / petalCount + randRange(-0.08, 0.08);
      const speed = randRange(radius * 1.6, radius * 3.1);
      streaks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: randRange(22, heavy ? 54 : 38),
        width: randRange(2.4, heavy ? 4.8 : 3.6),
        color: palette[i % palette.length],
        core: palette[0],
        life: randRange(0.32, heavy ? 0.72 : 0.52),
        maxLife: heavy ? 0.72 : 0.52,
        drag: 0.935,
      });
    }

    // Glowing willow ember sparks
    for (let i = 0; i < sparkCount; i++) {
      const angle = rng() * Math.PI * 2;
      const speed = randRange(70, heavy ? 420 : 280);
      sparks.push({
        x: x + Math.cos(angle) * randRange(0, 12),
        y: y + Math.sin(angle) * randRange(0, 12),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randRange(2.2, heavy ? 5.6 : 4.2),
        color: palette[Math.floor(rng() * palette.length)],
        life: randRange(0.35, heavy ? 0.92 : 0.64),
        maxLife: heavy ? 0.92 : 0.64,
        gravity: randRange(65, 165),
        kind: i % 5 === 0 ? 'diamond' : 'ember',
      });
    }

    // Fluttering origami confetti scraps
    const confettiCount = heavy ? 12 : 6;
    for (let i = 0; i < confettiCount; i++) {
      const angle = rng() * Math.PI * 2;
      const speed = randRange(65, 220);
      petals.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        rot: rng() * Math.PI * 2,
        vrot: randRange(-9, 9),
        size: randRange(5, 10),
        color: i % 2 === 0 ? palette[2] : palette[1],
        life: randRange(0.5, 0.95),
        maxLife: 0.95,
      });
    }

    if (heavy) {
      addShake(11);
      triggerFlash(palette[1], 0.22);
    } else {
      addShake(5);
    }
  }

  function spawnHanabiBurst(x, y, maxRadius = 320, paletteName = 'crimsonGold') {
    const palette = pickPalette(paletteName);

    // Three concentric super-shockwave rings
    rings.push({
      x,
      y,
      radius: 26,
      maxRadius,
      lineWidth: 12,
      color: palette[1],
      innerColor: '#ffffff',
      life: 0.62,
      maxLife: 0.62,
      dashed: false,
      isBurst: true,
    });
    rings.push({
      x,
      y,
      radius: 16,
      maxRadius: maxRadius * 1.18,
      lineWidth: 6,
      color: palette[3],
      innerColor: palette[2],
      life: 0.72,
      maxLife: 0.72,
      dashed: true,
      isBurst: true,
    });
    rings.push({
      x,
      y,
      radius: 8,
      maxRadius: maxRadius * 0.72,
      lineWidth: 5,
      color: palette[0],
      innerColor: '#ffffff',
      life: 0.48,
      maxLife: 0.48,
      dashed: false,
      isBurst: true,
    });

    // Radiant chrysanthemum spokes
    const rayCount = 36;
    for (let i = 0; i < rayCount; i++) {
      const angle = (Math.PI * 2 * i) / rayCount + randRange(-0.04, 0.04);
      const speed = randRange(360, 680);
      streaks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: randRange(38, 76),
        width: randRange(3.2, 5.8),
        color: i % 2 === 0 ? palette[1] : palette[3],
        core: '#fffdf2',
        life: randRange(0.45, 0.78),
        maxLife: 0.78,
        drag: 0.94,
      });
    }

    // Glittering golden spark halo
    for (let i = 0; i < 64; i++) {
      const angle = rng() * Math.PI * 2;
      const speed = randRange(120, 560);
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randRange(2.6, 6.2),
        color: palette[i % palette.length],
        life: randRange(0.45, 0.98),
        maxLife: 0.98,
        gravity: randRange(50, 140),
        kind: i % 3 === 0 ? 'diamond' : 'ember',
      });
    }

    flashes.push({
      x,
      y,
      radius: maxRadius * 0.56,
      life: 0.36,
      maxLife: 0.36,
      color: '#fff8de',
      rim: palette[3],
    });

    addShake(15);
    triggerFlash('#ffd166', 0.28);
    triggerSpeedlines(x, y, 0.85, palette[1]);
    triggerHitstop(0.05);
  }

  function spawnHitSparks(x, y, color = '#ffd166', count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = rng() * Math.PI * 2;
      const speed = randRange(90, 260);
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randRange(2, 4.2),
        color: i % 2 === 0 ? '#fff9e6' : color,
        life: randRange(0.18, 0.36),
        maxLife: 0.36,
        gravity: 40,
        kind: i % 3 === 0 ? 'diamond' : 'ember',
      });
    }
  }

  function spawnPopup(x, y, text, opts = {}) {
    popups.push({
      x,
      y,
      vy: opts.vy ?? -52,
      text,
      subtext: opts.subtext || '',
      color: opts.color || '#ffd166',
      stroke: opts.stroke || '#140d1b',
      scale: opts.scale || 1,
      compact: Boolean(opts.compact),
      life: opts.life || 1.05,
      maxLife: opts.life || 1.05,
    });
  }

  function spawnCombatPop(x, y, text, color = '#fff7d6', scale = 0.86) {
    spawnPopup(x, y, text, {
      color,
      scale,
      vy: -38,
      life: 0.78,
      compact: true,
    });
  }

  function spawnPickups(x, y, count = 4, kind = 'mixed') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + randRange(-0.35, 0.35);
      const speed = randRange(70, 175);
      const isTeal = kind === 'teal' || (kind === 'mixed' && i % 2 === 0);
      pickups.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        kind: isTeal ? 'teal' : 'gold',
        value: isTeal ? 150 : 250,
        burstCharge: isTeal ? 6 : 3,
        magnetized: false,
        age: 0,
        life: 9.0,
        trail: [{ x, y }],
      });
    }
  }

  function addRibbon(points, color, width = 6, life = 0.24) {
    ribbons.push({
      points: points.map((p) => ({ x: p.x, y: p.y })),
      color,
      width,
      life,
      maxLife: life,
    });
  }

  function update(dt, player, onPickupCollected) {
    if (screen.hitstop > 0) {
      screen.hitstop = Math.max(0, screen.hitstop - dt);
    }

    // Damped shake
    if (screen.shakeMag > 0.1) {
      screen.shakeMag *= Math.pow(0.015, dt);
      screen.shakeX = (rng() * 2 - 1) * screen.shakeMag;
      screen.shakeY = (rng() * 2 - 1) * screen.shakeMag;
    } else {
      screen.shakeMag = 0;
      screen.shakeX = 0;
      screen.shakeY = 0;
    }

    screen.flashAlpha = Math.max(0, screen.flashAlpha - dt * 1.6);
    screen.speedlineAlpha = Math.max(0, screen.speedlineAlpha - dt * 1.45);

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        rings.splice(i, 1);
      } else {
        const progress = 1 - r.life / r.maxLife;
        const eased = 1 - Math.pow(1 - progress, 3);
        r.radius = r.maxRadius * eased;
      }
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].life -= dt;
      if (flashes[i].life <= 0) flashes.splice(i, 1);
    }

    for (let i = streaks.length - 1; i >= 0; i--) {
      const s = streaks[i];
      s.life -= dt;
      if (s.life <= 0) {
        streaks.splice(i, 1);
      } else {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const damp = Math.pow(s.drag, dt * 60);
        s.vx *= damp;
        s.vy *= damp;
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        sparks.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(0.96, dt * 60);
      }
    }

    for (let i = petals.length - 1; i >= 0; i--) {
      const c = petals[i];
      c.life -= dt;
      if (c.life <= 0) {
        petals.splice(i, 1);
      } else {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 90 * dt;
        c.vx *= Math.pow(0.95, dt * 60);
        c.rot += c.vrot * dt;
      }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        popups.splice(i, 1);
      } else {
        pop.y += pop.vy * dt;
        pop.vy *= Math.pow(0.93, dt * 60);
      }
    }

    for (let i = ribbons.length - 1; i >= 0; i--) {
      ribbons[i].life -= dt;
      if (ribbons[i].life <= 0) ribbons.splice(i, 1);
    }

    // Magnetizing high-contrast teal/gold energy pickups
    const magnetRange = player && player.alive ? 340 : 0;
    for (let i = pickups.length - 1; i >= 0; i--) {
      const orb = pickups[i];
      orb.age += dt;
      orb.life -= dt;
      if (orb.life <= 0) {
        pickups.splice(i, 1);
        continue;
      }

      if (player && player.alive) {
        const dx = player.x - orb.x;
        const dy = player.y - orb.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 28) {
          if (onPickupCollected) onPickupCollected(orb);
          spawnHitSparks(orb.x, orb.y, orb.kind === 'teal' ? '#5ef2e6' : '#ffd166', 6);
          pickups.splice(i, 1);
          continue;
        }
        if (dist < magnetRange || orb.magnetized) {
          orb.magnetized = true;
          const pull = 780 + Math.max(0, 340 - dist) * 2.2;
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          orb.vx += nx * pull * dt * 2.6;
          orb.vy += ny * pull * dt * 2.6;
          const speed = Math.hypot(orb.vx, orb.vy);
          if (speed > 620) {
            orb.vx = (orb.vx / speed) * 620;
            orb.vy = (orb.vy / speed) * 620;
          }
        } else {
          orb.vx *= Math.pow(0.96, dt * 60);
          orb.vy = orb.vy * Math.pow(0.96, dt * 60) + 18 * dt;
        }
      }

      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      orb.trail.unshift({ x: orb.x, y: orb.y });
      if (orb.trail.length > 9) orb.trail.pop();
    }
  }

  function clear() {
    rings.length = 0;
    sparks.length = 0;
    streaks.length = 0;
    petals.length = 0;
    popups.length = 0;
    pickups.length = 0;
    ribbons.length = 0;
    flashes.length = 0;
    screen.shakeMag = 0;
    screen.shakeX = 0;
    screen.shakeY = 0;
    screen.flashAlpha = 0;
    screen.speedlineAlpha = 0;
    screen.hitstop = 0;
  }

  return {
    rings,
    sparks,
    streaks,
    petals,
    popups,
    pickups,
    ribbons,
    flashes,
    screen,
    addShake,
    triggerFlash,
    triggerSpeedlines,
    triggerHitstop,
    spawnFireworkBloom,
    spawnHanabiBurst,
    spawnHitSparks,
    spawnPopup,
    spawnCombatPop,
    spawnPickups,
    addRibbon,
    update,
    clear,
  };
}
