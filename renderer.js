/**
 * High-DPI 2D Canvas Renderer for Cable-Sheave Stroboscope.
 * Renders parallax snow peaks, aurora, swaying tramway cables, detailed gears,
 * platforms, hazards, stroboscope pod, flash effects, and summit celebration.
 */
(function (global) {
  const WORLD_W = 1200;
  const WORLD_H = 680;

  class GameRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.dpr = 1;
      this.viewW = 1200;
      this.viewH = 680;
      this.scale = 1;
      this.offsetX = 0;
      this.offsetY = 0;
      this.clouds = this._initClouds();
      this.resize();
    }

    _initClouds() {
      const list = [];
      for (let i = 0; i < 8; i++) {
        list.push({
          x: i * 180 + Math.random() * 60,
          y: 65 + Math.random() * 140,
          scale: 0.65 + Math.random() * 0.75,
          speed: 8 + Math.random() * 14
        });
      }
      return list;
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);

      const scaleX = this.viewW / WORLD_W;
      const scaleY = this.viewH / WORLD_H;
      this.scale = Math.min(scaleX, scaleY);
      this.offsetX = (this.viewW - WORLD_W * this.scale) * 0.5;
      this.offsetY = (this.viewH - WORLD_H * this.scale) * 0.5;
    }

    screenToWorld(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      return {
        x: (x - this.offsetX) / this.scale,
        y: (y - this.offsetY) / this.scale
      };
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      const theme = state.level.theme;
      this._drawFullScreenBackdrop(ctx, theme, state.time, state.summitVictoryProgress);

      // Camera shake + World transform
      const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 14 : 0;
      const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 14 : 0;

      ctx.translate(this.offsetX + shakeX, this.offsetY + shakeY);
      ctx.scale(this.scale, this.scale);

      // Draw world elements
      this._drawMountainLayers(ctx, theme, state.time, state.summitVictoryProgress);
      this._drawBoundaryRails(ctx, state.level);
      this._drawCables(ctx, state.cables, state.time, state.windX);
      this._drawSyncConduits(ctx, state.gears, state.time);
      this._drawStation(ctx, state.station, state.allGearsLocked, state.time);
      this._drawPlatforms(ctx, state.platforms, state.windGustRatio, state.time);
      this._drawHazards(ctx, state.hazards, state.time);
      this._drawGears(ctx, state.gears, state.targetGearId, state.player, state.time);

      if (state.particles) {
        state.particles.drawAmbient(ctx, state.windX, theme.storm || 0);
      }

      if (state.showPlayer) {
        this._drawTargetLine(ctx, state.player, state.gears, state.targetGearId);
        this._drawPlayer(ctx, state.player, state.gravityDir, state.time);
      }

      if (state.summitVictoryProgress > 0) {
        this._drawSummitTramCelebration(ctx, state.station, state.summitVictoryProgress, state.time);
      }

      if (state.particles) {
        state.particles.drawForeground(ctx);
      }

      // Flash / Collision screen-space pulse inside world frame
      if (state.flashOverlay > 0) {
        ctx.fillStyle = `rgba(210, 250, 255, ${state.flashOverlay * 0.34})`;
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      }
      if (state.damageOverlay > 0) {
        ctx.strokeStyle = `rgba(255, 70, 100, ${state.damageOverlay * 0.85})`;
        ctx.lineWidth = 18;
        ctx.strokeRect(9, 9, WORLD_W - 18, WORLD_H - 18);
      }

      ctx.restore();
    }

    _drawFullScreenBackdrop(ctx, theme, time, victoryProg) {
      const grad = ctx.createLinearGradient(0, 0, 0, this.viewH);
      if (victoryProg > 0) {
        grad.addColorStop(0, "#102857");
        grad.addColorStop(0.55, "#5c6da8");
        grad.addColorStop(1, "#f2a666");
      } else {
        grad.addColorStop(0, theme.skyTop);
        grad.addColorStop(1, theme.skyBottom);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      // Storm lightning occasional atmospheric flash
      if (theme.lightning && Math.sin(time * 2.7) > 0.965 && Math.cos(time * 7.3) > 0.4) {
        ctx.fillStyle = "rgba(195, 232, 255, 0.16)";
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }

      // Stars / Aurora
      if (theme.aurora) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const aGrad = ctx.createLinearGradient(0, 0, this.viewW, this.viewH * 0.45);
          aGrad.addColorStop(0, "rgba(52, 245, 168, 0)");
          aGrad.addColorStop(0.5, i % 2 === 0 ? "rgba(56, 232, 255, 0.16)" : "rgba(95, 255, 178, 0.14)");
          aGrad.addColorStop(1, "rgba(160, 110, 255, 0)");
          ctx.fillStyle = aGrad;
          ctx.beginPath();
          ctx.moveTo(0, this.viewH * (0.14 + i * 0.06));
          for (let x = 0; x <= this.viewW; x += 90) {
            const y = this.viewH * (0.14 + i * 0.06) + Math.sin(x * 0.005 + time * (0.6 + i * 0.2)) * 28;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(this.viewW, 0);
          ctx.lineTo(0, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawMountainLayers(ctx, theme, time, victoryProg) {
      // Sun / Moon disc
      const sunX = 940;
      const sunY = victoryProg > 0 ? 180 - victoryProg * 45 : 135;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 95);
      sunGrad.addColorStop(0, victoryProg > 0 ? "rgba(255, 244, 185, 0.95)" : "rgba(255, 248, 224, 0.85)");
      sunGrad.addColorStop(0.35, victoryProg > 0 ? "rgba(255, 200, 96, 0.45)" : "rgba(180, 230, 255, 0.25)");
      sunGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 95, 0, Math.PI * 2);
      ctx.fill();

      // Clouds
      ctx.save();
      for (const c of this.clouds) {
        const cx = ((c.x + time * c.speed) % 1380) - 90;
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        ctx.beginPath();
        ctx.ellipse(cx, c.y, 52 * c.scale, 18 * c.scale, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 28 * c.scale, c.y + 5 * c.scale, 30 * c.scale, 14 * c.scale, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 30 * c.scale, c.y + 4 * c.scale, 32 * c.scale, 13 * c.scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Back mountain range
      const backPeaks = [
        [0, 680], [0, 420], [160, 240], [320, 390], [490, 200],
        [670, 365], [840, 215], [1030, 355], [1200, 245], [1200, 680]
      ];
      ctx.fillStyle = theme.peakBack;
      ctx.beginPath();
      backPeaks.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      // Snow caps on back peaks
      this._drawSnowCap(ctx, 160, 240, 68, theme.snowTint, 0.55);
      this._drawSnowCap(ctx, 490, 200, 82, theme.snowTint, 0.55);
      this._drawSnowCap(ctx, 840, 215, 76, theme.snowTint, 0.55);

      // Front mountain range & deep valley
      const frontPeaks = [
        [0, 680], [0, 515], [115, 370], [275, 535], [435, 395],
        [595, 565], [765, 375], [945, 530], [1110, 340], [1200, 430], [1200, 680]
      ];
      ctx.fillStyle = theme.peakFront;
      ctx.beginPath();
      frontPeaks.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      this._drawSnowCap(ctx, 115, 370, 52, theme.snowTint, 0.72);
      this._drawSnowCap(ctx, 435, 395, 50, theme.snowTint, 0.72);
      this._drawSnowCap(ctx, 765, 375, 56, theme.snowTint, 0.72);
      this._drawSnowCap(ctx, 1110, 340, 54, theme.snowTint, 0.72);

      // Valley atmospheric mist
      const mist = ctx.createLinearGradient(0, 500, 0, 680);
      mist.addColorStop(0, "rgba(210, 240, 255, 0)");
      mist.addColorStop(1, "rgba(15, 35, 62, 0.65)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 500, WORLD_W, 180);
    }

    _drawSnowCap(ctx, px, py, size, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - size * 0.78, py + size * 0.72);
      ctx.lineTo(px - size * 0.25, py + size * 0.52);
      ctx.lineTo(px + size * 0.05, py + size * 0.75);
      ctx.lineTo(px + size * 0.32, py + size * 0.5);
      ctx.lineTo(px + size * 0.78, py + size * 0.74);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawBoundaryRails(ctx, level) {
      ctx.save();
      ctx.strokeStyle = level.gravityShift ? "rgba(136, 247, 255, 0.35)" : "rgba(180, 220, 255, 0.16)";
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 56, WORLD_W - 40, WORLD_H - 112);

      if (level.gravityShift) {
        // Corner gravity beacons
        const corners = [
          [24, 60], [WORLD_W - 24, 60], [24, WORLD_H - 60], [WORLD_W - 24, WORLD_H - 60]
        ];
        ctx.fillStyle = "#38e8ff";
        for (const [cx, cy] of corners) {
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawCables(ctx, cables, time, windX) {
      ctx.save();
      for (let i = 0; i < cables.length; i++) {
        const c = cables[i];
        const sway = Math.sin(time * c.swayFreq + i) * c.swayAmp + (windX * 0.09);

        // Support pylons at ends
        ctx.fillStyle = "#3a4f69";
        ctx.fillRect(c.x1 - 7, c.y1 - 14, 14, 70);
        ctx.fillRect(c.x2 - 7, c.y2 - 14, 14, 70);

        // Main steel cable catenary
        ctx.strokeStyle = "#8bb4d4";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(c.x1, c.y1);
        ctx.quadraticCurveTo((c.x1 + c.x2) * 0.5, (c.y1 + c.y2) * 0.5 + 12 + sway, c.x2, c.y2);
        ctx.stroke();

        // Highlight cable sheen
        ctx.strokeStyle = "rgba(235, 248, 255, 0.48)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(c.x1, c.y1 - 1.5);
        ctx.quadraticCurveTo((c.x1 + c.x2) * 0.5, (c.y1 + c.y2) * 0.5 + 10.5 + sway, c.x2, c.y2 - 1.5);
        ctx.stroke();

        // Animated background tram car gliding on cable
        const prog = ((time * (0.075 + i * 0.02)) + i * 0.37) % 1;
        const t = prog;
        const bx = (1 - t) * (1 - t) * c.x1 + 2 * (1 - t) * t * ((c.x1 + c.x2) * 0.5) + t * t * c.x2;
        const by = (1 - t) * (1 - t) * c.y1 + 2 * (1 - t) * t * ((c.y1 + c.y2) * 0.5 + 12 + sway) + t * t * c.y2;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(sway * 0.005);
        ctx.strokeStyle = "#95b2cc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 14);
        ctx.stroke();

        ctx.fillStyle = "rgba(25, 58, 92, 0.72)";
        ctx.strokeStyle = "rgba(130, 215, 255, 0.45)";
        ctx.lineWidth = 1.5;
        this._roundRect(ctx, -16, 14, 32, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 224, 130, 0.65)";
        ctx.fillRect(-10, 19, 8, 7);
        ctx.fillRect(2, 19, 8, 7);
        ctx.restore();
      }
      ctx.restore();
    }

    _drawSyncConduits(ctx, gears, time) {
      const groups = {};
      for (const g of gears) {
        if (!g.syncGroup) continue;
        groups[g.syncGroup] = groups[g.syncGroup] || [];
        groups[g.syncGroup].push(g);
      }

      ctx.save();
      for (const key of Object.keys(groups)) {
        const list = groups[key];
        if (list.length < 2) continue;
        const a = list[0];
        const b = list[1];
        const anySyncing = list.some((g) => g.state === "sync_wait");
        const allLocked = list.every((g) => g.state === "frozen");

        ctx.strokeStyle = allLocked
          ? "rgba(52, 245, 168, 0.7)"
          : anySyncing
          ? "rgba(255, 209, 92, 0.9)"
          : "rgba(255, 209, 92, 0.35)";
        ctx.lineWidth = anySyncing ? 4 : 2.5;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -time * 48;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawStation(ctx, st, unlocked, time) {
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(time * 5);

      // Glow aura
      if (unlocked) {
        const g = ctx.createRadialGradient(
          st.x + st.w * 0.5,
          st.y + st.h * 0.5,
          10,
          st.x + st.w * 0.5,
          st.y + st.h * 0.5,
          95
        );
        g.addColorStop(0, `rgba(52, 245, 168, ${0.38 + pulse * 0.2})`);
        g.addColorStop(1, "rgba(52, 245, 168, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(st.x + st.w * 0.5, st.y + st.h * 0.5, 95, 0, Math.PI * 2);
        ctx.fill();
      }

      // Station chalet roof
      ctx.fillStyle = unlocked ? "#1d5d58" : "#2e3d52";
      ctx.strokeStyle = unlocked ? "#34f5a8" : "#6b88a8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(st.x - 10, st.y + 18);
      ctx.lineTo(st.x + st.w * 0.5, st.y - 16);
      ctx.lineTo(st.x + st.w + 10, st.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Station body
      ctx.fillStyle = "#14273e";
      this._roundRect(ctx, st.x, st.y + 16, st.w, st.h - 16, 8);
      ctx.fill();
      ctx.stroke();

      // Boarding portal door
      ctx.fillStyle = unlocked ? `rgba(52, 245, 168, ${0.42 + pulse * 0.35})` : "rgba(255, 159, 67, 0.2)";
      this._roundRect(ctx, st.x + 22, st.y + 32, st.w - 44, st.h - 32, 6);
      ctx.fill();

      // Summit Flag
      if (st.isSummit) {
        ctx.strokeStyle = "#e6f5ff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(st.x + st.w * 0.5, st.y - 16);
        ctx.lineTo(st.x + st.w * 0.5, st.y - 44);
        ctx.stroke();
        ctx.fillStyle = "#ffd15c";
        ctx.beginPath();
        ctx.moveTo(st.x + st.w * 0.5, st.y - 44);
        ctx.lineTo(st.x + st.w * 0.5 + 24, st.y - 36);
        ctx.lineTo(st.x + st.w * 0.5, st.y - 28);
        ctx.closePath();
        ctx.fill();
      }

      // Label
      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = unlocked ? "#34f5a8" : "#ffbe76";
      ctx.fillText(unlocked ? "BOARD NOW!" : "LOCKED", st.x + st.w * 0.5, st.y + 12);

      ctx.restore();
    }

    _drawPlatforms(ctx, platforms, windGustRatio, time) {
      ctx.save();
      for (const p of platforms) {
        const isIce = p.type === "ice";
        const isMoving = p.type === "moving";
        const isWall = p.type === "wall";

        // Gondola suspension hanger if moving
        if (isMoving) {
          ctx.strokeStyle = p.unstableWind && windGustRatio > 0.72 ? "#ff9f43" : "#89b8dc";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x + p.w * 0.25, p.y);
          ctx.lineTo(p.x + p.w * 0.5, p.y - 38);
          ctx.lineTo(p.x + p.w * 0.75, p.y);
          ctx.stroke();
        }

        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
        if (isIce) {
          grad.addColorStop(0, "#bff5ff");
          grad.addColorStop(1, "#4aa3cc");
        } else if (isMoving) {
          grad.addColorStop(0, "#4c6c8f");
          grad.addColorStop(1, "#253b54");
        } else if (isWall) {
          grad.addColorStop(0, "#37557a");
          grad.addColorStop(1, "#1e324b");
        } else {
          grad.addColorStop(0, "#4f6d8a");
          grad.addColorStop(1, "#23364b");
        }

        ctx.fillStyle = grad;
        ctx.strokeStyle = isIce
          ? "#e6fcff"
          : p.unstableWind && windGustRatio > 0.72
          ? "#ffb347"
          : isWall
          ? "#6dd6ff"
          : "#8cb5d8";
        ctx.lineWidth = 2;

        this._roundRect(ctx, p.x, p.y, p.w, p.h, 6);
        ctx.fill();
        ctx.stroke();

        // Surface detail
        if (isIce) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
          ctx.fillRect(p.x + 6, p.y + 3, p.w - 12, 4);
        } else if (p.w >= p.h) {
          // Snow dusting on horizontal ledges
          ctx.fillStyle = "rgba(235, 248, 255, 0.75)";
          ctx.fillRect(p.x + 4, p.y, p.w - 8, 4);
        }

        // Unstable wind sway pulse
        if (p.unstableWind && windGustRatio > 0.72) {
          ctx.fillStyle = `rgba(255, 160, 67, ${0.15 + 0.12 * Math.sin(time * 12)})`;
          this._roundRect(ctx, p.x, p.y, p.w, p.h, 6);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawHazards(ctx, hazards, time) {
      ctx.save();
      for (const h of hazards) {
        if (h.type === "spikes") {
          const count = Math.max(3, Math.floor(h.w / 18));
          const step = h.w / count;
          ctx.fillStyle = "#ff4d6d";
          ctx.strokeStyle = "#ffd0d8";
          ctx.lineWidth = 1.4;
          for (let i = 0; i < count; i++) {
            const sx = h.x + i * step;
            ctx.beginPath();
            ctx.moveTo(sx, h.y + h.h);
            ctx.lineTo(sx + step * 0.5, h.y);
            ctx.lineTo(sx + step, h.y + h.h);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else if (h.type === "drone") {
          const cx = h.x + h.w * 0.5;
          const cy = h.y + h.h * 0.5;
          ctx.translate(cx, cy);
          ctx.fillStyle = "#ff4d6d";
          ctx.strokeStyle = "#ffe0e6";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, h.w * 0.5, h.h * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Spinning hazard blades
          ctx.strokeStyle = "#ffd15c";
          ctx.lineWidth = 2.5;
          for (let b = 0; b < 4; b++) {
            const a = time * 8 + (b * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * (h.w * 0.65), Math.sin(a) * (h.h * 0.85));
            ctx.stroke();
          }
          ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
          ctx.translate(this.offsetX, this.offsetY);
          ctx.scale(this.scale, this.scale);
        }
      }
      ctx.restore();
    }

    _drawGears(ctx, gears, targetGearId, player, time) {
      for (const g of gears) {
        ctx.save();

        // Sliding rail track if gear moves along a rail
        if (g.rail) {
          ctx.strokeStyle = "rgba(170, 215, 255, 0.4)";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(g.baseX - g.rail.dx, g.baseY - g.rail.dy);
          ctx.lineTo(g.baseX + g.rail.dx, g.baseY + g.rail.dy);
          ctx.stroke();
        }

        const isTarget = g.id === targetGearId;
        const dist = Math.hypot(player.x - g.x, player.y - g.y);
        const inRange = dist <= 390;

        // Target lock ring
        if (isTarget && g.state !== "frozen") {
          ctx.strokeStyle = inRange ? "#38e8ff" : "rgba(255, 190, 118, 0.7)";
          ctx.lineWidth = 2.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.radius + 17 + Math.sin(time * 7) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Gear body rotation
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.angle);

        // Gear teeth
        const teeth = 14;
        ctx.fillStyle = g.state === "frozen" ? "#1d574c" : g.state === "jammed" ? "#5a1d2a" : "#3a4d63";
        ctx.strokeStyle = g.state === "frozen" ? "#34f5a8" : g.state === "jammed" ? "#ff5470" : "#9cc2e0";
        ctx.lineWidth = 2;
        for (let i = 0; i < teeth; i++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * i) / teeth);
          ctx.fillRect(-5, -g.radius - 7, 10, 11);
          ctx.strokeRect(-5, -g.radius - 7, 10, 11);
          ctx.restore();
        }

        // Outer metallic disc
        ctx.beginPath();
        ctx.arc(0, 0, g.radius, 0, Math.PI * 2);
        ctx.fillStyle = g.state === "frozen" ? "#153d38" : "#1c2d42";
        ctx.fill();
        ctx.stroke();

        // Danger arc (red/amber) & Safe Boarding Arc (emerald green) around rim
        // In gear local coordinates, safe gap is centered at angle 0 (pointing right before rotation),
        // Wait: let's center safe gap at angle 0 in local space so gear.angle directly gives safe gap world angle!
        ctx.lineWidth = 11;
        // Unsafe danger arc
        ctx.strokeStyle = g.state === "frozen" ? "rgba(52, 245, 168, 0.35)" : "rgba(255, 84, 112, 0.85)";
        ctx.beginPath();
        ctx.arc(0, 0, g.radius - 7, g.safeArc * 0.5, Math.PI * 2 - g.safeArc * 0.5);
        ctx.stroke();

        // Safe boarding gap arc
        ctx.strokeStyle = g.state === "sync_wait" ? "#ffd15c" : "#34f5a8";
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.arc(0, 0, g.radius - 7, -g.safeArc * 0.5, g.safeArc * 0.5);
        ctx.stroke();

        // Perfect timing inner gold sweet spot
        ctx.strokeStyle = "#fff199";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, g.radius - 7, -g.safeArc * 0.16, g.safeArc * 0.16);
        ctx.stroke();

        // Inner spokes
        ctx.strokeStyle = g.state === "frozen" ? "#34f5a8" : "#6789ab";
        ctx.lineWidth = 4;
        for (let s = 0; s < 4; s++) {
          const sa = (s * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(sa) * (g.radius - 16), Math.sin(sa) * (g.radius - 16));
          ctx.stroke();
        }

        // Center hub
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fillStyle = g.state === "frozen" ? "#34f5a8" : g.state === "sync_wait" ? "#ffd15c" : "#7fa5c7";
        ctx.fill();

        ctx.restore();

        // Fixed Top Alignment Gate Pointer (in world space)
        const gx = g.x + Math.cos(g.gateAngle) * (g.radius + 13);
        const gy = g.y + Math.sin(g.gateAngle) * (g.radius + 13);
        const alignedNow = this._isSafeAligned(g);

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(g.gateAngle + Math.PI / 2);
        ctx.fillStyle = g.state === "frozen" ? "#34f5a8" : alignedNow ? "#7dffb8" : "#ff5470";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 11);
        ctx.lineTo(-9, -7);
        ctx.lineTo(9, -7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Sync timer countdown ring if in sync_wait
        if (g.state === "sync_wait" && g.syncTime) {
          const ratio = Math.max(0, g.syncTimer / g.syncTime);
          ctx.strokeStyle = "#ffd15c";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.radius + 23, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
          ctx.stroke();
        }

        // Gear label & status pill
        ctx.font = '700 11px "Segoe UI", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = g.state === "frozen" ? "#34f5a8" : g.state === "sync_wait" ? "#ffd15c" : "#d8eeff";
        const statusStr =
          g.state === "frozen"
            ? "LOCKED ✓"
            : g.state === "sync_wait"
            ? `SYNC ${g.syncTimer.toFixed(1)}s`
            : g.state === "jammed"
            ? "UNSAFE!"
            : g.label;
        ctx.fillText(statusStr, g.x, g.y + g.radius + 26);

        ctx.restore();
      }
    }

    _isSafeAligned(g) {
      let diff = (g.angle - g.gateAngle) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return Math.abs(diff) <= g.safeArc * 0.5;
    }

    _drawTargetLine(ctx, player, gears, targetGearId) {
      const target = gears.find((g) => g.id === targetGearId && g.state !== "frozen");
      if (!target) return;

      const dist = Math.hypot(player.x - target.x, player.y - target.y);
      const inRange = dist <= 390;

      ctx.save();
      ctx.strokeStyle = inRange ? "rgba(56, 232, 255, 0.5)" : "rgba(255, 180, 90, 0.3)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.restore();
    }

    _drawPlayer(ctx, p, gravityDir, time) {
      ctx.save();

      // Invulnerability blink
      if (p.invuln > 0 && Math.floor(time * 16) % 2 === 0) {
        ctx.globalAlpha = 0.4;
      }

      // Subtle strobe range indicator around player
      ctx.strokeStyle = "rgba(56, 232, 255, 0.11)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 390, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.translate(p.x, p.y);
      // Rotate pod subtly to match gravity orientation
      ctx.rotate(gravityDir * (Math.PI / 2));

      // Thruster flame when moving
      if (Math.hypot(p.vx, p.vy) > 45) {
        ctx.fillStyle = "rgba(56, 232, 255, 0.72)";
        ctx.beginPath();
        ctx.moveTo(-7, 15);
        ctx.lineTo(0, 25 + Math.sin(time * 35) * 4);
        ctx.lineTo(7, 15);
        ctx.closePath();
        ctx.fill();
      }

      // Outer chassis of Stroboscope Pod
      ctx.fillStyle = "#193b5c";
      ctx.strokeStyle = "#38e8ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Shutter disc lens core
      ctx.fillStyle = p.flashGlow > 0 ? "#ffffff" : "#ffd15c";
      ctx.beginPath();
      ctx.arc(0, -2, 8, 0, Math.PI * 2);
      ctx.fill();

      // Lens iris blades
      ctx.strokeStyle = "#082036";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -2, 8, time * 2.5, time * 2.5 + Math.PI);
      ctx.stroke();

      // Gravity foot skids
      ctx.fillStyle = "#95c7eb";
      ctx.fillRect(-12, 13, 24, 4);

      ctx.restore();
    }

    _drawSummitTramCelebration(ctx, station, prog, time) {
      ctx.save();
      // Animated mountain tram car gliding up into the summit station
      const startX = 180;
      const startY = 470;
      const endX = station.x + station.w * 0.5;
      const endY = station.y + station.h * 0.55;
      const cx = startX + (endX - startX) * Math.min(1, prog * 1.15);
      const cy = startY + (endY - startY) * Math.min(1, prog * 1.15);

      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(time * 4) * 0.04);
      ctx.fillStyle = "#ffd15c";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      this._roundRect(ctx, -28, -16, 56, 32, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0b223d";
      ctx.fillRect(-18, -10, 14, 12);
      ctx.fillRect(4, -10, 14, 12);
      ctx.restore();
    }

    _roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }
  }

  global.CSSG = global.CSSG || {};
  global.CSSG.WORLD_W = WORLD_W;
  global.CSSG.WORLD_H = WORLD_H;
  global.CSSG.GameRenderer = GameRenderer;
})(window);
