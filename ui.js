/**
 * UI Controller handling all 9 screens, HUD telemetry, keyboard/mouse/touch controls,
 * and level progression rendering.
 */
(function (global) {
  class UIController {
    constructor(canvas) {
      this.canvas = canvas;
      this.engine = null;
      this.activeScreen = "screenMainMenu";
      this.bannerTimer = null;

      this._cacheElements();
      this._bindButtons();
      this._bindKeyboard();
      this._bindTouch();
      this._syncSoundButtons();
      this.refreshMenuSummary();
    }

    attachEngine(engine) {
      this.engine = engine;
      this.canvas.addEventListener("click", (e) => {
        if (this.engine) {
          this.engine.handleCanvasClick(e.clientX, e.clientY);
        }
      });
      window.addEventListener("resize", () => {
        if (this.engine) {
          this.engine.renderer.resize();
        }
      });
    }

    _cacheElements() {
      this.screens = {
        screenMainMenu: document.getElementById("screenMainMenu"),
        screenLevelSelect: document.getElementById("screenLevelSelect"),
        screenInstructions: document.getElementById("screenInstructions"),
        screenPause: document.getElementById("screenPause"),
        screenLevelComplete: document.getElementById("screenLevelComplete"),
        screenGameOver: document.getElementById("screenGameOver"),
        screenVictory: document.getElementById("screenVictory")
      };

      this.hud = document.getElementById("hud");
      this.touchControls = document.getElementById("touchControls");
      this.banner = document.getElementById("gameBanner");
      this.bannerText = document.getElementById("gameBannerText");

      // HUD telemetry
      this.hudLevelNum = document.getElementById("hudLevelNum");
      this.hudLevelName = document.getElementById("hudLevelName");
      this.hudProgressLabel = document.getElementById("hudProgressLabel");
      this.hudProgressPct = document.getElementById("hudProgressPct");
      this.hudProgressFill = document.getElementById("hudProgressFill");
      this.hudGearPips = document.getElementById("hudGearPips");
      this.hudLives = document.getElementById("hudLives");
      this.hudScore = document.getElementById("hudScore");
      this.hudGearStatus = document.getElementById("hudGearStatus");
      this.hudEnergyPct = document.getElementById("hudEnergyPct");
      this.hudEnergyFill = document.getElementById("hudEnergyFill");
      this.hudGravityArrow = document.getElementById("hudGravityArrow");
      this.hudGravityLabel = document.getElementById("hudGravityLabel");
      this.hudGravityCount = document.getElementById("hudGravityCount");
      this.hudWindArrow = document.getElementById("hudWindArrow");
      this.hudWindLabel = document.getElementById("hudWindLabel");
      this.hudWindSpeed = document.getElementById("hudWindSpeed");

      this.btnCycleTarget = document.getElementById("btnCycleTarget");
      this.touchTargetBtn = document.getElementById("touchTargetBtn");

      // Menu & summary
      this.menuHighScore = document.getElementById("menuHighScore");
      this.menuUnlocked = document.getElementById("menuUnlocked");
      this.menuChampion = document.getElementById("menuChampion");
      this.levelGrid = document.getElementById("levelGrid");
      this.lsProgressBadge = document.getElementById("lsProgressBadge");

      // Sound buttons
      this.btnSoundHud = document.getElementById("btnSoundHud");
      this.btnMenuSound = document.getElementById("btnMenuSound");
      this.btnPauseSound = document.getElementById("btnPauseSound");

      // Modals
      this.pauseLevelSub = document.getElementById("pauseLevelSub");
      this.lcTitle = document.getElementById("lcTitle");
      this.lcStars = document.getElementById("lcStars");
      this.lcFreezePts = document.getElementById("lcFreezePts");
      this.lcLevelBonus = document.getElementById("lcLevelBonus");
      this.lcCleanBonus = document.getElementById("lcCleanBonus");
      this.lcTotalScore = document.getElementById("lcTotalScore");
      this.lcBestScore = document.getElementById("lcBestScore");
      this.goReason = document.getElementById("goReason");
      this.goLevel = document.getElementById("goLevel");
      this.goScore = document.getElementById("goScore");
      this.goGears = document.getElementById("goGears");
      this.vicLastScore = document.getElementById("vicLastScore");
      this.vicTotalScore = document.getElementById("vicTotalScore");
      this.vicStars = document.getElementById("vicStars");
    }

    _showScreen(screenId) {
      this.activeScreen = screenId;
      Object.entries(this.screens).forEach(([id, el]) => {
        if (el) el.classList.toggle("active", id === screenId);
      });
    }

    _setHudVisible(visible) {
      this.hud.classList.toggle("hidden", !visible);
      const isTouch = "ontouchstart" in window || window.innerWidth <= 920;
      this.touchControls.classList.toggle("hidden", !(visible && isTouch));
    }

    _bindButtons() {
      const playClick = () => global.CSSG.Audio.playButton();

      // Main Menu
      document.getElementById("btnPlay").addEventListener("click", () => {
        playClick();
        const unlocked = global.CSSG.Storage.getUnlockedLevel();
        this.engine.startLevel(unlocked);
      });
      document.getElementById("btnLevelSelect").addEventListener("click", () => {
        playClick();
        this.renderLevelGrid();
        this._showScreen("screenLevelSelect");
      });
      document.getElementById("btnInstructions").addEventListener("click", () => {
        playClick();
        this._showScreen("screenInstructions");
      });
      this.btnMenuSound.addEventListener("click", () => this._toggleSound());

      // Level Select & Instructions
      document.getElementById("btnBackFromLevels").addEventListener("click", () => {
        playClick();
        this.showMainMenu();
      });
      document.getElementById("btnBackFromInstructions").addEventListener("click", () => {
        playClick();
        this.showMainMenu();
      });
      document.getElementById("btnInstructionsPlay").addEventListener("click", () => {
        playClick();
        this.engine.startLevel(global.CSSG.Storage.getUnlockedLevel());
      });

      // HUD Controls
      this.btnSoundHud.addEventListener("click", () => this._toggleSound());
      document.getElementById("btnRestartHud").addEventListener("click", () => {
        playClick();
        this.engine.restartLevel();
      });
      document.getElementById("btnPauseHud").addEventListener("click", () => {
        playClick();
        this.engine.pause();
      });
      document.getElementById("btnFlashHud").addEventListener("click", () => {
        this.engine.triggerFlash();
      });
      this.btnCycleTarget.addEventListener("click", () => {
        this.engine.cycleTargetGear();
      });

      // Pause Menu
      document.getElementById("btnResume").addEventListener("click", () => {
        playClick();
        this.engine.resume();
      });
      document.getElementById("btnPauseRestart").addEventListener("click", () => {
        playClick();
        this.engine.restartLevel();
      });
      this.btnPauseSound.addEventListener("click", () => this._toggleSound());
      document.getElementById("btnPauseLevels").addEventListener("click", () => {
        playClick();
        this._setHudVisible(false);
        this.engine.status = "menu";
        this.renderLevelGrid();
        this._showScreen("screenLevelSelect");
      });
      document.getElementById("btnPauseMenu").addEventListener("click", () => {
        playClick();
        this.engine.goToMenu();
      });

      // Level Complete
      document.getElementById("btnNextLevel").addEventListener("click", () => {
        playClick();
        const nextId = Math.min(global.CSSG.TOTAL_LEVELS, this.engine.currentLevelIndex + 2);
        this.engine.startLevel(nextId);
      });
      document.getElementById("btnReplayLevel").addEventListener("click", () => {
        playClick();
        this.engine.restartLevel();
      });
      document.getElementById("btnLcLevels").addEventListener("click", () => {
        playClick();
        this._setHudVisible(false);
        this.engine.status = "menu";
        this.renderLevelGrid();
        this._showScreen("screenLevelSelect");
      });

      // Game Over
      document.getElementById("btnRetryLevel").addEventListener("click", () => {
        playClick();
        this.engine.restartLevel();
      });
      document.getElementById("btnGoLevels").addEventListener("click", () => {
        playClick();
        this._setHudVisible(false);
        this.engine.status = "menu";
        this.renderLevelGrid();
        this._showScreen("screenLevelSelect");
      });
      document.getElementById("btnGoMenu").addEventListener("click", () => {
        playClick();
        this.engine.goToMenu();
      });

      // Final Victory
      document.getElementById("btnVictoryLevels").addEventListener("click", () => {
        playClick();
        this._setHudVisible(false);
        this.engine.status = "menu";
        this.renderLevelGrid();
        this._showScreen("screenLevelSelect");
      });
      document.getElementById("btnVictoryMenu").addEventListener("click", () => {
        playClick();
        this.engine.goToMenu();
      });
    }

    _bindKeyboard() {
      const mapDir = (code) => {
        if (code === "ArrowLeft" || code === "KeyA") return "left";
        if (code === "ArrowRight" || code === "KeyD") return "right";
        if (code === "ArrowUp" || code === "KeyW") return "up";
        if (code === "ArrowDown" || code === "KeyS") return "down";
        return null;
      };

      window.addEventListener("keydown", (e) => {
        if (!this.engine) return;

        if (e.code === "Space" || e.code.startsWith("Arrow")) {
          e.preventDefault();
        }

        const dir = mapDir(e.code);
        if (dir) {
          this.engine.setMovementInput(dir, true, !e.repeat);
          return;
        }

        if (e.code === "Space") {
          if (!e.repeat && this.engine.status === "playing") {
            this.engine.triggerFlash();
          }
          return;
        }

        if ((e.code === "KeyQ" || e.code === "Tab") && !e.repeat) {
          if (this.engine.status === "playing") {
            e.preventDefault();
            this.engine.cycleTargetGear();
          }
          return;
        }

        if ((e.code === "Escape" || e.code === "KeyP") && !e.repeat) {
          if (this.engine.status === "playing") {
            this.engine.pause();
          } else if (this.engine.status === "paused") {
            this.engine.resume();
          }
          return;
        }

        if (e.code === "KeyR" && !e.repeat) {
          if (["playing", "paused", "levelComplete", "gameOver"].includes(this.engine.status)) {
            this.engine.restartLevel();
          }
          return;
        }

        if (e.code === "Enter" && !e.repeat) {
          if (this.activeScreen === "screenMainMenu" || this.activeScreen === "screenInstructions") {
            this.engine.startLevel(global.CSSG.Storage.getUnlockedLevel());
          } else if (this.engine.status === "paused") {
            this.engine.resume();
          } else if (this.engine.status === "levelComplete") {
            const nextId = Math.min(global.CSSG.TOTAL_LEVELS, this.engine.currentLevelIndex + 2);
            this.engine.startLevel(nextId);
          } else if (this.engine.status === "gameOver") {
            this.engine.restartLevel();
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        if (!this.engine) return;
        const dir = mapDir(e.code);
        if (dir) {
          this.engine.setMovementInput(dir, false, false);
        }
      });
    }

    _bindTouch() {
      document.querySelectorAll(".dpad-btn").forEach((btn) => {
        const dir = btn.dataset.dir;
        const down = (e) => {
          e.preventDefault();
          if (this.engine) this.engine.setMovementInput(dir, true, true);
        };
        const up = (e) => {
          e.preventDefault();
          if (this.engine) this.engine.setMovementInput(dir, false, false);
        };
        btn.addEventListener("touchstart", down, { passive: false });
        btn.addEventListener("touchend", up, { passive: false });
        btn.addEventListener("mousedown", down);
        btn.addEventListener("mouseup", up);
        btn.addEventListener("mouseleave", up);
      });

      document.getElementById("touchFlashBtn").addEventListener("click", () => {
        if (this.engine) this.engine.triggerFlash();
      });
      this.touchTargetBtn.addEventListener("click", () => {
        if (this.engine) this.engine.cycleTargetGear();
      });
    }

    _toggleSound() {
      global.CSSG.Audio.toggle();
      this._syncSoundButtons();
    }

    _syncSoundButtons() {
      const on = global.CSSG.Audio.enabled;
      this.btnSoundHud.textContent = on ? "🔊" : "🔇";
      this.btnMenuSound.textContent = on ? "🔊 Sound: ON" : "🔇 Sound: OFF";
      this.btnPauseSound.textContent = on ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    }

    refreshMenuSummary() {
      const storage = global.CSSG.Storage;
      this.menuHighScore.textContent = storage.getCampaignHighScore().toLocaleString();
      this.menuUnlocked.textContent = `${storage.getUnlockedLevel()} / ${global.CSSG.TOTAL_LEVELS}`;
      this.menuChampion.textContent = storage.isChampionUnlocked() ? "🏆 UNLOCKED" : "LOCKED";
    }

    renderLevelGrid() {
      const storage = global.CSSG.Storage;
      this.lsProgressBadge.textContent = `${storage.getClearedCount()} / ${global.CSSG.TOTAL_LEVELS} Cleared`;
      this.levelGrid.innerHTML = "";

      global.CSSG.LEVELS.forEach((lvl) => {
        const unlocked = storage.isLevelUnlocked(lvl.id);
        const stars = storage.getLevelStars(lvl.id);
        const best = storage.getLevelHighScore(lvl.id);

        const card = document.createElement("button");
        card.className = `level-card${unlocked ? "" : " locked"}`;
        card.disabled = !unlocked;

        const starsStr = "★".repeat(stars) + "☆".repeat(3 - stars);
        card.innerHTML = `
          <div class="lc-top">
            <span>LEVEL ${lvl.id}</span>
            <span>${unlocked ? (lvl.gravityShift ? "🌀 GRAVITY" : "⚙ STROBE") : "🔒 LOCKED"}</span>
          </div>
          <div class="lc-title">${lvl.name}</div>
          <div class="lc-desc">${lvl.subtitle}</div>
          <div class="lc-foot">
            <span class="lc-stars">${starsStr}</span>
            <span class="lc-score">${best > 0 ? best + " pts" : unlocked ? "Ready" : "Locked"}</span>
          </div>
        `;

        if (unlocked) {
          card.addEventListener("click", () => {
            global.CSSG.Audio.playButton();
            this.engine.startLevel(lvl.id);
          });
        }
        this.levelGrid.appendChild(card);
      });
    }

    showMainMenu() {
      this._setHudVisible(false);
      this.hideBanner();
      this.refreshMenuSummary();
      this._showScreen("screenMainMenu");
    }

    showGameplay(level) {
      this._showScreen(null);
      this._setHudVisible(true);
      this.hudLevelNum.textContent = `LVL ${level.id}`;
      this.hudLevelName.textContent = level.name;
      const multiGear = level.gears.length > 1;
      this.btnCycleTarget.classList.toggle("hidden", !multiGear);
      this.touchTargetBtn.classList.toggle("hidden", !multiGear);
    }

    showPause(level) {
      this.pauseLevelSub.textContent = `Level ${level.id} — ${level.name}`;
      this._showScreen("screenPause");
    }

    hidePause() {
      this._showScreen(null);
    }

    showLevelComplete(res) {
      this._setHudVisible(false);
      this.hideBanner();
      this.lcTitle.textContent = `Level ${res.level.id} Complete!`;
      this.lcStars.textContent = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
      this.lcFreezePts.textContent = `+${res.freezePoints}`;
      this.lcLevelBonus.textContent = `+${res.levelBonus}`;
      this.lcCleanBonus.textContent = res.cleanBonus > 0 ? `+${res.cleanBonus}` : "0 (Collision)";
      this.lcTotalScore.textContent = res.totalScore.toLocaleString();
      this.lcBestScore.textContent = global.CSSG.Storage.getLevelHighScore(res.level.id).toLocaleString();
      this._showScreen("screenLevelComplete");
    }

    showGameOver(res) {
      this._setHudVisible(false);
      this.hideBanner();
      this.goReason.textContent = res.reason;
      this.goLevel.textContent = `${res.level.id} — ${res.level.name}`;
      this.goScore.textContent = res.score.toLocaleString();
      this.goGears.textContent = `${res.frozenCount} / ${res.totalGears}`;
      this._showScreen("screenGameOver");
    }

    showVictory(lastLevelScore) {
      this._setHudVisible(false);
      this.hideBanner();
      this.vicLastScore.textContent = lastLevelScore.toLocaleString();
      this.vicTotalScore.textContent = global.CSSG.Storage.getCampaignHighScore().toLocaleString();
      this.vicStars.textContent = `${global.CSSG.Storage.getTotalStars()} / ${global.CSSG.TOTAL_LEVELS * 3} ★`;
      this._showScreen("screenVictory");
    }

    showBanner(message, durationMs = 4000) {
      this.bannerText.textContent = message;
      this.banner.classList.remove("hidden");
      if (this.bannerTimer) clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => {
        this.hideBanner();
      }, durationMs);
    }

    hideBanner() {
      this.banner.classList.add("hidden");
      if (this.bannerTimer) {
        clearTimeout(this.bannerTimer);
        this.bannerTimer = null;
      }
    }

    updateHud(data) {
      const hearts = "♥".repeat(Math.max(0, data.lives)) + "♡".repeat(Math.max(0, data.level.lives - data.lives));
      this.hudLives.textContent = hearts;
      this.hudScore.textContent = data.score.toLocaleString();
      this.hudGearStatus.textContent = `${data.frozenCount} / ${data.gears.length}`;

      this.hudProgressPct.textContent = `${data.progressPct}%`;
      this.hudProgressFill.style.width = `${data.progressPct}%`;
      this.hudProgressLabel.textContent = data.allLocked ? "STATION UNLOCKED — BOARD NOW" : "GEAR LOCK PROGRESS";

      // Gear status pips (only rebuild DOM when state string changes)
      const pipStateKey = data.gears
        .map((g, idx) => {
          const tgt = g.id === data.targetGearId && g.state !== "frozen" ? "*" : "";
          const tm = g.state === "sync_wait" ? g.syncTimer.toFixed(1) : "";
          return `${idx}:${g.state}:${tm}:${tgt}`;
        })
        .join("|");

      if (this._lastPipStateKey !== pipStateKey) {
        this._lastPipStateKey = pipStateKey;
        this.hudGearPips.innerHTML = "";
        data.gears.forEach((g, idx) => {
          const pip = document.createElement("span");
          pip.className = "gear-pip";
          if (g.state === "frozen") pip.classList.add("frozen");
          else if (g.state === "sync_wait") pip.classList.add("syncing");
          if (g.id === data.targetGearId && g.state !== "frozen") pip.classList.add("targeted");
          pip.textContent =
            g.state === "frozen"
              ? `G${idx + 1} ✓`
              : g.state === "sync_wait"
              ? `G${idx + 1} ${g.syncTimer.toFixed(1)}s`
              : `G${idx + 1}`;
          this.hudGearPips.appendChild(pip);
        });
      }

      // Stroboscope energy
      const energyPct = Math.round(data.energy);
      this.hudEnergyPct.textContent = `${energyPct}%`;
      this.hudEnergyFill.style.width = `${energyPct}%`;

      // Gravity indicator
      this.hudGravityArrow.textContent = "↓";
      this.hudGravityArrow.style.transform = `rotate(${data.gravityDir * 90}deg)`;
      this.hudGravityLabel.textContent = data.gravityInfo.name;
      this.hudGravityCount.textContent = data.level.gravityShift
        ? `SHIFT IN ${data.actionsLeft}`
        : "FIXED";

      // Wind indicator
      const windDirDeg = data.windX >= 0 ? 0 : 180;
      this.hudWindArrow.style.transform = `rotate(${windDirDeg}deg)`;
      this.hudWindLabel.textContent = data.windLabel;
      this.hudWindSpeed.textContent = `${Math.round(Math.abs(data.windX))} kt`;
    }
  }

  global.CSSG = global.CSSG || {};
  global.CSSG.UIController = UIController;
})(window);
