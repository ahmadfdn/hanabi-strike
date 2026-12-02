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
    hiScore: 108400,
    chain: 1,
    maxChain: 1,
    chainTimer: 0,
    chainDuration: 3.8,
    feverActive: false,
    lives: 3,
    maxLives: 4,
    credits: 2,
    waveReached: 1,
    currentWave: 1,
    nextExtraLifeScore: 50000,
    kills: 0,
    grazeCount: 0,
    bossesSlain: 0,
    waveScores: [0],
    causeOfDeath: null,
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
    state.currentWave = 1;
    state.nextExtraLifeScore = 50000;
    state.kills = 0;
    state.grazeCount = 0;
    state.bossesSlain = 0;
    state.waveScores = [0];
    state.causeOfDeath = null;
  }

  function recordWaveDelta(points) {
    const idx = Math.max(0, state.currentWave - 1);
    while (state.waveScores.length <= idx) {
      state.waveScores.push(0);
    }
    state.waveScores[idx] += points;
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
    recordWaveDelta(awarded);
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

  function recordGraze(bonus = 50) {
    state.grazeCount += 1;
    state.score += bonus;
    recordWaveDelta(bonus);
    if (state.score > state.hiScore) {
      state.hiScore = state.score;
    }
    if (state.chain > 1) {
      state.chainTimer = Math.min(state.chainDuration, state.chainTimer + 0.3);
    }
    return bonus;
  }

  function recordBossKill() {
    state.bossesSlain += 1;
  }

  function setCauseOfDeath(label, tip) {
    state.causeOfDeath = { label, tip };
  }

  function getRank() {
    if (state.score >= 105000) return 'S';
    if (state.score >= 75000) return 'A';
    if (state.score >= 45000) return 'B';
    return 'C';
  }

  function getRunMedals() {
    const medals = [];
    if (state.maxChain >= 10) {
      medals.push({ icon: '★', label: `×${state.maxChain} FEVER`, accent: '#ff8c42' });
    } else {
      medals.push({ icon: '★', label: `×${state.maxChain} CHAIN`, accent: '#ffd166' });
    }
    if (state.bossesSlain >= 1 || state.waveReached >= 6) {
      medals.push({ icon: '⚡', label: 'RAIJIN SLAYER', accent: '#72f3ff' });
    } else {
      medals.push({ icon: '⚡', label: `WAVE ${String(state.waveReached).padStart(2, '0')} ACE`, accent: '#72f3ff' });
    }
    if (state.grazeCount >= 12) {
      medals.push({ icon: '✦', label: 'GRAZE MASTER', accent: '#ffd166' });
    } else {
      medals.push({ icon: '✦', label: `${state.kills} KILLS`, accent: '#52e3a8' });
    }
    return medals;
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
    state.currentWave = Math.max(1, waveNumber);
    state.waveReached = Math.max(state.waveReached, waveNumber);
    while (state.waveScores.length < state.waveReached) {
      state.waveScores.push(0);
    }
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
    recordGraze,
    recordBossKill,
    setCauseOfDeath,
    getRank,
    getRunMedals,
    update,
    loseLife,
    insertCredit,
    consumeCreditContinue,
    setWaveReached,
    getLeaderboardRows,
  };
}
