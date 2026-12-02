// Escalating festival arcade wave director and 4 hand-inked enemy archetypes:
// Bronze Oni-Masks, Emerald Paper-Dragon Serpents, Lantern Bombers, and Kitsune Strikers.

export const WAVE_CATALOG = [
  { number: 1, title: 'FESTIVAL DAWN', isBoss: false, quota: 10, spawnRate: 1.05, types: ['oni', 'lantern'] },
  { number: 2, title: 'ONI MARCH', isBoss: false, quota: 14, spawnRate: 0.92, types: ['oni', 'oni', 'lantern', 'dragon'] },
  { number: 3, title: 'LANTERN SWARM', isBoss: false, quota: 18, spawnRate: 0.82, types: ['lantern', 'dragon', 'oni', 'lantern'] },
  { number: 4, title: 'DRAGON CASCADE', isBoss: false, quota: 20, spawnRate: 0.76, types: ['dragon', 'kitsune', 'oni', 'lantern'] },
  { number: 5, title: 'BOSS: RAIJIN', isBoss: true, quota: 1, spawnRate: 2.5, types: ['oni'] },
  { number: 6, title: 'KITSUNE GALE', isBoss: false, quota: 22, spawnRate: 0.7, types: ['kitsune', 'dragon', 'lantern', 'oni'] },
  { number: 7, title: 'CRIMSON FEVER', isBoss: false, quota: 26, spawnRate: 0.62, types: ['lantern', 'kitsune', 'dragon', 'oni'] },
  { number: 8, title: 'ECLIPSE FINALE', isBoss: false, quota: 30, spawnRate: 0.56, types: ['dragon', 'kitsune', 'lantern', 'oni'] },
];

export function getWaveSpec(waveNumber) {
  if (waveNumber <= WAVE_CATALOG.length) {
    return WAVE_CATALOG[waveNumber - 1];
  }
  const isBoss = waveNumber % 5 === 0;
  return {
    number: waveNumber,
    title: isBoss ? 'BOSS: RAIJIN EX' : `FESTIVAL STORM ${waveNumber}`,
    isBoss,
    quota: isBoss ? 1 : 24 + waveNumber * 2,
    spawnRate: Math.max(0.38, 0.72 - waveNumber * 0.025),
    types: ['dragon', 'kitsune', 'lantern', 'oni'],
  };
}

export function createEnemy(kind, x, y, waveNumber, rng) {
  const hpScale = 1 + Math.max(0, waveNumber - 1) * 0.14;
  if (kind === 'dragon') {
    const segCount = 6;
    const segments = [];
    for (let i = 0; i < segCount; i++) {
      segments.push({ x: x + i * 32, y });
    }
    return {
      kind: 'dragon',
      x,
      y,
      baseY: y,
      vx: -145 - waveNumber * 6,
      vy: 0,
      amp: 58 + rng() * 34,
      freq: 2.1 + rng() * 0.7,
      phase: rng() * Math.PI * 2,
      radius: 30,
      hp: Math.round(78 * hpScale),
      maxHp: Math.round(78 * hpScale),
      scoreValue: 450,
      fireTimer: 1.2 + rng() * 0.9,
      age: 0,
      hitFlash: 0,
      segments,
      palette: 'emeraldGold',
    };
  }

  if (kind === 'lantern') {
    return {
      kind: 'lantern',
      x,
      y,
      baseY: y,
      vx: -110 - waveNumber * 5,
      vy: 0,
      radius: 29,
      hp: Math.round(52 * hpScale),
      maxHp: Math.round(52 * hpScale),
      scoreValue: 320,
      fireTimer: 1.55 + rng() * 0.9,
      chargeGlow: 0,
      age: 0,
      hitFlash: 0,
      palette: 'crimsonGold',
    };
  }

  if (kind === 'kitsune') {
    return {
      kind: 'kitsune',
      x,
      y,
      baseY: y,
      vx: -215 - waveNumber * 8,
      vy: (rng() - 0.5) * 140,
      radius: 24,
      hp: Math.round(44 * hpScale),
      maxHp: Math.round(44 * hpScale),
      scoreValue: 380,
      fireTimer: 0.95 + rng() * 0.65,
      age: 0,
      hitFlash: 0,
      palette: 'cyanGold',
    };
  }

  // Default: Bronze Oni-Mask
  return {
    kind: 'oni',
    x,
    y,
    baseY: y,
    vx: -130 - waveNumber * 6,
    vy: 0,
    phase: rng() * Math.PI * 2,
    radius: 28,
    hp: Math.round(48 * hpScale),
    maxHp: Math.round(48 * hpScale),
    scoreValue: 260,
    fireTimer: 1.3 + rng() * 0.8,
    age: 0,
    hitFlash: 0,
    palette: 'crimsonGold',
  };
}

