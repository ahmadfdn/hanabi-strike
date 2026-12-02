// Main 60Hz game loop, seeded PRNG, keyboard/mouse input, combat resolution, and showcase runner.

import { createAudioSynth } from './audioSynth.js';
import { createScoreSystem } from './scoreSystem.js';
import { createVfxEngine } from './vfxEngine.js';
import { createPlayerStriker } from './playerStriker.js';
import { createRaijinBoss, updateRaijinBoss } from './bossPatterns.js';
import { createEnemy, createWaveDirector } from './waveDirector.js';
import { createRenderer } from './renderer.js';
import { drawArcadeHud } from './arcadeHud.js';

const STEP = 1 / 60;
const W = 1280;
const H = 720;

function createMulberry32(seed) {
  let a = seed >>> 0;
  return function nextRand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function bootHanabiStrike() {
  const canvas = document.getElementById('hanabi-canvas');
  if (!canvas) throw new Error('Missing #hanabi-canvas element');
  const ctx = canvas.getContext('2d');

  const params = new URLSearchParams(globalThis.location ? globalThis.location.search : '');
  const shotParam = params.get('shot');
  const seedParam = Number(params.get('seed')) || 20261201;

  const rng = createMulberry32(seedParam);
  const audio = createAudioSynth();
  const scoreSystem = createScoreSystem();
  const vfx = createVfxEngine(rng);
  const striker = createPlayerStriker();
  const waveDirector = createWaveDirector(rng);
  const renderer = createRenderer(rng);

  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    fire: false,
    burstPressed: false,
    dashPressed: false,
    mouseDown: false,
    mouseActive: false,
    mouseX: 820,
    mouseY: 360,
    forceBeam: false,
  };

  const state = {
    mode: 'title', // 'title' | 'playing' | 'gameover'
    paused: false,
    seedLabel: 'SEED 07',
    time: 0,
    frame: 0,
    ambientFireworkTimer: 0.9,
    enemies: [],
    playerBullets: [],
    enemyBullets: [],
    boss: null,
    player: striker.player,
    score: scoreSystem.state,
    scoreSystem,
    wave: waveDirector.state,
    vfx,
    input,
  };

  function startNewRun(keepCredits = false) {
    state.mode = 'playing';
    state.paused = false;
    state.enemies.length = 0;
    state.playerBullets.length = 0;
    state.enemyBullets.length = 0;
    state.boss = null;
    vfx.clear();
    scoreSystem.resetRun(keepCredits);
    striker.reset(240, 380);
    waveDirector.startWave(1);
    scoreSystem.setWaveReached(1);
    vfx.spawnFireworkBloom(240, 380, { palette: 'crimsonGold', radius: 95, sparks: 24, petals: 14 });
    audio.playHanabiBurst();
  }

  function continueWithCredit() {
    if (!scoreSystem.consumeCreditContinue()) {
      startNewRun(false);
      return;
    }
    state.mode = 'playing';
    state.enemyBullets.length = 0;
    striker.reset(250, 380);
    vfx.spawnHanabiBurst(striker.player.x, striker.player.y, 290, 'cyanGold');
    audio.playCredit();
  }

  function executeHanabiBurst() {
    if (!striker.triggerBurst()) return false;
    const px = striker.player.x;
    const py = striker.player.y;
    const radius = 330;

    vfx.spawnHanabiBurst(px, py, radius, scoreSystem.state.feverActive ? 'feverBlaze' : 'crimsonGold');
    audio.playHanabiBurst();

    // Vaporize enemy bullets in burst radius into score sparks
    let clearedBullets = 0;
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const b = state.enemyBullets[i];
      if (Math.hypot(b.x - px, b.y - py) <= radius * 1.15) {
        vfx.spawnHitSparks(b.x, b.y, '#ffd166', 4);
        state.enemyBullets.splice(i, 1);
        clearedBullets += 1;
      }
    }
    if (clearedBullets > 0) {
      scoreSystem.addScore(clearedBullets * 25, false);
    }

    // Shred enemies inside shockwave radius
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (Math.hypot(e.x - px, e.y - py) <= radius + e.radius) {
        damageEnemy(i, 95, true);
      }
    }

    if (state.boss && state.boss.alive) {
      if (Math.hypot(state.boss.x - px, state.boss.y - py) <= radius + 120) {
        damageBoss(110, state.boss.x, state.boss.y);
      }
    }
    return true;
  }

  function damageEnemy(index, dmg, fromBurst = false) {
    const e = state.enemies[index];
    if (!e) return;
    e.hp -= dmg;
    e.hitFlash = 1;
    vfx.spawnHitSparks(e.x, e.y, '#ffd166', fromBurst ? 10 : 5);
    if (fromBurst || dmg >= 14) {
      const displayDmg = Math.round(dmg * (fromBurst ? 4.4 : 18));
      vfx.spawnCombatPop(e.x + 12, e.y - 24, fromBurst ? `CRIT -${displayDmg}` : `-${displayDmg}`, fromBurst ? '#ffdd57' : '#fff5e4', fromBurst ? 0.94 : 0.78);
    }

    if (e.hp <= 0) {
      state.enemies.splice(index, 1);
      scoreSystem.state.kills += 1;
      const result = scoreSystem.addScore(e.scoreValue, true);
      striker.addBurstCharge(e.kind === 'dragon' ? 14 : 8);

      vfx.spawnFireworkBloom(e.x, e.y, {
        palette: e.palette || 'crimsonGold',
        radius: e.kind === 'dragon' ? 135 : 98,
        sparks: e.kind === 'dragon' ? 42 : 28,
        petals: e.kind === 'dragon' ? 22 : 16,
        heavy: e.kind === 'dragon' || fromBurst,
      });

      if (e.kind === 'dragon' && e.segments) {
        for (let s = 0; s < e.segments.length; s += 2) {
          vfx.spawnFireworkBloom(e.segments[s].x, e.segments[s].y, {
            palette: 'emeraldGold',
            radius: 72,
            sparks: 16,
            petals: 10,
          });
        }
      }

      vfx.spawnPickups(e.x, e.y, e.kind === 'dragon' ? 6 : 4, 'mixed');
      const chainTag = result.fever ? `×${result.chain} FEVER!` : `×${result.chain} CHAIN!`;
      vfx.spawnPopup(e.x, e.y - 18, `+${result.awarded.toLocaleString('en-US')} · ${chainTag}`, {
        color: result.fever ? '#72f3ff' : '#ffd166',
        scale: result.chain >= 8 ? 1.15 : 0.96,
      });
      audio.playKill(result.chain, e.kind === 'dragon' || fromBurst);
    } else {
      audio.playHit(false);
    }
  }

  function damageBoss(dmg, hitX, hitY) {
    const boss = state.boss;
    if (!boss || !boss.alive) return;
    const isCoreHit = Math.hypot(hitX - boss.x, hitY - (boss.y + 14)) <= boss.coreRadius + 16;
    const applied = isCoreHit ? dmg * 1.35 : dmg;
    boss.hp = Math.max(0, boss.hp - applied);
    boss.hitFlash = 1;
    vfx.spawnHitSparks(hitX, hitY, isCoreHit ? '#72f3ff' : '#ffd166', isCoreHit ? 9 : 5);
    scoreSystem.addScore(isCoreHit ? 35 : 20, false);
    striker.addBurstCharge(1.2);
    if (isCoreHit && state.frame % 14 === 0) {
      vfx.spawnCombatPop(hitX - 18, hitY - 22, 'WEAK SPOT ×3', '#72f3ff', 0.92);
    }
    audio.playHit(true);

    if (boss.hp <= 0) {
      boss.alive = false;
      scoreSystem.recordBossKill();
      state.enemyBullets.length = 0;
      const res = scoreSystem.addScore(3200, true);
      vfx.spawnHanabiBurst(boss.x, boss.y, 380, 'cyanGold');
      vfx.spawnFireworkBloom(boss.x - 90, boss.y - 55, { palette: 'crimsonGold', radius: 160, heavy: true });
      vfx.spawnFireworkBloom(boss.x + 80, boss.y + 45, { palette: 'feverBlaze', radius: 150, heavy: true });
      vfx.spawnPickups(boss.x, boss.y, 16, 'mixed');
      vfx.spawnPopup(boss.x, boss.y - 45, `RAIJIN CLEARED! +${res.awarded.toLocaleString('en-US')}`, {
        color: '#72f3ff',
        scale: 1.32,
        life: 1.6,
      });
      audio.playHanabiBurst();
    }
  }

  function handlePlayerDamage(causeLabel, causeTip) {
    const p = striker.player;
    if (!p.alive || p.invulnTimer > 0) return;

    const waveTag = `WAVE ${String(waveDirector.state.waveNumber).padStart(2, '0')}`;
    scoreSystem.setCauseOfDeath(
      causeLabel || `CLIPPED BY FESTIVAL BARRAGE (${waveTag})`,
      causeTip || 'SHIFT GRAZE DASH THROUGH CYAN GAPS',
    );

    vfx.spawnFireworkBloom(p.x, p.y, {
      palette: 'crimsonGold',
      radius: 135,
      sparks: 38,
      petals: 18,
      heavy: true,
    });
    vfx.addShake(16);
    vfx.triggerFlash('#ef233c', 0.34);
    audio.playPlayerHit();

    const remainingLives = scoreSystem.loseLife();
    // Clear nearby bullets on hit for fair recovery
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const b = state.enemyBullets[i];
      if (Math.hypot(b.x - p.x, b.y - p.y) < 220) {
        state.enemyBullets.splice(i, 1);
      }
    }

    if (remainingLives <= 0) {
      p.alive = false;
      state.mode = 'gameover';
      audio.playGameOver();
    } else {
      p.invulnTimer = 2.4;
      p.burstCharge = Math.min(p.maxBurstCharge, p.burstCharge + 35);
    }
  }

  function updateStep(dt) {
    state.time += dt;
    state.frame += 1;

    if (state.mode === 'title') {
      // Celebratory ambient festival fireworks in attract mode
      state.ambientFireworkTimer -= dt;
      if (state.ambientFireworkTimer <= 0) {
        state.ambientFireworkTimer = 0.95 + rng() * 0.85;
        const fx = 160 + rng() * 960;
        const fy = 110 + rng() * 290;
        const palettes = ['crimsonGold', 'cyanGold', 'emeraldGold', 'feverBlaze'];
        vfx.spawnFireworkBloom(fx, fy, {
          palette: palettes[Math.floor(rng() * palettes.length)],
          radius: 90 + rng() * 65,
          sparks: 30,
          petals: 18,
          heavy: rng() > 0.55,
        });
      }
      vfx.update(dt, null, null);
      return;
    }

    if (state.mode === 'gameover') {
      // Gently drift residual embers & glow over frozen battleground
      vfx.update(dt * 0.18, null, null);
      return;
    }

    // Playing mode
    if (state.paused) return;
    scoreSystem.update(dt);
    if (vfx.screen.hitstop > 0) {
      vfx.update(dt, striker.player, null);
      return;
    }

    if (input.burstPressed) {
      input.burstPressed = false;
      executeHanabiBurst();
    }

    if (input.dashPressed) {
      input.dashPressed = false;
      if (striker.triggerGrazeDash(input)) {
        vfx.spawnHitSparks(striker.player.x, striker.player.y, '#72f3ff', 10);
        vfx.spawnCombatPop(striker.player.x, striker.player.y - 26, 'GRAZE DASH', '#72f3ff', 0.84);
        audio.playPickup(scoreSystem.state.chain + 2);
      }
    }

    striker.update(dt, input, state.playerBullets, scoreSystem.state, audio);

    // Continuous counter-beam damage when beam is active
    if (striker.player.alive && striker.player.beamPower > 0.45) {
      const cos = Math.cos(striker.player.aimAngle);
      const sin = Math.sin(striker.player.aimAngle);
      const px = striker.player.x;
      const py = striker.player.y;
      if (state.boss && state.boss.alive) {
        const dx = state.boss.x - px;
        const dy = state.boss.y - py;
        const proj = dx * cos + dy * sin;
        if (proj > 0) {
          const perp = Math.abs(-dx * sin + dy * cos);
          if (perp < state.boss.radius + 14) {
            damageBoss(92 * dt, state.boss.x - cos * 30, state.boss.y - sin * 30);
          }
        }
      }
    }

    // Update player bullets
    for (let i = state.playerBullets.length - 1; i >= 0; i--) {
      const b = state.playerBullets[i];
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.trail.unshift({ x: b.x, y: b.y });
      if (b.trail.length > 7) b.trail.pop();

      if (b.life <= 0 || b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) {
        state.playerBullets.splice(i, 1);
        continue;
      }

      // Hit enemies
      let consumed = false;
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        let hit = Math.hypot(b.x - e.x, b.y - e.y) <= e.radius + b.radius;
        if (!hit && e.segments) {
          for (const seg of e.segments) {
            if (Math.hypot(b.x - seg.x, b.y - seg.y) <= 22 + b.radius) {
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          damageEnemy(j, b.damage, false);
          state.playerBullets.splice(i, 1);
          consumed = true;
          break;
        }
      }
      if (consumed) continue;

      // Hit Raijin Boss
      if (state.boss && state.boss.alive) {
        if (Math.hypot(b.x - state.boss.x, b.y - state.boss.y) <= state.boss.radius + b.radius) {
          damageBoss(b.damage, b.x, b.y);
          state.playerBullets.splice(i, 1);
        }
      }
    }

    // Update enemies & wave progression
    const advancedWave = waveDirector.update(
      dt,
      state.enemies,
      state.enemyBullets,
      state.boss,
      striker.player,
      (waveNum) => {
        state.boss = createRaijinBoss(waveNum);
        vfx.triggerSpeedlines(940, 290, 0.72, '#72f3ff');
        audio.playThunderBoss();
      },
    );
    if (advancedWave) {
      scoreSystem.setWaveReached(advancedWave.number);
      vfx.spawnPopup(W * 0.5, 165, `WAVE ${String(advancedWave.number).padStart(2, '0')} · ${advancedWave.title}`, {
        color: '#ffd166',
        scale: 1.24,
        life: 1.5,
      });
    }

    if (state.boss && state.boss.alive) {
      updateRaijinBoss(state.boss, dt, striker.player, state.enemyBullets, vfx, audio);
    }

    // Update enemy bullets, real Graze detection (+50), & collision with player
    const p = striker.player;
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const b = state.enemyBullets[i];
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0 || b.x < -80 || b.x > W + 80 || b.y < -80 || b.y > H + 80) {
        state.enemyBullets.splice(i, 1);
        continue;
      }
      if (p.alive) {
        const dist = Math.hypot(b.x - p.x, b.y - p.y);
        const hitDist = p.radius + b.radius * 0.65;
        if (dist <= hitDist) {
          state.enemyBullets.splice(i, 1);
          const waveTag = `WAVE ${String(waveDirector.state.waveNumber).padStart(2, '0')}`;
          const isRaijin = state.boss && state.boss.alive;
          handlePlayerDamage(
            isRaijin ? `CLIPPED BY RAIJIN THUNDER ARC (${waveTag})` : `STRUCK BY EMBER VOLLEY (${waveTag})`,
            'DASH THROUGH CYAN GAPS',
          );
          continue;
        }
        if (!b.grazed && dist <= hitDist + 28) {
          b.grazed = true;
          const bonus = scoreSystem.recordGraze(50);
          striker.addBurstCharge(2.5);
          vfx.spawnHitSparks((p.x + b.x) * 0.5, (p.y + b.y) * 0.5, '#72f3ff', 5);
          vfx.spawnCombatPop(p.x + 14, p.y - 28, `GRAZE +${bonus}`, '#72f3ff', 0.85);
          audio.playPickup(scoreSystem.state.chain);
        }
      }
    }

    // Tag one featured enemy per archetype during live play for clean readability
    const taggedKinds = new Set();
    for (const e of state.enemies) {
      if (!taggedKinds.has(e.kind) && e.x > 200 && e.x < 1180) {
        e.showTag = true;
        taggedKinds.add(e.kind);
      } else {
        e.showTag = false;
      }
    }

    // Body collisions with enemies
    if (p.alive) {
      for (let i = state.enemies.length - 1; i >= 0; i--) {
        const e = state.enemies[i];
        if (Math.hypot(e.x - p.x, e.y - p.y) <= e.radius + p.radius - 4) {
          const waveTag = `WAVE ${String(waveDirector.state.waveNumber).padStart(2, '0')}`;
          damageEnemy(i, 40, false);
          handlePlayerDamage(`COLLIDED WITH ${e.kind.toUpperCase()} (${waveTag})`, 'KEEP SPACE OR TRIGGER HANABI BURST');
          break;
        }
      }
    }

    vfx.update(dt, striker.player, (orb) => {
      scoreSystem.addScore(orb.value, false);
      striker.addBurstCharge(orb.burstCharge);
      audio.playPickup(scoreSystem.state.chain);
    });
  }

  // Deterministic real-engine scenario builder for the 4 showcase screenshots
  function stageShowcaseShot(shotId) {
    state.enemies.length = 0;
    state.playerBullets.length = 0;
    state.enemyBullets.length = 0;
    state.boss = null;
    vfx.clear();
    state.time = 14.5;
    state.mode = 'playing';

    if (shotId === '01_hanabi_chain_action') {
      // HERO SHOT: WAVE 03 LANTERN SWARM + massive golden-crimson Hanabi Burst shredding Dragon & Oni-Masks
      waveDirector.startWave(3);
      scoreSystem.resetRun(false);
      scoreSystem.state.score = 48920;
      scoreSystem.state.hiScore = 108400;
      scoreSystem.state.chain = 8;
      scoreSystem.state.maxChain = 8;
      scoreSystem.state.chainTimer = 3.2;
      scoreSystem.state.lives = 3;
      scoreSystem.state.credits = 2;
      scoreSystem.state.waveReached = 3;

      striker.reset(468, 392);
      striker.player.invulnTimer = 0;
      striker.player.aimAngle = -0.14;
      striker.player.burstCharge = 100;
      for (let k = 0; k < 16; k++) {
        striker.player.leftRibbon.push({ x: 452 - k * 15, y: 374 + Math.sin(k * 0.35) * 9 });
        striker.player.rightRibbon.push({ x: 452 - k * 15, y: 410 - Math.sin(k * 0.35) * 9 });
      }

      // Emerald Paper-Dragon Serpent sweeping upper-right right into the shockwave
      const dragon = createEnemy('dragon', 762, 262, 3, rng);
      dragon.hitFlash = 0;
      dragon.showTag = true;
      dragon.segments = [
        { x: 798, y: 245 },
        { x: 834, y: 266 },
        { x: 866, y: 298 },
        { x: 904, y: 312 },
        { x: 942, y: 292 },
        { x: 978, y: 268 },
      ];
      state.enemies.push(dragon);

      // Bronze Oni-Masks & Lantern Bombers across right flank
      const oni1 = createEnemy('oni', 710, 466, 3, rng);
      oni1.hitFlash = 0;
      const oni2 = createEnemy('oni', 1055, 205, 3, rng);
      oni2.showTag = true;
      const lantern1 = createEnemy('lantern', 895, 478, 3, rng);
      lantern1.chargeGlow = 0.82;
      const lantern2 = createEnemy('lantern', 1085, 392, 3, rng);
      lantern2.chargeGlow = 0.45;
      lantern2.showTag = true;
      state.enemies.push(oni1, oni2, lantern1, lantern2);

      // Glowing spark bolts streaking toward the enemies
      const boltCoords = [
        [540, 368, -0.16], [608, 352, -0.16], [664, 336, -0.16],
        [548, 398, 0.08], [622, 412, 0.12], [585, 315, -0.28],
      ];
      for (const [bx, by, ang] of boltCoords) {
        state.playerBullets.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * 940,
          vy: Math.sin(ang) * 940,
          angle: ang,
          damage: 12,
          radius: 7,
          color: '#ffd166',
          core: '#fffdf2',
          life: 1.0,
          trail: [
            { x: bx, y: by },
            { x: bx - Math.cos(ang) * 26, y: by - Math.sin(ang) * 26 },
            { x: bx - Math.cos(ang) * 54, y: by - Math.sin(ang) * 54 },
            { x: bx - Math.cos(ang) * 82, y: by - Math.sin(ang) * 82 },
          ],
        });
      }

      // Enemy ember orbs outside shockwave perimeter
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8 + 0.25;
        state.enemyBullets.push({
          x: 895 + Math.cos(ang) * 68,
          y: 478 + Math.sin(ang) * 68,
          vx: Math.cos(ang) * 200,
          vy: Math.sin(ang) * 200,
          radius: 7,
          color: '#ff6b4a',
          rim: '#140d1b',
          core: '#fff7d6',
          shape: 'orb',
          life: 3,
        });
      }

      // Unleash massive Hanabi Burst shockwave ring + secondary dragon-shred blooms
      vfx.spawnHanabiBurst(468, 392, 315, 'crimsonGold');
      vfx.spawnFireworkBloom(695, 290, { palette: 'emeraldGold', radius: 135, sparks: 46, petals: 24, heavy: true });
      vfx.spawnFireworkBloom(660, 462, { palette: 'crimsonGold', radius: 118, sparks: 34, petals: 20 });
      vfx.spawnPickups(650, 355, 6, 'mixed');
      // Advance VFX 13 deterministic frames so starburst rays expand outward around the Crane silhouette
      for (let step = 0; step < 13; step++) {
        vfx.update(STEP, striker.player, null);
      }
      vfx.triggerSpeedlines(468, 392, 0.72, '#ffd166');
      vfx.spawnPopup(722, 146, '+1,200 · ×8 CHAIN!', { color: '#ffd166', scale: 1.28, life: 1.0 });
      vfx.spawnPopup(468, 250, 'HANABI BURST!', { color: '#ff9f43', scale: 1.08, life: 1.0 });
      vfx.spawnCombatPop(770, 418, 'CRIT -420', '#ffdd57', 0.96);
      vfx.spawnCombatPop(432, 462, 'GRAZE +50', '#72f3ff', 0.88);
      vfx.screen.shakeX = 0;
      vfx.screen.shakeY = 0;
      vfx.screen.flashAlpha = 0.04;
      return;
    }

    if (shotId === '02_wave_boss_showdown') {
      // GIANT BOSS SPECTACLE: WAVE 05 BOSS: RAIJIN + cyan-gold spiral curtain + counter-beam
      waveDirector.startWave(5);
      scoreSystem.resetRun(false);
      scoreSystem.state.score = 64380;
      scoreSystem.state.hiScore = 108400;
      scoreSystem.state.chain = 6;
      scoreSystem.state.maxChain = 8;
      scoreSystem.state.chainTimer = 3.0;
      scoreSystem.state.lives = 3;
      scoreSystem.state.credits = 2;
      scoreSystem.state.waveReached = 5;

      const boss = createRaijinBoss(5);
      boss.entering = false;
      boss.x = 936;
      boss.y = 304;
      boss.targetX = 936;
      boss.targetY = 304;
      boss.hp = Math.round(boss.maxHp * 0.62);
      boss.phase = 2;
      boss.drumAngle = 0.42;
      boss.hitFlash = 0;
      boss.telegraphTimer = 0.35;
      boss.telegraphAngles = [Math.PI - 0.34, Math.PI, Math.PI + 0.34];
      state.boss = boss;

      striker.reset(268, 452);
      striker.player.invulnTimer = 0;
      striker.player.aimAngle = Math.atan2(boss.y - 452, boss.x - 268);
      striker.player.beamActive = true;
      striker.player.beamPower = 1;
      striker.player.burstCharge = 82;
      for (let k = 0; k < 16; k++) {
        striker.player.leftRibbon.push({ x: 252 - k * 14, y: 438 + Math.sin(k * 0.4) * 14 });
        striker.player.rightRibbon.push({ x: 252 - k * 14, y: 472 + Math.sin(k * 0.4) * 14 });
      }

      // Step boss curtain forward deterministically so spiral arms form a mesmerizing geometric pattern
      for (let step = 0; step < 96; step++) {
        updateRaijinBoss(boss, STEP, striker.player, state.enemyBullets, vfx, null);
        for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
          const b = state.enemyBullets[i];
          b.x += b.vx * STEP;
          b.y += b.vy * STEP;
          // Keep clean weaving lane right around the player
          if (Math.hypot(b.x - striker.player.x, b.y - striker.player.y) < 76) {
            state.enemyBullets.splice(i, 1);
          }
        }
      }
      boss.x = 936;
      boss.y = 304;
      boss.telegraphTimer = 0.25;
      boss.telegraphAngles = [Math.PI - 0.36, Math.PI + 0.04, Math.PI + 0.4];

      // Add crisp player volley alongside the blazing counter-beam
      const aim = striker.player.aimAngle;
      for (let k = 0; k < 5; k++) {
        const dist = 110 + k * 105;
        for (const spread of [-0.12, 0.12]) {
          const ang = aim + spread;
          const bx = striker.player.x + Math.cos(ang) * dist;
          const by = striker.player.y + Math.sin(ang) * dist;
          state.playerBullets.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * 950,
            vy: Math.sin(ang) * 950,
            angle: ang,
            damage: 12,
            radius: 7,
            color: '#ffd166',
            core: '#ffffff',
            life: 1,
            trail: [
              { x: bx, y: by },
              { x: bx - Math.cos(ang) * 32, y: by - Math.sin(ang) * 32 },
              { x: bx - Math.cos(ang) * 62, y: by - Math.sin(ang) * 62 },
            ],
          });
        }
      }

      // Impact sparks & bloom on Raijin's core where counter-beam strikes
      vfx.spawnFireworkBloom(boss.x - 42, boss.y + 12, { palette: 'cyanGold', radius: 118, sparks: 34, petals: 16 });
      for (let step = 0; step < 6; step++) vfx.update(STEP, striker.player, null);
      vfx.spawnPopup(boss.x - 165, boss.y - 168, 'CORE BREAK · +2,400', { color: '#72f3ff', scale: 1.15, life: 1.0 });
      vfx.spawnCombatPop(boss.x - 196, boss.y - 56, 'WEAK SPOT ×3', '#ffd166', 0.94);
      vfx.spawnCombatPop(336, 396, 'GRAZE +50', '#72f3ff', 0.88);
      vfx.screen.shakeX = 0;
      vfx.screen.shakeY = 0;
      vfx.screen.flashAlpha = 0;
      return;
    }

    if (shotId === '03_fever_overdrive_wave') {
      // HIGH-MULTIPLIER FEVER CLEAR: WAVE 07 CRIMSON FEVER, SCORE 084,650, x12 FEVER!, dual blooms, magnet pickups
      waveDirector.startWave(7);
      scoreSystem.resetRun(false);
      scoreSystem.state.score = 84650;
      scoreSystem.state.hiScore = 108400;
      scoreSystem.state.chain = 12;
      scoreSystem.state.maxChain = 12;
      scoreSystem.state.chainTimer = 3.5;
      scoreSystem.state.feverActive = true;
      scoreSystem.state.lives = 3;
      scoreSystem.state.credits = 2;
      scoreSystem.state.waveReached = 7;

      striker.reset(390, 392);
      striker.player.invulnTimer = 0;
      striker.player.aimAngle = -0.08;
      striker.player.burstCharge = 92;
      for (let k = 0; k < 16; k++) {
        striker.player.leftRibbon.push({ x: 374 - k * 15, y: 374 + Math.cos(k * 0.35) * 11 });
        striker.player.rightRibbon.push({ x: 374 - k * 15, y: 410 - Math.cos(k * 0.35) * 11 });
      }

      // Late-wave Crimson Fever enemies: Kitsune Strikers, Lantern Bombers & Oni
      const kit1 = createEnemy('kitsune', 1020, 198, 7, rng);
      kit1.showTag = true;
      const kit2 = createEnemy('kitsune', 1095, 462, 7, rng);
      const lant1 = createEnemy('lantern', 964, 342, 7, rng);
      lant1.chargeGlow = 0.78;
      lant1.showTag = true;
      const oni1 = createEnemy('oni', 1142, 304, 7, rng);
      oni1.showTag = true;
      state.enemies.push(kit1, kit2, lant1, oni1);

      // Blazing Fever 6-stream spark fan
      for (const offset of [-0.24, -0.14, -0.05, 0.05, 0.14, 0.24]) {
        const ang = striker.player.aimAngle + offset;
        for (const dist of [85, 195]) {
          const bx = striker.player.x + Math.cos(ang) * dist;
          const by = striker.player.y + Math.sin(ang) * dist;
          state.playerBullets.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * 980,
            vy: Math.sin(ang) * 980,
            angle: ang,
            damage: 15,
            radius: 7,
            color: Math.abs(offset) > 0.16 ? '#5ef2e6' : '#ffd166',
            core: '#ffffff',
            life: 1.0,
            trail: [
              { x: bx, y: by },
              { x: bx - Math.cos(ang) * 34, y: by - Math.sin(ang) * 34 },
              { x: bx - Math.cos(ang) * 68, y: by - Math.sin(ang) * 68 },
            ],
          });
        }
      }

      // Dual massive glowing firework explosions
      vfx.spawnFireworkBloom(742, 232, { palette: 'feverBlaze', radius: 175, sparks: 68, petals: 36, heavy: true });
      vfx.spawnFireworkBloom(825, 486, { palette: 'cyanGold', radius: 156, sparks: 58, petals: 32, heavy: true });
      vfx.spawnFireworkBloom(615, 365, { palette: 'crimsonGold', radius: 118, sparks: 36, petals: 22 });

      // 18 high-contrast teal & gold energy pickups magnetizing cleanly toward the player
      const pickupAnchors = [
        [695, 250], [728, 286], [652, 275], [610, 310], [562, 338], [520, 362],
        [780, 465], [735, 442], [685, 428], [625, 430], [568, 418], [516, 408],
        [662, 355], [595, 375], [538, 382], [755, 342], [698, 382], [635, 224],
      ];
      pickupAnchors.forEach(([px, py], idx) => {
        const isTeal = idx % 2 === 0;
        const dx = striker.player.x - px;
        const dy = striker.player.y - py;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist;
        const ny = dy / dist;
        vfx.pickups.push({
          x: px,
          y: py,
          vx: nx * 360,
          vy: ny * 360,
          kind: isTeal ? 'teal' : 'gold',
          value: 250,
          burstCharge: 5,
          magnetized: true,
          age: idx * 0.2,
          life: 6,
          trail: [
            { x: px, y: py },
            { x: px - nx * 16, y: py - ny * 16 },
            { x: px - nx * 34, y: py - ny * 34 },
            { x: px - nx * 52, y: py - ny * 52 },
          ],
        });
      });

      for (let step = 0; step < 11; step++) vfx.update(STEP, striker.player, null);
      vfx.triggerSpeedlines(742, 350, 0.65, '#ff8c42');
      vfx.spawnPopup(748, 102, '+3,600 · ×12 FEVER!', { color: '#72f3ff', scale: 1.32, life: 1.0 });
      vfx.spawnPopup(842, 412, 'CHAIN OVERDRIVE!', { color: '#ffd166', scale: 1.08, life: 1.0 });
      vfx.spawnCombatPop(604, 216, 'CRIT -540', '#ffdd57', 0.94);
      vfx.spawnCombatPop(416, 458, 'GRAZE +50', '#72f3ff', 0.88);
      vfx.screen.shakeX = 0;
      vfx.screen.shakeY = 0;
      vfx.screen.flashAlpha = 0.05;
      return;
    }

    if (shotId === '04_game_over_final_score') {
      // MANDATORY GAME OVER + FINAL SCORE: Enriched v2 Autopsy & Run Graph over glowing frozen battleground
      waveDirector.startWave(8);
      scoreSystem.resetRun(false);
      scoreSystem.state.score = 92480;
      scoreSystem.state.hiScore = 108400;
      scoreSystem.state.chain = 1;
      scoreSystem.state.maxChain = 12;
      scoreSystem.state.lives = 0;
      scoreSystem.state.credits = 2;
      scoreSystem.state.waveReached = 8;
      scoreSystem.state.currentWave = 8;
      scoreSystem.state.grazeCount = 34;
      scoreSystem.state.bossesSlain = 1;
      scoreSystem.state.kills = 148;
      scoreSystem.state.waveScores = [4200, 6800, 9400, 11200, 18600, 12900, 16800, 12580];
      scoreSystem.setCauseOfDeath('CLIPPED BY RAIJIN THUNDER ARC (WAVE 08)', 'DASH THROUGH CYAN GAPS');
      striker.player.alive = false;
      striker.player.burstCharge = 68;
      state.mode = 'gameover';

      // Glowing frozen battleground visible across the left ~48% of the viewport
      const dragon = createEnemy('dragon', 382, 232, 8, rng);
      dragon.segments = [
        { x: 418, y: 218 },
        { x: 454, y: 240 },
        { x: 486, y: 266 },
        { x: 522, y: 278 },
        { x: 558, y: 260 },
      ];
      const lantern = createEnemy('lantern', 214, 466, 8, rng);
      lantern.chargeGlow = 0.72;
      const oni = createEnemy('oni', 476, 438, 8, rng);
      state.enemies.push(dragon, lantern, oni);

      // Radiant lingering fireworks & wreck sparks on the moonlit battleground
      vfx.spawnFireworkBloom(312, 345, { palette: 'crimsonGold', radius: 170, sparks: 52, petals: 26, heavy: true });
      vfx.spawnFireworkBloom(485, 198, { palette: 'cyanGold', radius: 132, sparks: 36, petals: 18 });
      vfx.spawnFireworkBloom(190, 278, { palette: 'feverBlaze', radius: 118, sparks: 28, petals: 16 });
      for (let step = 0; step < 12; step++) vfx.update(STEP, null, null);
      vfx.screen.shakeX = 0;
      vfx.screen.shakeY = 0;
      vfx.screen.flashAlpha = 0;
      vfx.screen.speedlineAlpha = 0;
      return;
    }
  }

  // Keyboard & Mouse bindings
  function handleKeyDown(ev) {
    audio.unlock();
    const code = ev.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      ev.preventDefault();
    }
    if (code === 'KeyW' || code === 'ArrowUp') input.up = true;
    if (code === 'KeyS' || code === 'ArrowDown') input.down = true;
    if (code === 'KeyA' || code === 'ArrowLeft') input.left = true;
    if (code === 'KeyD' || code === 'ArrowRight') input.right = true;
    if (code === 'KeyZ' || code === 'KeyJ') input.fire = true;
    if (code === 'Space') {
      if (state.mode === 'playing') input.burstPressed = true;
    }
    if (code === 'ShiftLeft' || code === 'ShiftRight') {
      if (state.mode === 'playing') input.dashPressed = true;
    }
    if (code === 'KeyP') {
      if (state.mode === 'playing') state.paused = !state.paused;
    }
    if (code === 'KeyR') {
      if (state.mode === 'playing' || state.mode === 'gameover') startNewRun(false);
    }
    if (code === 'KeyC') {
      if (state.mode === 'gameover') {
        scoreSystem.insertCredit();
        continueWithCredit();
      } else {
        scoreSystem.insertCredit();
        audio.playCredit();
      }
    }
    if (code === 'Enter') {
      if (state.mode === 'title' || state.mode === 'gameover') {
        startNewRun(false);
      }
    }
    if (code === 'KeyM') {
      audio.setMuted(!audio.isMuted());
    }
  }

  function handleKeyUp(ev) {
    const code = ev.code;
    if (code === 'KeyW' || code === 'ArrowUp') input.up = false;
    if (code === 'KeyS' || code === 'ArrowDown') input.down = false;
    if (code === 'KeyA' || code === 'ArrowLeft') input.left = false;
    if (code === 'KeyD' || code === 'ArrowRight') input.right = false;
    if (code === 'KeyZ' || code === 'KeyJ') input.fire = false;
  }

  function mapCanvasCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * W,
      y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * H,
    };
  }

  canvas.addEventListener('mousemove', (ev) => {
    const pos = mapCanvasCoords(ev);
    input.mouseX = pos.x;
    input.mouseY = pos.y;
    input.mouseActive = true;
  });

  canvas.addEventListener('mousedown', (ev) => {
    audio.unlock();
    const pos = mapCanvasCoords(ev);
    input.mouseX = pos.x;
    input.mouseY = pos.y;
    input.mouseActive = true;
    if (state.mode === 'title' || state.mode === 'gameover') {
      startNewRun(false);
      return;
    }
    if (ev.button === 2) {
      input.burstPressed = true;
    } else {
      input.mouseDown = true;
    }
  });

  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  function render() {
    ctx.clearRect(0, 0, W, H);
    renderer.renderFrame(ctx, state);
    drawArcadeHud(ctx, state);
  }

  // Expose deterministic inspection API for playtesting & verification
  globalThis.HANABI_GAME = {
    state,
    startNewRun,
    continueWithCredit,
    stageShowcaseShot,
    executeHanabiBurst,
    stepFrames(count = 1) {
      for (let i = 0; i < count; i++) updateStep(STEP);
      render();
    },
    render,
  };

  if (shotParam) {
    stageShowcaseShot(shotParam);
    render();
    globalThis.__HANABI_SHOT_READY__ = shotParam;
    return;
  }

  // Live 60Hz fixed-timestep game loop
  let lastTs = performance.now();
  let accumulator = 0;
  function frameLoop(now) {
    const delta = Math.min(0.1, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    accumulator += delta;
    while (accumulator >= STEP) {
      updateStep(STEP);
      accumulator -= STEP;
    }
    render();
    requestAnimationFrame(frameLoop);
  }

  render();
  requestAnimationFrame(frameLoop);
}

bootHanabiStrike();
