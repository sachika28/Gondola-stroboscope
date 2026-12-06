/**
 * Core Game Engine for Cable-Sheave Stroboscope: Gravity Shift Adventure.
 * Manages physics, 90° clockwise gravity rotation, stroboscope flash timing,
 * crosswind sway, collisions, scoring, and all 10-level progression states.
 */
(function (global) {
  const STROBE_RANGE = 390;
  const FLASH_COST = 22;
  const ENERGY_REGEN = 42;
  const GRAVITY_VECTORS = [
    { x: 0, y: 1, name: "DOWN", arrow: "↓" },
    { x: -1, y: 0, name: "LEFT", arrow: "←" },
    { x: 0, y: -1, name: "UP", arrow: "↑" },
    { x: 1, y: 0, name: "RIGHT", arrow: "→" }
  ];

  function normalizeAngle(rad) {
    let a = rad % (Math.PI * 2);
    if (a > Math.PI) a -= Math.PI * 2;
    if (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  class GameEngine {
    constructor(canvas, renderer, ui) {
      this.canvas = canvas;
      this.renderer = renderer;
      this.ui = ui;
      this.particles = new global.CSSG.ParticleSystem();

      this.status = "menu"; // menu | playing | paused | levelComplete | gameOver | summitVictory | victory
      this.currentLevelIndex = 0;
      this.level = global.CSSG.LEVELS[0];
      this.time = 0;

      this.keys = { left: false, right: false, up: false, down: false };
      this.player = null;
      this.platforms = [];
      this.gears = [];
      this.hazards = [];
      this.cables = [];
      this.station = null;

      this.targetGearId = null;
      this.gravityDir = 0;
      this.actionCount = 0;
      this.windX = 0;
      this.windGustRatio = 0;

      this.lives = 3;
      this.score = 0;
      this.freezePoints = 0;
      this.hadCollision = false;
      this.energy = 100;
      this.flashOverlay = 0;
      this.damageOverlay = 0;
      this.shake = 0;

      this.summitTimer = 0;
      this.summitFireworkTimer = 0;
      this.lastFrameTime = performance.now();

      this._initLevelObjects(0, true);
      this._startLoop();
    }

    _startLoop() {
      const tick = (now) => {
        const dt = Math.min(0.035, Math.max(0.001, (now - this.lastFrameTime) / 1000));
        this.lastFrameTime = now;
        this.update(dt);
        this.render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    startLevel(levelNumber) {
      const idx = clamp(levelNumber - 1, 0, global.CSSG.LEVELS.length - 1);
      this.currentLevelIndex = idx;
      this._initLevelObjects(idx, false);
      this.status = "playing";
      global.CSSG.Audio.setMusicMode("adventure");
      global.CSSG.Audio.startMusic("adventure");
      this.ui.showGameplay(this.level);
      if (this.level.tutorialText) {
        this.ui.showBanner(this.level.tutorialText, 6500);
      }
      this._syncHud();
    }

    restartLevel() {
      this.startLevel(this.currentLevelIndex + 1);
    }

    pause() {
      if (this.status !== "playing") return;
      this.status = "paused";
      this._clearKeys();
      this.ui.showPause(this.level);
    }

    resume() {
      if (this.status !== "paused") return;
      this.status = "playing";
      this.ui.hidePause();
    }

    goToMenu() {
      this.status = "menu";
      this._clearKeys();
      this._initLevelObjects(0, true);
      global.CSSG.Audio.setMusicMode("adventure");
      this.ui.showMainMenu();
    }

    _clearKeys() {
      this.keys.left = false;
      this.keys.right = false;
      this.keys.up = false;
      this.keys.down = false;
    }

    _initLevelObjects(idx, isPreview) {
      const def = global.CSSG.LEVELS[idx];
      this.level = def;
      this.time = 0;
      this.gravityDir = 0;
      this.actionCount = 0;
      this.lives = def.lives;
      this.score = 0;
      this.freezePoints = 0;
      this.hadCollision = false;
      this.energy = 100;
      this.flashOverlay = 0;
      this.damageOverlay = 0;
      this.shake = 0;
      this.summitTimer = 0;
      this.summitFireworkTimer = 0;
      this.particles.clearTransient();

      this.player = {
        x: def.start.x,
        y: def.start.y,
        vx: 0,
        vy: 0,
        radius: 17,
        grounded: false,
        groundSurface: "normal",
        coyoteTimer: 0,
        invuln: 0,
        flashGlow: 0,
        lastSafeX: def.start.x,
        lastSafeY: def.start.y
      };

      this.cables = def.cables.map((c) => ({ ...c }));
      this.station = { ...def.station };

      this.platforms = def.platforms.map((p) => ({
        ...p,
        baseX: p.x,
        baseY: p.y,
        dx: 0,
        dy: 0
      }));

      this.gears = def.gears.map((g) => ({
        ...g,
        baseX: g.x,
        baseY: g.y,
        angle: Math.random() * Math.PI * 2,
        currentSpeed: g.speed,
        state: "spinning", // spinning | sync_wait | frozen | jammed
        syncTimer: 0,
        jamTimer: 0
      }));

      this.hazards = def.hazards.map((h) => ({
        ...h,
        baseX: h.x,
        baseY: h.y
      }));

      this.targetGearId = this.gears.length > 0 ? this.gears[0].id : null;
      if (!isPreview) {
        this._updateAutoTarget();
      }
    }

    setMovementInput(dir, isDown, isDiscretePress = false) {
      const wasDown = this.keys[dir];
      this.keys[dir] = Boolean(isDown);
      if (isDown && !wasDown && isDiscretePress && this.status === "playing") {
        this._registerPlayerAction();
      }
    }

    _registerPlayerAction() {
      if (!this.level.gravityShift) return;
      this.actionCount++;
      if (this.actionCount >= 5) {
        this.actionCount = 0;
        this.gravityDir = (this.gravityDir + 1) % 4;
        global.CSSG.Audio.playGravityShift();
        this.particles.spawnRing(this.player.x, this.player.y, "#88f7ff", 95, 0.45, 3);
        const gInfo = GRAVITY_VECTORS[this.gravityDir];
        this.particles.spawnText(
          this.player.x,
          this.player.y - 28,
          `GRAVITY: ${gInfo.name} ${gInfo.arrow}`,
          "#88f7ff",
          15
        );
      }
    }

    cycleTargetGear() {
      if (this.status !== "playing") return;
      const active = this.gears.filter((g) => g.state !== "frozen");
      if (active.length === 0) return;
      const curIdx = active.findIndex((g) => g.id === this.targetGearId);
      const next = active[(curIdx + 1) % active.length];
      this.targetGearId = next.id;
      global.CSSG.Audio.playButton();
      this._syncHud();
    }

    handleCanvasClick(clientX, clientY) {
      if (this.status !== "playing") return;
      const pt = this.renderer.screenToWorld(clientX, clientY);
      // Check if user clicked on or near a gear
      for (const g of this.gears) {
        if (g.state === "frozen") continue;
        if (Math.hypot(pt.x - g.x, pt.y - g.y) <= g.radius + 28) {
          this.targetGearId = g.id;
          global.CSSG.Audio.playButton();
          this.triggerFlash();
          return;
        }
      }
    }

    triggerFlash() {
      if (this.status !== "playing") return;
      if (this.energy < FLASH_COST) {
        this.particles.spawnText(this.player.x, this.player.y - 26, "LOW ENERGY!", "#ffb347", 13);
        return;
      }

      this.energy = Math.max(0, this.energy - FLASH_COST);
      this.player.flashGlow = 0.25;
      this.flashOverlay = 1;
      global.CSSG.Audio.playFlash();
      this.particles.spawnRing(this.player.x, this.player.y, "#38e8ff", 85, 0.35, 3.5);
      this._registerPlayerAction();

      // Ensure we have an active target
      let target = this.gears.find((g) => g.id === this.targetGearId && g.state !== "frozen");
      if (!target) {
        this._updateAutoTarget();
        target = this.gears.find((g) => g.id === this.targetGearId && g.state !== "frozen");
      }
      if (!target) return;

      const dist = Math.hypot(this.player.x - target.x, this.player.y - target.y);
      if (dist > STROBE_RANGE) {
        this.particles.spawnShutterDisc(
          this.player.x,
          this.player.y,
          this.player.x + ((target.x - this.player.x) / dist) * STROBE_RANGE * 0.75,
          this.player.y + ((target.y - this.player.y) / dist) * STROBE_RANGE * 0.75,
          "#ffb347"
        );
        this.particles.spawnText(this.player.x, this.player.y - 28, "MOVE CLOSER!", "#ffb347", 14);
        return;
      }

      this.particles.spawnShutterDisc(this.player.x, this.player.y, target.x, target.y, "#38e8ff");

      // Check gear timing alignment
      const diff = normalizeAngle(target.angle - target.gateAngle);
      const inSafe = Math.abs(diff) <= target.safeArc * 0.5;

      if (inSafe) {
        const perfect = Math.abs(diff) <= target.safeArc * 0.19;
        const pts = 100 + (perfect ? 200 : 0);
        this.score += pts;
        this.freezePoints += pts;
        global.CSSG.Audio.playFreeze(perfect);

        this.particles.spawnRing(target.x, target.y, perfect ? "#ffd15c" : "#34f5a8", target.radius + 45, 0.45, 4);
        this.particles.spawnBurst(target.x, target.y, perfect ? "#ffd15c" : "#34f5a8", 22, 190);

        if (target.syncGroup) {
          target.state = "sync_wait";
          target.syncTimer = target.syncTime || 6.5;

          const peers = this.gears.filter((g) => g.syncGroup === target.syncGroup);
          const allSynced = peers.every((g) => g.state === "sync_wait" || g.state === "frozen");
          if (allSynced) {
            peers.forEach((g) => {
              g.state = "frozen";
              g.syncTimer = 0;
              this.particles.spawnBurst(g.x, g.y, "#34f5a8", 18, 175);
            });
            this.particles.spawnText(
              target.x,
              target.y - target.radius - 20,
              perfect ? `TWIN LOCKED! +${pts}` : `TWIN SYNCED! +${pts}`,
              "#34f5a8",
              16
            );
            this.ui.showBanner("Twin synchronized gears locked!", 2400);
          } else {
            this.particles.spawnText(
              target.x,
              target.y - target.radius - 20,
              `SYNC STARTED! +${pts}`,
              "#ffd15c",
              15
            );
            this.ui.showBanner("Freeze the twin gear before the gold ring expires!", 3200);
          }
        } else {
          target.state = "frozen";
          this.particles.spawnText(
            target.x,
            target.y - target.radius - 20,
            perfect ? "PERFECT TIMING! +300" : "SAFE FREEZE! +100",
            perfect ? "#ffd15c" : "#34f5a8",
            16
          );
        }

        this._updateAutoTarget();
        if (this.gears.every((g) => g.state === "frozen")) {
          this.ui.showBanner("All sheave gears locked! Reach the Destination Station!", 4500);
        }
      } else {
        // Unsafe zone misfire
        global.CSSG.Audio.playMisfire();
        target.state = "jammed";
        target.jamTimer = 1.0;
        this.particles.spawnRing(target.x, target.y, "#ff5470", target.radius + 35, 0.35, 3);
        this.particles.spawnBurst(target.x, target.y, "#ff5470", 14, 150);

        if (this.level.maxMistakes != null) {
          this.lives--;
          this.hadCollision = true;
          this.damageOverlay = 0.85;
          this.shake = 0.7;
          this.particles.spawnText(
            target.x,
            target.y - target.radius - 20,
            "MISFIRE! -1 MISTAKE",
            "#ff5470",
            15
          );
          if (this.lives <= 0) {
            this._triggerGameOver("Too many stroboscope misfires on narrow safe gaps.");
            return;
          }
        } else {
          this.particles.spawnText(
            target.x,
            target.y - target.radius - 20,
            "UNSAFE! WAIT FOR GREEN",
            "#ff5470",
            14
          );
        }
      }

      this._syncHud();
    }

    _updateAutoTarget() {
      const active = this.gears.filter((g) => g.state !== "frozen");
      if (active.length === 0) {
        this.targetGearId = null;
        return;
      }
      // Keep current target if it is still within range and unfrozen, unless another is much closer
      let best = active[0];
      let bestDist = Infinity;
      for (const g of active) {
        const d = Math.hypot(this.player.x - g.x, this.player.y - g.y);
        if (d < bestDist) {
          bestDist = d;
          best = g;
        }
      }
      this.targetGearId = best.id;
    }

    update(dt) {
      this.time += dt;
      this.flashOverlay = Math.max(0, this.flashOverlay - dt * 4.5);
      this.damageOverlay = Math.max(0, this.damageOverlay - dt * 2.2);
      this.shake = Math.max(0, this.shake - dt * 3.0);

      this._updateWind();

      if (this.status === "menu") {
        this._updateGears(dt, false);
        this.particles.update(dt, this.windX, this.level.theme.storm || 0);
        return;
      }

      if (this.status === "paused" || this.status === "levelComplete" || this.status === "gameOver" || this.status === "victory") {
        this.particles.update(dt, this.windX, this.level.theme.storm || 0);
        return;
      }

      if (this.status === "summitVictory") {
        this.summitTimer += dt;
        this.summitFireworkTimer -= dt;
        if (this.summitFireworkTimer <= 0) {
          this.summitFireworkTimer = 0.42;
          this.particles.spawnFirework(220 + Math.random() * 780, 110 + Math.random() * 230);
        }
        this.particles.update(dt, 18, 0);
        if (this.summitTimer >= 3.6) {
          this.status = "victory";
          this.ui.showVictory(this.score);
        }
        return;
      }

      // Active gameplay update
      this.energy = Math.min(100, this.energy + ENERGY_REGEN * dt);
      this.player.invuln = Math.max(0, this.player.invuln - dt);
      this.player.flashGlow = Math.max(0, this.player.flashGlow - dt);

      this._updatePlatforms(dt);
      this._updateHazards(dt);
      this._updateGears(dt, true);
      this._updatePlayerPhysics(dt);
      this._updateAutoTarget();
      this._checkCollisions();
      this._checkStationWin();

      this.particles.update(dt, this.windX, this.level.theme.storm || 0);
      this._syncHud();
    }

    _updateWind() {
      const w = this.level.wind;
      let val = w.baseX + Math.sin(this.time * w.freq) * w.gustAmp;
      if (w.erratic) {
        val += Math.cos(this.time * w.freq * 1.73) * (w.gustAmp * 0.58);
      }
      this.windX = val;
      const maxW = Math.max(1, Math.abs(w.baseX) + w.gustAmp * (w.erratic ? 1.58 : 1));
      this.windGustRatio = clamp(Math.abs(this.windX) / maxW, 0, 1);
    }

    _updatePlatforms(dt) {
      for (const p of this.platforms) {
        const prevX = p.x;
        const prevY = p.y;
        if (p.type === "moving") {
          const s = Math.sin(this.time * p.speed + (p.phase || 0));
          const windSwayY = p.unstableWind ? Math.sin(this.time * 4.2) * (this.windGustRatio * 10) : 0;
          const windSwayX = p.unstableWind ? this.windX * 0.14 : 0;
          p.x = p.baseX + s * (p.moveX || 0) + windSwayX;
          p.y = p.baseY + s * (p.moveY || 0) + windSwayY;
        }
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      }
    }

    _updateHazards(dt) {
      for (const h of this.hazards) {
        if (h.type === "drone") {
          const s = Math.sin(this.time * h.speed + (h.phase || 0));
          h.x = h.baseX + s * (h.moveX || 0);
          h.y = h.baseY + s * (h.moveY || 0);
        }
      }
    }

    _updateGears(dt, playAudio) {
      let maxSpeedRatio = 0;
      for (const g of this.gears) {
        if (g.rail && g.state !== "frozen") {
          const s = Math.sin(this.time * g.rail.speed + (g.rail.phase || 0));
          g.x = g.baseX + s * g.rail.dx;
          g.y = g.baseY + s * g.rail.dy;
        }

        if (g.state === "spinning") {
          let spd = g.speed;
          if (g.speedMod) {
            spd += Math.sin(this.time * g.speedMod.freq) * g.speedMod.amp * Math.sign(g.speed);
          }
          g.currentSpeed = spd;
          g.angle += spd * dt;
          maxSpeedRatio = Math.max(maxSpeedRatio, Math.abs(spd) / 3.2);
        } else if (g.state === "sync_wait") {
          g.syncTimer -= dt;
          if (g.syncTimer <= 0) {
            // Thaw entire sync group if timer expired
            const peers = this.gears.filter((p) => p.syncGroup === g.syncGroup);
            peers.forEach((p) => {
              if (p.state === "sync_wait") {
                p.state = "spinning";
                p.syncTimer = 0;
              }
            });
            global.CSSG.Audio.playMisfire();
            this.particles.spawnText(g.x, g.y - g.radius - 18, "SYNC EXPIRED!", "#ffb347", 14);
          }
        } else if (g.state === "jammed") {
          g.jamTimer -= dt;
          if (g.jamTimer <= 0) {
            g.state = "spinning";
          }
        }
      }

      if (playAudio && maxSpeedRatio > 0) {
        global.CSSG.Audio.playGearTick(maxSpeedRatio);
      }
    }

    _updatePlayerPhysics(dt) {
      const p = this.player;
      const gVec = GRAVITY_VECTORS[this.gravityDir];
      const gravStrength = 600;

      // Input vector in screen space
      const inX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      const inY = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);

      // Project input onto perpendicular (walk) and anti-gravity (jump/thrust) axes
      // Perpendicular axis: when gVec is (0, +/-1), perp is X; when gVec is (+/-1, 0), perp is Y.
      const isVerticalGrav = gVec.y !== 0;
      const perpInput = isVerticalGrav ? inX : inY;
      const antiGravInput = isVerticalGrav ? -inY * gVec.y : -inX * gVec.x; // +1 means pushing opposite gravity

      const onIce = p.grounded && p.groundSurface === "ice";
      const accelPerp = p.grounded ? (onIce ? 720 : 1850) : 1380;

      if (isVerticalGrav) {
        p.vx += perpInput * accelPerp * dt;
        if (perpInput === 0) {
          p.vx *= p.grounded ? (onIce ? 0.985 : 0.78) : 0.95;
        }
        p.vx = clamp(p.vx, -320, 320);

        // Gravity & anti-gravity jump/thruster
        p.vy += gVec.y * gravStrength * dt;
        if (antiGravInput > 0) {
          if (p.grounded || p.coyoteTimer > 0) {
            p.vy = -gVec.y * 425;
            p.grounded = false;
            p.coyoteTimer = 0;
          } else {
            p.vy -= gVec.y * 920 * dt;
          }
        } else if (antiGravInput < 0) {
          p.vy += gVec.y * 540 * dt;
        }
        p.vy = clamp(p.vy, -380, 440);
      } else {
        // Horizontal gravity (LEFT or RIGHT)
        p.vy += perpInput * accelPerp * dt;
        if (perpInput === 0) {
          p.vy *= p.grounded ? (onIce ? 0.985 : 0.78) : 0.95;
        }
        p.vy = clamp(p.vy, -320, 320);

        p.vx += gVec.x * gravStrength * dt;
        if (antiGravInput > 0) {
          if (p.grounded || p.coyoteTimer > 0) {
            p.vx = -gVec.x * 425;
            p.grounded = false;
            p.coyoteTimer = 0;
          } else {
            p.vx -= gVec.x * 920 * dt;
          }
        } else if (antiGravInput < 0) {
          p.vx += gVec.x * 540 * dt;
        }
        p.vx = clamp(p.vx, -380, 440);
      }

      // Crosswind air drift
      if (!p.grounded) {
        p.vx += this.windX * 0.42 * dt;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Platform collisions & carry
      const wasGrounded = p.grounded;
      p.grounded = false;
      p.groundSurface = "normal";

      for (const plat of this.platforms) {
        const closestX = clamp(p.x, plat.x, plat.x + plat.w);
        const closestY = clamp(p.y, plat.y, plat.y + plat.h);
        const dx = p.x - closestX;
        const dy = p.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < p.radius * p.radius) {
          let nx = 0;
          let ny = 0;
          let overlap = 0;

          if (distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            nx = dx / dist;
            ny = dy / dist;
            overlap = p.radius - dist;
          } else {
            // Center inside rectangle fallback
            const leftPen = p.x - plat.x;
            const rightPen = plat.x + plat.w - p.x;
            const topPen = p.y - plat.y;
            const botPen = plat.y + plat.h - p.y;
            const minPen = Math.min(leftPen, rightPen, topPen, botPen);
            if (minPen === topPen) { nx = 0; ny = -1; overlap = topPen + p.radius; }
            else if (minPen === botPen) { nx = 0; ny = 1; overlap = botPen + p.radius; }
            else if (minPen === leftPen) { nx = -1; ny = 0; overlap = leftPen + p.radius; }
            else { nx = 1; ny = 0; overlap = rightPen + p.radius; }
          }

          p.x += nx * overlap;
          p.y += ny * overlap;

          // Cancel velocity into surface
          const vn = p.vx * nx + p.vy * ny;
          if (vn < 0) {
            p.vx -= vn * nx;
            p.vy -= vn * ny;
          }

          // Check if normal opposes current gravity vector
          if (nx * gVec.x + ny * gVec.y < -0.55) {
            p.grounded = true;
            p.groundSurface = plat.type;
            p.coyoteTimer = 0.14;
            p.x += plat.dx || 0;
            p.y += plat.dy || 0;
            p.lastSafeX = p.x;
            p.lastSafeY = p.y;
          }
        }
      }

      // Arena outer boundary rails
      const minX = 22 + p.radius;
      const maxX = global.CSSG.WORLD_W - 22 - p.radius;
      const minY = 58 + p.radius;
      const maxY = global.CSSG.WORLD_H - 58 - p.radius;

      if (p.x < minX) {
        p.x = minX;
        if (p.vx < 0) p.vx = 0;
        if (gVec.x < 0) { p.grounded = true; p.coyoteTimer = 0.14; }
      } else if (p.x > maxX) {
        p.x = maxX;
        if (p.vx > 0) p.vx = 0;
        if (gVec.x > 0) { p.grounded = true; p.coyoteTimer = 0.14; }
      }

      if (p.y < minY) {
        p.y = minY;
        if (p.vy < 0) p.vy = 0;
        if (gVec.y < 0) { p.grounded = true; p.coyoteTimer = 0.14; }
      } else if (p.y > maxY) {
        p.y = maxY;
        if (p.vy > 0) p.vy = 0;
        if (gVec.y > 0) { p.grounded = true; p.coyoteTimer = 0.14; }
      }

      if (wasGrounded && !p.grounded) {
        p.coyoteTimer = 0.14;
      } else if (!p.grounded) {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }
    }

    _checkCollisions() {
      const p = this.player;
      if (p.invuln > 0) return;

      // 1. Unfrozen spinning/jammed gear core collision
      for (const g of this.gears) {
        if (g.state === "frozen") continue;
        const dist = Math.hypot(p.x - g.x, p.y - g.y);
        if (dist < g.radius * 0.72 + p.radius * 0.65) {
          this._applyCollisionDamage("Struck a spinning cable-sheave gear!", true);
          return;
        }
      }

      // 2. Spikes & moving drone hazards
      for (const h of this.hazards) {
        const cx = clamp(p.x, h.x, h.x + h.w);
        const cy = clamp(p.y, h.y, h.y + h.h);
        const distSq = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy);
        if (distSq < (p.radius - 2) * (p.radius - 2)) {
          this._applyCollisionDamage(
            h.type === "spikes" ? "Fell into a valley hazard zone!" : "Collided with a moving counterweight!",
            h.type === "spikes"
          );
          return;
        }
      }
    }

    _applyCollisionDamage(reason, respawnAtSafe) {
      this.lives--;
      this.hadCollision = true;
      this.player.invuln = 1.75;
      this.shake = 1.0;
      this.damageOverlay = 1.0;

      global.CSSG.Audio.playCollision();
      this.particles.spawnBurst(this.player.x, this.player.y, "#ff5470", 22, 200);
      this.particles.spawnText(this.player.x, this.player.y - 24, "-1 LIFE!", "#ff5470", 16);

      if (respawnAtSafe) {
        this.player.x = this.player.lastSafeX;
        this.player.y = this.player.lastSafeY;
        this.player.vx = 0;
        this.player.vy = 0;
      }

      if (this.lives <= 0) {
        this._triggerGameOver(reason);
      }
    }

    _checkStationWin() {
      const allLocked = this.gears.every((g) => g.state === "frozen");
      if (!allLocked) return;

      const p = this.player;
      const st = this.station;
      const cx = clamp(p.x, st.x, st.x + st.w);
      const cy = clamp(p.y, st.y, st.y + st.h);
      const distSq = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy);
      if (distSq > p.radius * p.radius) return;

      // Level Completed!
      this._clearKeys();
      const levelBonus = 500;
      const cleanBonus = this.hadCollision ? 0 : 300;
      this.score += levelBonus + cleanBonus;

      const stars = !this.hadCollision ? 3 : this.lives >= 2 ? 2 : 1;
      global.CSSG.Storage.recordLevelWin(this.level.id, this.score, stars);

      if (this.level.id === global.CSSG.TOTAL_LEVELS) {
        // Trigger spectacular Mountain Summit Victory Animation!
        this.status = "summitVictory";
        this.summitTimer = 0;
        this.summitFireworkTimer = 0.05;
        global.CSSG.Audio.playVictoryFanfare();
        global.CSSG.Audio.setMusicMode("victory");
        this.ui.showBanner("SUMMIT REACHED! MOUNTAIN TRAMWAY ESCAPE COMPLETE!", 4000);
      } else {
        this.status = "levelComplete";
        global.CSSG.Audio.playLevelComplete();
        this.ui.showLevelComplete({
          level: this.level,
          freezePoints: this.freezePoints,
          levelBonus,
          cleanBonus,
          totalScore: this.score,
          stars
        });
      }
    }

    _triggerGameOver(reason) {
      this.status = "gameOver";
      this._clearKeys();
      const frozenCount = this.gears.filter((g) => g.state === "frozen").length;
      this.ui.showGameOver({
        level: this.level,
        reason,
        score: this.score,
        frozenCount,
        totalGears: this.gears.length
      });
    }

    _syncHud() {
      const frozenCount = this.gears.filter((g) => g.state === "frozen").length;
      const allLocked = frozenCount === this.gears.length;

      // Progress combines gear locks (75%) + proximity to station (25% once unlocked)
      const gearRatio = this.gears.length ? frozenCount / this.gears.length : 1;
      let stationRatio = 0;
      if (allLocked) {
        const sx = this.station.x + this.station.w * 0.5;
        const sy = this.station.y + this.station.h * 0.5;
        const maxD = Math.hypot(sx - this.level.start.x, sy - this.level.start.y) || 900;
        const curD = Math.hypot(sx - this.player.x, sy - this.player.y);
        stationRatio = clamp(1 - curD / maxD, 0, 1);
      }
      const progressPct = Math.round((gearRatio * 0.75 + stationRatio * 0.25) * 100);

      this.ui.updateHud({
        level: this.level,
        lives: this.lives,
        score: this.score,
        energy: this.energy,
        gears: this.gears,
        targetGearId: this.targetGearId,
        frozenCount,
        gravityDir: this.gravityDir,
        gravityInfo: GRAVITY_VECTORS[this.gravityDir],
        actionsLeft: 5 - this.actionCount,
        windX: this.windX,
        windLabel: this.level.wind.label,
        progressPct,
        allLocked
      });
    }

    render() {
      const allGearsLocked = this.gears.every((g) => g.state === "frozen");
      this.renderer.render({
        level: this.level,
        time: this.time,
        cables: this.cables,
        station: this.station,
        platforms: this.platforms,
        hazards: this.hazards,
        gears: this.gears,
        targetGearId: this.targetGearId,
        player: this.player,
        gravityDir: this.gravityDir,
        windX: this.windX,
        windGustRatio: this.windGustRatio,
        allGearsLocked,
        showPlayer: this.status !== "menu",
        particles: this.particles,
        flashOverlay: this.flashOverlay,
        damageOverlay: this.damageOverlay,
        shake: this.shake,
        summitVictoryProgress:
          this.status === "summitVictory" || this.status === "victory"
            ? Math.min(1, this.summitTimer / 2.8)
            : 0
      });
    }
  }

  global.CSSG = global.CSSG || {};
  global.CSSG.GameEngine = GameEngine;
})(window);