export function createWaveDirector(rng) {
  const state = {
    waveNumber: 1,
    waveTitle: WAVE_CATALOG[0].title,
    isBossWave: false,
    spawned: 0,
    quota: WAVE_CATALOG[0].quota,
    spawnTimer: 0.55,
    bannerTimer: 2.0,
    transitionTimer: 0,
  };

  function startWave(waveNumber) {
    const spec = getWaveSpec(waveNumber);
    state.waveNumber = spec.number;
    state.waveTitle = spec.title;
    state.isBossWave = spec.isBoss;
    state.spawned = 0;
    state.quota = spec.quota;
    state.spawnTimer = 0.45;
    state.bannerTimer = 2.2;
    state.transitionTimer = 0;
    return spec;
  }

  function update(dt, enemies, enemyBullets, boss, player, onSpawnBoss) {
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);

    // Spawn logic for current wave
    if (state.isBossWave) {
      if (!boss && state.spawned === 0) {
        state.spawned = 1;
        if (onSpawnBoss) onSpawnBoss(state.waveNumber);
      }
    } else if (state.spawned < state.quota) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const spec = getWaveSpec(state.waveNumber);
        state.spawnTimer = spec.spawnRate * (0.82 + rng() * 0.36);
        const typeIdx = Math.floor(rng() * spec.types.length);
        const kind = spec.types[typeIdx];
        const spawnY = 115 + rng() * 440;
        enemies.push(createEnemy(kind, 1340, spawnY, state.waveNumber, rng));
        state.spawned += 1;
      }
    }

    // Update active enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.age += dt;
      e.hitFlash = Math.max(0, e.hitFlash - dt * 7);

      if (e.kind === 'dragon') {
        e.x += e.vx * dt;
        e.y = Math.max(105, Math.min(575, e.baseY + Math.sin(e.age * e.freq + e.phase) * e.amp));
        // Articulated serpentine follow chain
        let prevX = e.x;
        let prevY = e.y;
        for (let s = 0; s < e.segments.length; s++) {
          const seg = e.segments[s];
          const dx = prevX - seg.x;
          const dy = prevY - seg.y;
          const dist = Math.hypot(dx, dy) || 1;
          const spacing = s === 0 ? 30 : 25;
          if (dist > spacing) {
            seg.x = prevX - (dx / dist) * spacing;
            seg.y = prevY - (dy / dist) * spacing;
          }
          prevX = seg.x;
          prevY = seg.y;
        }
      } else if (e.kind === 'lantern') {
        e.x += e.vx * dt;
        e.y = e.baseY + Math.sin(e.age * 2.4) * 26;
        e.chargeGlow = Math.max(0, 1 - e.fireTimer / 0.85);
      } else if (e.kind === 'kitsune') {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.y < 100 || e.y > 575) e.vy *= -1;
      } else {
        // Bronze Oni-Mask swoop
        e.x += e.vx * dt;
        e.y = e.baseY + Math.sin(e.age * 2.9 + e.phase) * 44;
      }

      // Enemy firing patterns
      e.fireTimer -= dt;
      if (e.fireTimer <= 0 && e.x < 1210 && e.x > 160 && player && player.alive) {
        const toPlayer = Math.atan2(player.y - e.y, player.x - e.x);
        if (e.kind === 'lantern') {
          e.fireTimer = 2.45;
          const petals = 8;
          for (let k = 0; k < petals; k++) {
            const ang = (Math.PI * 2 * k) / petals + e.age * 0.4;
            enemyBullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * 215,
              vy: Math.sin(ang) * 215,
              radius: 7,
              color: '#ff6b4a',
              rim: '#140d1b',
              core: '#fff7d6',
              shape: 'orb',
              life: 4.5,
            });
          }
        } else if (e.kind === 'dragon') {
          e.fireTimer = 1.65;
          for (const spread of [-0.18, 0, 0.18]) {
            const ang = toPlayer + spread;
            enemyBullets.push({
              x: e.x - 18,
              y: e.y,
              vx: Math.cos(ang) * 255,
              vy: Math.sin(ang) * 255,
              radius: 7,
              color: '#52e3a8',
              rim: '#140d1b',
              core: '#ebfff4',
              shape: 'diamond',
              life: 4.2,
            });
          }
        } else if (e.kind === 'kitsune') {
          e.fireTimer = 1.35;
          for (const spread of [-0.14, 0.14]) {
            const ang = toPlayer + spread;
            enemyBullets.push({
              x: e.x - 12,
              y: e.y,
              vx: Math.cos(ang) * 320,
              vy: Math.sin(ang) * 320,
              radius: 7,
              color: '#72f3ff',
              rim: '#140d1b',
              core: '#ffffff',
              shape: 'bolt',
              life: 3.8,
            });
          }
        } else {
          e.fireTimer = 1.85;
          enemyBullets.push({
            x: e.x - 14,
            y: e.y,
            vx: Math.cos(toPlayer) * 245,
            vy: Math.sin(toPlayer) * 245,
            radius: 7,
            color: '#ffd166',
            rim: '#140d1b',
            core: '#fffdf2',
            shape: 'orb',
            life: 4.5,
          });
        }
      }

      if (e.x < -160) {
        enemies.splice(i, 1);
      }
    }

    // Check wave completion
    const waveCleared = state.isBossWave
      ? state.spawned > 0 && (!boss || !boss.alive)
      : state.spawned >= state.quota && enemies.length === 0;

    if (waveCleared) {
      state.transitionTimer += dt;
      if (state.transitionTimer >= 1.35) {
        return startWave(state.waveNumber + 1);
      }
    }
    return null;
  }

  return {
    state,
    startWave,
    update,
  };
}
