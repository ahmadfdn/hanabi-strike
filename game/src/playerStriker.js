// Origami Crane Sky-Striker player entity: 60Hz keyboard/mouse flight, dual spark cannons,
// counter-beam overdrive, wingtip thruster ribbons, and rechargeable Hanabi Burst shockwave.

export const PLAYFIELD = {
  width: 1280,
  height: 720,
  minX: 46,
  maxX: 1234,
  minY: 74,
  maxY: 640,
};

export function createPlayerStriker() {
  const player = {
    x: 240,
    y: 380,
    vx: 0,
    vy: 0,
    aimAngle: 0,
    bank: 0,
    wingPhase: 0,
    radius: 15,
    alive: true,
    invulnTimer: 0,
    fireCooldown: 0,
    burstCharge: 100,
    maxBurstCharge: 100,
    burstActiveTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    beamActive: false,
    beamPower: 0,
    muzzleFlash: 0,
    leftRibbon: [],
    rightRibbon: [],
  };

  function reset(x = 240, y = 380) {
    player.x = x;
    player.y = y;
    player.vx = 0;
    player.vy = 0;
    player.aimAngle = 0;
    player.bank = 0;
    player.wingPhase = 0;
    player.alive = true;
    player.invulnTimer = 1.6;
    player.fireCooldown = 0;
    player.burstCharge = 100;
    player.burstActiveTimer = 0;
    player.dashTimer = 0;
    player.dashCooldown = 0;
    player.beamActive = false;
    player.beamPower = 0;
    player.muzzleFlash = 0;
    player.leftRibbon.length = 0;
    player.rightRibbon.length = 0;
  }

  function addBurstCharge(amount) {
    player.burstCharge = Math.min(player.maxBurstCharge, player.burstCharge + amount);
  }

  function canBurst() {
    return player.alive && player.burstCharge >= player.maxBurstCharge && player.burstActiveTimer <= 0;
  }

  function triggerBurst() {
    if (!canBurst()) return false;
    player.burstCharge = 0;
    player.burstActiveTimer = 0.52;
    player.invulnTimer = Math.max(player.invulnTimer, 0.85);
    return true;
  }

  function triggerGrazeDash(input) {
    if (!player.alive || player.dashCooldown > 0) return false;
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.aimAngle);
      dy = Math.sin(player.aimAngle);
    } else {
      const mag = Math.hypot(dx, dy) || 1;
      dx /= mag;
      dy /= mag;
    }
    player.vx = dx * 860;
    player.vy = dy * 860;
    player.dashTimer = 0.2;
    player.dashCooldown = 0.95;
    player.invulnTimer = Math.max(player.invulnTimer, 0.24);
    return true;
  }

  function update(dt, input, playerBullets, scoreState, audio) {
    if (!player.alive) return;

    player.wingPhase += dt * 7.5;
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    player.fireCooldown = Math.max(0, player.fireCooldown - dt);
    player.burstActiveTimer = Math.max(0, player.burstActiveTimer - dt);
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.muzzleFlash = Math.max(0, player.muzzleFlash - dt * 9);

    // Passive slow Hanabi recharge so players can always recover momentum
    player.burstCharge = Math.min(player.maxBurstCharge, player.burstCharge + dt * 5.2);

    // Responsive arcade 8-way flight velocity
    let moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (moveX !== 0 && moveY !== 0) {
      const inv = 0.70710678;
      moveX *= inv;
      moveY *= inv;
    }

    const maxSpeed = scoreState.feverActive ? 495 : 450;
    const accel = player.dashTimer > 0 ? 4.5 : 18;
    player.vx += (moveX * maxSpeed - player.vx) * Math.min(1, accel * dt);
    player.vy += (moveY * maxSpeed - player.vy) * Math.min(1, accel * dt);

    player.x = Math.max(PLAYFIELD.minX, Math.min(PLAYFIELD.maxX, player.x + player.vx * dt));
    player.y = Math.max(PLAYFIELD.minY, Math.min(PLAYFIELD.maxY, player.y + player.vy * dt));

    // Smooth visual banking based on vertical flight
    const targetBank = Math.max(-0.38, Math.min(0.38, player.vy / 580));
    player.bank += (targetBank - player.bank) * Math.min(1, 14 * dt);

    // Aim toward mouse cursor when mouse moved, else crisp forward aim
    if (input.mouseActive) {
      const dx = input.mouseX - player.x;
      const dy = input.mouseY - player.y;
      if (dx * dx + dy * dy > 36) {
        player.aimAngle = Math.atan2(dy, dx);
      }
    } else {
      player.aimAngle += (0 - player.aimAngle) * Math.min(1, 10 * dt);
    }

    // Record glowing wingtip thruster ribbons
    const cos = Math.cos(player.aimAngle);
    const sin = Math.sin(player.aimAngle);
    const wingBack = -18;
    const wingSpread = 21;
    const lx = player.x + cos * wingBack - sin * wingSpread;
    const ly = player.y + sin * wingBack + cos * wingSpread;
    const rx = player.x + cos * wingBack + sin * wingSpread;
    const ry = player.y + sin * wingBack - cos * wingSpread;
    player.leftRibbon.unshift({ x: lx, y: ly });
    player.rightRibbon.unshift({ x: rx, y: ry });
    if (player.leftRibbon.length > 18) player.leftRibbon.pop();
    if (player.rightRibbon.length > 18) player.rightRibbon.pop();

    // Primary fire: dual golden-vermilion spark cannons (scales with chain & fever)
    const firing = input.fire || input.mouseDown;
    player.beamActive = Boolean(firing && (scoreState.chain >= 6 || input.forceBeam));
    player.beamPower += ((player.beamActive ? 1 : 0) - player.beamPower) * Math.min(1, 12 * dt);

    if (firing && player.fireCooldown <= 0) {
      const chain = scoreState.chain;
      const cadence = scoreState.feverActive ? 0.085 : chain >= 5 ? 0.1 : 0.115;
      player.fireCooldown = cadence;
      player.muzzleFlash = 1;

      const speed = 980;
      const noseX = player.x + cos * 24;
      const noseY = player.y + sin * 24;
      const perpX = -sin;
      const perpY = cos;

      // Dual wing-mounted vermilion-gold spark bolts
      for (const side of [-1, 1]) {
        const sx = noseX + perpX * (side * 10);
        const sy = noseY + perpY * (side * 10);
        playerBullets.push({
          x: sx,
          y: sy,
          vx: cos * speed,
          vy: sin * speed,
          angle: player.aimAngle,
          damage: scoreState.feverActive ? 15 : 12,
          radius: 7,
          color: side < 0 ? '#ffd166' : '#ff5e5b',
          core: '#fff9e6',
          life: 1.4,
          trail: [{ x: sx, y: sy }],
        });
      }

      // At Chain x4+, add angled festival fan sparks
      if (chain >= 4) {
        const fanOffsets = scoreState.feverActive ? [-0.14, 0.14, -0.26, 0.26] : [-0.15, 0.15];
        for (const offset of fanOffsets) {
          const ang = player.aimAngle + offset;
          playerBullets.push({
            x: noseX,
            y: noseY,
            vx: Math.cos(ang) * (speed * 0.94),
            vy: Math.sin(ang) * (speed * 0.94),
            angle: ang,
            damage: 9,
            radius: 6,
            color: scoreState.feverActive ? '#5ef2e6' : '#ff9f43',
            core: '#ffffff',
            life: 1.25,
            trail: [{ x: noseX, y: noseY }],
          });
        }
      }

      if (audio) audio.playShot(chain);
    }
  }

  return {
    player,
    reset,
    addBurstCharge,
    canBurst,
    triggerBurst,
    triggerGrazeDash,
    update,
  };
}
