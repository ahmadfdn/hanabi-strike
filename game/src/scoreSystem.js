// Arcade score, chain multiplier, Fever overdrive, lives, credits, and high-score table.

const DEFAULT_HIGH_SCORES = [
  { tag: 'KZM', score: 108400, wave: 9 },
  { tag: 'HNB', score: 74200, wave: 7 },
  { tag: 'RKU', score: 58900, wave: 6 },
  { tag: 'TKO', score: 41600, wave: 5 },
  { tag: 'SRU', score: 29800, wave: 4 },
];

export function formatScore(value) {
  const clamped = Math.max(0, Math.floor(value));
  const raw = String(clamped).padStart(6, '0');
  return raw.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function createScoreSystem() {
  const state = {
    score: 0,
    hiScore: 72400,
    chain: 1,
    maxChain: 1,
    chainTimer: 0,
    chainDuration: 3.8,
    feverActive: false,
    lives: 3,
    maxLives: 4,
    credits: 2,
    waveReached: 1,
    nextExtraLifeScore: 50000,
    kills: 0,
    highScores: DEFAULT_HIGH_SCORES.map((row) => ({ ...row })),
  };

  function resetRun(keepCredits = false) {
    state.score = 0;
    state.chain = 1;
    state.maxChain = 1;
    state.chainTimer = 0;
    state.feverActive = false;
    state.lives = 3;
    if (!keepCredits) {
      state.credits = 2;
    }
    state.waveReached = 1;
    state.nextExtraLifeScore = 50000;
    state.kills = 0;
  }

  function addScore(basePoints, incrementChain = false) {
    if (incrementChain) {
      state.chain = Math.min(16, state.chain + 1);
      state.maxChain = Math.max(state.maxChain, state.chain);
      state.chainTimer = state.chainDuration;
      state.feverActive = state.chain >= 10;
    } else if (state.chain > 1) {
      state.chainTimer = Math.min(state.chainDuration, state.chainTimer + 0.45);
    }

    const feverBonus = state.feverActive ? 1.25 : 1;
    const awarded = Math.round(basePoints * state.chain * feverBonus);
    state.score += awarded;
    if (state.score > state.hiScore) {
      state.hiScore = state.score;
    }

    let grantedLife = false;
    if (state.score >= state.nextExtraLifeScore) {
      state.nextExtraLifeScore += 65000;
      if (state.lives < state.maxLives) {
        state.lives += 1;
        grantedLife = true;
      }
    }
    return { awarded, chain: state.chain, fever: state.feverActive, grantedLife };
  }

  function update(dt) {
    if (state.chain > 1) {
      state.chainTimer -= dt;
      if (state.chainTimer <= 0) {
        state.chain = Math.max(1, state.chain - 1);
        state.chainTimer = state.chain > 1 ? state.chainDuration * 0.45 : 0;
        state.feverActive = state.chain >= 10;
      }
    }
  }

  function loseLife() {
    state.lives = Math.max(0, state.lives - 1);
    state.chain = Math.max(1, Math.floor(state.chain * 0.5));
    state.chainTimer = state.chain > 1 ? state.chainDuration * 0.5 : 0;
    state.feverActive = state.chain >= 10;
    return state.lives;
  }

  function insertCredit() {
    state.credits = Math.min(9, state.credits + 1);
    return state.credits;
  }

  function consumeCreditContinue() {
    if (state.credits <= 0) return false;
    state.credits -= 1;
    state.lives = 3;
    state.chain = 1;
    state.chainTimer = 0;
    state.feverActive = false;
    return true;
  }

  function setWaveReached(waveNumber) {
    state.waveReached = Math.max(state.waveReached, waveNumber);
  }

  function getLeaderboardRows() {
    const merged = [
      ...DEFAULT_HIGH_SCORES.map((row) => ({ ...row, isPlayer: false })),
      { tag: 'YOU', score: state.score, wave: state.waveReached, isPlayer: true },
    ];
    merged.sort((a, b) => b.score - a.score || (a.isPlayer ? -1 : 1));
    return merged.slice(0, 5);
  }

  return {
    state,
    resetRun,
    addScore,
    update,
    loseLife,
    insertCredit,
    consumeCreditContinue,
    setWaveReached,
    getLeaderboardRows,
  };
}
