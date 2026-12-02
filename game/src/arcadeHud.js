// Ultra-clean peripheral arcade HUD & floating Game Over cabinet card.
// Keeps >85% of the 1280x720 viewport pure unobstructed Ukiyo-e arcade spectacle.

import { formatScore } from './scoreSystem.js';

const W = 1280;
const H = 720;
const INK = '#140d1b';

function drawMiniCraneIcon(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = active ? INK : 'rgba(255, 232, 210, 0.32)';
  ctx.fillStyle = active ? '#ef233c' : 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-2, -10);
  ctx.lineTo(-10, -12);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 12);
  ctx.lineTo(-2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (active) {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-2, -4.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-2, 4.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawTopBar(ctx, state) {
  const { score, wave, boss } = state;

  // Slim translucent lacquer header ribbon (46px high = ~6% of viewport)
  const barGrad = ctx.createLinearGradient(0, 0, 0, 52);
  barGrad.addColorStop(0, 'rgba(12, 13, 30, 0.82)');
  barGrad.addColorStop(1, 'rgba(12, 13, 30, 0.0)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, W, 52);

  // Thin gold hairline accent at top edge
  ctx.fillStyle = 'rgba(255, 209, 102, 0.48)';
  ctx.fillRect(18, 44, W - 36, 1.2);

  // TOP-LEFT: Bold Gold SCORE
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '800 12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#f5c78e';
  ctx.fillText('SCORE', 24, 24);

  ctx.font = '900 28px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  const scoreText = formatScore(score.score);
  ctx.strokeText(scoreText, 80, 23);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(scoreText, 80, 23);
  ctx.restore();

  // TOP-CENTER: Sleek WAVE Pill Badge
  const waveNumStr = String(wave.waveNumber).padStart(2, '0');
  const waveLabel = `WAVE ${waveNumStr} · ${wave.waveTitle}`;
  ctx.save();
  ctx.font = '800 15px "Trebuchet MS", "Segoe UI", sans-serif';
  const textW = ctx.measureText(waveLabel).width;
  const pillW = Math.max(210, textW + 44);
  const pillX = (W - pillW) * 0.5;
  const pillY = 8;

  ctx.fillStyle = wave.isBossWave ? 'rgba(166, 20, 44, 0.92)' : 'rgba(26, 20, 48, 0.9)';
  ctx.strokeStyle = wave.isBossWave ? '#ffd166' : 'rgba(255, 209, 102, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, 30, 15);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e6';
  ctx.fillText(waveLabel, W * 0.5, pillY + 15.5);
  ctx.restore();

  // TOP-RIGHT: HI-SCORE + Chain / Fever Multiplier Pill
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  const hiText = `HI-SCORE ${formatScore(score.hiScore)}`;
  ctx.font = '800 15px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  const chainRightX = W - 24;
  const chainPillW = score.feverActive ? 132 : 114;
  const hiRightX = chainRightX - chainPillW - 16;
  ctx.strokeText(hiText, hiRightX, 23);
  ctx.fillStyle = '#ffe5b4';
  ctx.fillText(hiText, hiRightX, 23);

  // Chain / Fever Pill
  const chainX = chainRightX - chainPillW;
  const chainY = 8;
  const isFever = score.feverActive;
  ctx.fillStyle = isFever
    ? 'rgba(239, 35, 60, 0.94)'
    : score.chain >= 4
      ? 'rgba(217, 107, 40, 0.92)'
      : 'rgba(34, 28, 62, 0.88)';
  ctx.strokeStyle = isFever ? '#fff3a8' : '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(chainX, chainY, chainPillW, 30, 15);
  ctx.fill();
  ctx.stroke();

  const chainLabel = isFever ? `×${score.chain} FEVER!` : `×${score.chain} CHAIN`;
  ctx.textAlign = 'center';
  ctx.font = '900 15px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = isFever ? '#fffdf2' : '#ffd166';
  ctx.fillText(chainLabel, chainX + chainPillW * 0.5, chainY + 14.5);

  // Thin depleting chain timer bar inside pill bottom
  if (score.chain > 1) {
    const frac = Math.max(0, Math.min(1, score.chainTimer / score.chainDuration));
    ctx.fillStyle = isFever ? '#72f3ff' : '#fff5d6';
    ctx.fillRect(chainX + 14, chainY + 25, (chainPillW - 28) * frac, 2.5);
  }
  ctx.restore();

  // SLEEK BOSS HP BAR (only during Boss showdown)
  if (boss && boss.alive) {
    const barW = 420;
    const barH = 14;
    const bx = W - barW - 36;
    const by = 58;
    const ratio = Math.max(0, Math.min(1, boss.hp / boss.maxHp));

    ctx.save();
    ctx.fillStyle = 'rgba(16, 12, 32, 0.86)';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - 6, by - 22, barW + 12, 42, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '800 12px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`BOSS · ${boss.name}`, bx + 4, by - 9);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#72f3ff';
    ctx.fillText(`PHASE ${boss.phase}/3 · ${Math.ceil(ratio * 100)}%`, bx + barW - 4, by - 9);

    ctx.fillStyle = 'rgba(42, 16, 36, 0.95)';
    ctx.beginPath();
    ctx.roundRect(bx, by, barW, barH, 7);
    ctx.fill();

    const hpGrad = ctx.createLinearGradient(bx, by, bx + barW, by);
    hpGrad.addColorStop(0, '#ff4d4d');
    hpGrad.addColorStop(0.55, '#ef233c');
    hpGrad.addColorStop(1, '#ffd166');
    ctx.fillStyle = hpGrad;
    ctx.beginPath();
    ctx.roundRect(bx, by, Math.max(8, barW * ratio), barH, 7);
    ctx.fill();
    ctx.restore();
  }
}

function drawBottomLeftCorner(ctx, state) {
  const { score, player, time } = state;
  const x = 18;
  const y = H - 82;
  const w = 258;
  const h = 66;

  ctx.save();
  // Compact dark-lacquer peripheral badge
  ctx.fillStyle = 'rgba(12, 13, 30, 0.78)';
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // Row 1: Crane LIVES icons + CREDITS 02
  ctx.font = '800 11px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#f5c78e';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', x + 12, y + 18);

  for (let i = 0; i < 3; i++) {
    drawMiniCraneIcon(ctx, x + 64 + i * 26, y + 18, i < score.lives);
  }

  ctx.textAlign = 'right';
  ctx.font = '800 12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`CREDITS ${String(score.credits).padStart(2, '0')}`, x + w - 12, y + 18);

  // Row 2: Compact HANABI BURST charge bar
  const barX = x + 12;
  const barY = y + 40;
  const barW = w - 24;
  const barH = 14;
  const ratio = player ? Math.max(0, Math.min(1, player.burstCharge / player.maxBurstCharge)) : 0;
  const ready = ratio >= 0.999;

  ctx.fillStyle = 'rgba(32, 22, 54, 0.92)';
  ctx.strokeStyle = ready ? '#fff3a8' : 'rgba(255, 209, 102, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 7);
  ctx.fill();
  ctx.stroke();

  if (ratio > 0.02) {
    const g = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    g.addColorStop(0, '#ef233c');
    g.addColorStop(0.55, '#ff8c42');
    g.addColorStop(1, ready ? '#fff9d6' : '#ffd166');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(barX + 1.5, barY + 1.5, (barW - 3) * ratio, barH - 3, 5.5);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.font = '900 10px "Trebuchet MS", "Segoe UI", sans-serif';
  const pulseAlpha = ready ? 0.8 + 0.2 * Math.sin(time * 9) : 0.92;
  ctx.fillStyle = ready ? `rgba(20, 13, 27, ${pulseAlpha.toFixed(2)})` : '#fff6e4';
  ctx.fillText(ready ? 'HANABI BURST READY [SPACE]' : 'HANABI BURST', barX + barW * 0.5, barY + 7.5);
  ctx.restore();
}

function drawTitleOverlay(ctx, state) {
  const pulse = 0.85 + 0.15 * Math.sin(state.time * 4.5);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Emblem crest backing
  ctx.fillStyle = 'rgba(14, 13, 34, 0.72)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 300, 188, 600, 290, 22);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 14px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#ff9f5a';
  ctx.fillText('UKIYOE NIGHT FESTIVAL ARCADE', W * 0.5, 226);

  ctx.font = '900 62px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.strokeText('HANABI STRIKE', W * 0.5, 286);
  const titleGrad = ctx.createLinearGradient(0, 248, 0, 322);
  titleGrad.addColorStop(0, '#fff7d6');
  titleGrad.addColorStop(0.55, '#ffd166');
  titleGrad.addColorStop(1, '#ef233c');
  ctx.fillStyle = titleGrad;
  ctx.fillText('HANABI STRIKE', W * 0.5, 286);

  ctx.font = '700 16px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#ffe5c4';
  ctx.fillText('Ignite the festival sky · Chain fireworks · Defeat Raijin Thunder-Drum', W * 0.5, 342);

  // Launch CTA button
  ctx.fillStyle = `rgba(239, 35, 60, ${pulse.toFixed(2)})`;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 185, 378, 370, 44, 22);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 18px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#fffdf5';
  ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', W * 0.5, 400);

  ctx.font = '700 13px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#d9c8e8';
  ctx.fillText('WASD / ARROWS MOVE  ·  MOUSE AIM & FIRE  ·  SPACE HANABI BURST  ·  C INSERT CREDIT', W * 0.5, 448);
  ctx.restore();
}

function drawGameOverCard(ctx, state) {
  const { score, scoreSystem } = state;
  // Floating stylish arcade cabinet card (~42% width = 540px, positioned center-right)
  const cardW = 540;
  const cardH = 528;
  const cardX = 678;
  const cardY = 98;

  ctx.save();
  // Subtle dramatic vignette leaving left glowing battleground vibrant & visible
  const vig = ctx.createLinearGradient(0, 0, W, 0);
  vig.addColorStop(0, 'rgba(10, 10, 24, 0.14)');
  vig.addColorStop(0.55, 'rgba(10, 10, 24, 0.34)');
  vig.addColorStop(1, 'rgba(10, 10, 24, 0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Drop shadow & ornate dark lacquer cabinet card
  ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  const bg = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  bg.addColorStop(0, 'rgba(20, 16, 44, 0.95)');
  bg.addColorStop(1, 'rgba(12, 11, 28, 0.96)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Gold outer frame & inner crimson trim
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 20);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(239, 35, 60, 0.58)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 8, cardY + 8, cardW - 16, cardH - 16, 14);
  ctx.stroke();

  // Vermilion top ribbon accent
  ctx.fillStyle = '#c81d34';
  ctx.beginPath();
  ctx.roundRect(cardX + 18, cardY + 16, cardW - 36, 62, 12);
  ctx.fill();

  const cx = cardX + cardW * 0.5;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Prominent GAME OVER header
  ctx.font = '900 40px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.strokeText('GAME OVER', cx, cardY + 48);
  const goGrad = ctx.createLinearGradient(0, cardY + 26, 0, cardY + 68);
  goGrad.addColorStop(0, '#fff9e6');
  goGrad.addColorStop(1, '#ffd166');
  ctx.fillStyle = goGrad;
  ctx.fillText('GAME OVER', cx, cardY + 48);

  // Prominent FINAL SCORE banner
  ctx.fillStyle = 'rgba(255, 209, 102, 0.1)';
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.48)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cardX + 26, cardY + 94, cardW - 52, 74, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#f5c78e';
  ctx.fillText('HANABI STRIKE · FESTIVAL RUN COMPLETE', cx, cardY + 112);

  ctx.font = '900 35px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  const finalStr = `FINAL SCORE: ${formatScore(score.score)}`;
  ctx.strokeText(finalStr, cx, cardY + 145);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(finalStr, cx, cardY + 145);

  // Two side-by-side stat pills: WAVE REACHED & MAX CHAIN
  const pillY = cardY + 182;
  const pillH = 42;
  const halfW = (cardW - 64) * 0.5;
  const leftPillX = cardX + 26;
  const rightPillX = leftPillX + halfW + 12;

  for (const pill of [
    { x: leftPillX, text: `WAVE REACHED: ${String(score.waveReached).padStart(2, '0')}`, col: '#72f3ff' },
    { x: rightPillX, text: `MAX CHAIN: ×${score.maxChain}`, col: '#ff8c42' },
  ]) {
    ctx.fillStyle = 'rgba(34, 26, 66, 0.9)';
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pill.x, pillY, halfW, pillH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 16px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillStyle = pill.col;
    ctx.fillText(pill.text, pill.x + halfW * 0.5, pillY + pillH * 0.5);
  }

  // Compact 5-row ARCADE HIGH SCORES table
  const tableX = cardX + 26;
  const tableY = cardY + 238;
  const tableW = cardW - 52;
  const tableH = 202;

  ctx.fillStyle = 'rgba(11, 10, 26, 0.85)';
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(tableX, tableY, tableW, tableH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 13px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#f5c78e';
  ctx.fillText('ARCADE HIGH SCORES', cx, tableY + 20);

  const rows = scoreSystem.getLeaderboardRows();
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const ry = tableY + 40 + i * 31;
    if (row.isPlayer) {
      ctx.fillStyle = 'rgba(255, 209, 102, 0.2)';
      ctx.beginPath();
      ctx.roundRect(tableX + 10, ry - 12, tableW - 20, 26, 7);
      ctx.fill();
    }
    ctx.font = row.isPlayer
      ? '900 16px "Trebuchet MS", "Segoe UI", sans-serif'
      : '700 15px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillStyle = row.isPlayer ? '#ffd166' : '#e6dcf5';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}.  ${row.tag}`, tableX + 24, ry + 1);

    ctx.textAlign = 'center';
    ctx.fillStyle = row.isPlayer ? '#72f3ff' : '#a89ac4';
    ctx.fillText(`WAVE ${String(row.wave).padStart(2, '0')}`, cx + 10, ry + 1);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.isPlayer ? '#fff7d6' : '#f2e8ff';
    ctx.fillText(formatScore(row.score), tableX + tableW - 24, ry + 1);
  }

  // Bottom action buttons: PLAY AGAIN [ENTER] & INSERT CREDIT [C]
  const btnY = cardY + 456;
  const btnH = 44;
  const btnW = (cardW - 64) * 0.5;

  // PLAY AGAIN [ENTER]
  ctx.fillStyle = '#ef233c';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(leftPillX, btnY, btnW, btnH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 15px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = '#fffdf5';
  ctx.fillText('PLAY AGAIN [ENTER]', leftPillX + btnW * 0.5, btnY + btnH * 0.5);

  // INSERT CREDIT [C]
  ctx.fillStyle = 'rgba(34, 28, 68, 0.95)';
  ctx.strokeStyle = '#72f3ff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(rightPillX, btnY, btnW, btnH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#72f3ff';
  ctx.fillText('INSERT CREDIT [C]', rightPillX + btnW * 0.5, btnY + btnH * 0.5);

  ctx.restore();
}

export function drawArcadeHud(ctx, state) {
  drawTopBar(ctx, state);
  drawBottomLeftCorner(ctx, state);

  if (state.mode === 'title') {
    drawTitleOverlay(ctx, state);
  } else if (state.mode === 'gameover') {
    drawGameOverCard(ctx, state);
  }
}
