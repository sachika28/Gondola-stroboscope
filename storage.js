/**
 * Persistent save data using localStorage for Cable-Sheave Stroboscope.
 */
(function (global) {
  const STORAGE_KEY = "cable_sheave_stroboscope_save_v1";
  const TOTAL_LEVELS = 10;

  function createDefaultSave() {
    return {
      unlockedLevel: 1,
      highScores: {},
      stars: {},
      championUnlocked: false,
      soundEnabled: true
    };
  }

  class GameStorage {
    constructor() {
      this.data = this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultSave();
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.min(TOTAL_LEVELS, Math.max(1, Number(parsed.unlockedLevel) || 1)),
          highScores: parsed.highScores && typeof parsed.highScores === "object" ? parsed.highScores : {},
          stars: parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {},
          championUnlocked: Boolean(parsed.championUnlocked),
          soundEnabled: parsed.soundEnabled !== false
        };
      } catch (_err) {
        return createDefaultSave();
      }
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (_err) {
        // Ignore storage errors in restricted environments
      }
    }

    isLevelUnlocked(levelId) {
      return levelId <= this.data.unlockedLevel;
    }

    getUnlockedLevel() {
      return this.data.unlockedLevel;
    }

    getLevelHighScore(levelId) {
      return Number(this.data.highScores[levelId]) || 0;
    }

    getLevelStars(levelId) {
      return Number(this.data.stars[levelId]) || 0;
    }

    recordLevelWin(levelId, score, starsEarned) {
      if (score > this.getLevelHighScore(levelId)) {
        this.data.highScores[levelId] = score;
      }
      if (starsEarned > this.getLevelStars(levelId)) {
        this.data.stars[levelId] = starsEarned;
      }
      if (levelId >= this.data.unlockedLevel && levelId < TOTAL_LEVELS) {
        this.data.unlockedLevel = levelId + 1;
      }
      if (levelId === TOTAL_LEVELS) {
        this.data.championUnlocked = true;
      }
      this.save();
    }

    getCampaignHighScore() {
      let sum = 0;
      for (let i = 1; i <= TOTAL_LEVELS; i++) {
        sum += this.getLevelHighScore(i);
      }
      return sum;
    }

    getTotalStars() {
      let sum = 0;
      for (let i = 1; i <= TOTAL_LEVELS; i++) {
        sum += this.getLevelStars(i);
      }
      return sum;
    }

    getClearedCount() {
      let count = 0;
      for (let i = 1; i <= TOTAL_LEVELS; i++) {
        if (this.getLevelStars(i) > 0) count++;
      }
      return count;
    }

    isChampionUnlocked() {
      return this.data.championUnlocked;
    }

    isSoundEnabled() {
      return this.data.soundEnabled;
    }

    setSoundEnabled(enabled) {
      this.data.soundEnabled = Boolean(enabled);
      this.save();
    }
  }

  global.CSSG = global.CSSG || {};
  global.CSSG.TOTAL_LEVELS = TOTAL_LEVELS;
  global.CSSG.Storage = new GameStorage();
})(window);
