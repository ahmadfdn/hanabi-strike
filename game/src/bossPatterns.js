// Wave 5 Boss: RAIJIN THUNDER-DRUM — Towering hand-inked thunder deity automaton
// with 8 orbiting Mitsudomoe Taiko drums, glowing weak-point core, and geometric bullet curtains.

export function createRaijinBoss(waveNumber = 5) {
  const scale = waveNumber >= 10 ? 1.45 : 1;
  const maxHp = Math.round(1600 * scale);
  return {
    name: 'RAIJIN THUNDER-DRUM',
    x: 1360,
    y: 295,
    targetX: 935,
    targetY: 285,
    radius: 78,
    coreRadius: 34,
    hp: maxHp,
    maxHp,
    phase: 1,
    drumCount: 8,
    drumOrbitRadius: 132,
    drumAngle: 0,
    age: 0,
    spiralTimer: 0,
    spiralAngle: 0,
    volleyTimer: 1.8,
    telegraphTimer: 0,
    telegraphAngles: [],
    hitFlash: 0,
    alive: true,
    entering: true,
  };
}

export function getBossDrumPositions(boss) {
  const drums = [];
  for (let i = 0; i < boss.drumCount; i++) {
    const angle = boss.drumAngle + (Math.PI * 2 * i) / boss.drumCount;
    drums.push({
      index: i,
      angle,
      x: boss.x + Math.cos(angle) * boss.drumOrbitRadius,
      y: boss.y + Math.sin(angle) * (boss.drumOrbitRadius * 0.9),
      radius: 23,
    });
  }
  return drums;
}

export function updateRaijinBoss(boss, dt, player, enemyBullets, vfx, audio) {
  if (!boss || !boss.alive) return;

  boss.age += dt;
  boss.hitFlash = Math.max(0, boss.hitFlash - dt * 6);

  // Smooth dramatic entrance into upper-right showcase arena
  if (boss.entering) {
    boss.x += (boss.targetX - boss.x) * Math.min(1, 3.2 * dt);
    boss.y += (boss.targetY - boss.y) * Math.min(1, 3.2 * dt);
    if (Math.abs(boss.x - boss.targetX) < 6) {
      boss.entering = false;
    }
  } else {
    // Menacing floating hover figure-eight over the moonlit horizon
    boss.x = boss.targetX + Math.sin(boss.age * 0.72) * 58;
    boss.y = boss.targetY + Math.sin(boss.age * 1.44) * 56;
  }

  // Phase escalation based on remaining HP ratio
  const hpRatio = boss.hp / boss.maxHp;
  const nextPhase = hpRatio <= 0.34 ? 3 : hpRatio <= 0.68 ? 2 : 1;
  if (nextPhase !== boss.phase) {
    boss.phase = nextPhase;
    vfx.spawnFireworkBloom(boss.x, boss.y, {
      palette: 'cyanGold',
      radius: 170,
      sparks: 48,
      petals: 24,
      heavy: true,
    });
    vfx.triggerSpeedlines(boss.x, boss.y, 0.7, '#72f3ff');
    if (audio) audio.playThunderBoss();
  }

  const orbitSpeed = boss.phase === 3 ? 1.35 : boss.phase === 2 ? 1.0 : 0.72;
  boss.drumAngle += dt * orbitSpeed;

  if (boss.entering) return;

  // Pattern A: Geometric Cyan-and-Gold Spiral Bullet Curtain from rotating drums
  boss.spiralTimer -= dt;
  const spiralInterval = boss.phase === 3 ? 0.14 : boss.phase === 2 ? 0.17 : 0.21;
  if (boss.spiralTimer <= 0) {
    boss.spiralTimer = spiralInterval;
    boss.spiralAngle += boss.phase === 3 ? 0.33 : 0.26;

    const arms = boss.phase === 3 ? 6 : 4;
    const bulletSpeed = boss.phase === 3 ? 255 : 225;
    for (let i = 0; i < arms; i++) {
      const ang = boss.spiralAngle + (Math.PI * 2 * i) / arms;
      const isCyan = i % 2 === 0;
      const ox = boss.x + Math.cos(ang) * (boss.drumOrbitRadius * 0.88);
      const oy = boss.y + Math.sin(ang) * (boss.drumOrbitRadius * 0.82);
      enemyBullets.push({
        x: ox,
        y: oy,
        vx: Math.cos(ang) * bulletSpeed,
        vy: Math.sin(ang) * bulletSpeed,
        radius: isCyan ? 8 : 7,
        color: isCyan ? '#5ef2e6' : '#ffd166',
        rim: isCyan ? '#140d1b' : '#b82538',
        core: '#ffffff',
        shape: isCyan ? 'diamond' : 'orb',
        life: 6.2,
      });
    }

    // Counter-rotating inner golden ring in phase 2+
    if (boss.phase >= 2) {
      const innerAng = -boss.spiralAngle * 1.15;
      for (let k = 0; k < 2; k++) {
        const ang = innerAng + Math.PI * k;
        enemyBullets.push({
          x: boss.x + Math.cos(ang) * 44,
          y: boss.y + Math.sin(ang) * 44,
          vx: Math.cos(ang) * 185,
          vy: Math.sin(ang) * 185,
          radius: 7,
          color: '#ff9f43',
          rim: '#140d1b',
          core: '#fff8db',
          shape: 'orb',
          life: 6.5,
        });
      }
    }
  }

  // Pattern B: Telegraphed aimed thunder-fan volley
  boss.volleyTimer -= dt;
  if (boss.telegraphTimer > 0) {
    boss.telegraphTimer -= dt;
    if (boss.telegraphTimer <= 0 && boss.telegraphAngles.length > 0) {
      for (const ang of boss.telegraphAngles) {
        for (let step = 0; step < 3; step++) {
          const speed = 295 + step * 52;
          enemyBullets.push({
            x: boss.x + Math.cos(ang) * 52,
            y: boss.y + Math.sin(ang) * 52,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            radius: 9,
            color: '#72f3ff',
            rim: '#140d1b',
            core: '#ffffff',
            shape: 'bolt',
            life: 4.5,
          });
        }
      }
      boss.telegraphAngles = [];
      if (audio) audio.playThunderBoss();
    }
  } else if (boss.volleyTimer <= 0 && player && player.alive) {
    boss.volleyTimer = boss.phase === 3 ? 2.5 : 3.2;
    const baseAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
    const spreadCount = boss.phase === 3 ? 5 : 3;
    const half = Math.floor(spreadCount / 2);
    boss.telegraphAngles = [];
    for (let i = -half; i <= half; i++) {
      boss.telegraphAngles.push(baseAngle + i * 0.22);
    }
    boss.telegraphTimer = 0.62;
  }
}
