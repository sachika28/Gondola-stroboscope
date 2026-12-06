/**
 * Particle, Shutter Disc, Strobe Ring, and Floating Text System.
 */
(function (global) {
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.rings = [];
      this.discs = [];
      this.texts = [];
      this.snow = [];
      this.windStreaks = [];
      this._initAmbient();
    }

    _initAmbient() {
      for (let i = 0; i < 65; i++) {
        this.snow.push({
          x: Math.random() * 1200,
          y: Math.random() * 680,
          r: 1.2 + Math.random() * 2.6,
          speedY: 22 + Math.random() * 44,
          drift: Math.random() * Math.PI * 2,
          alpha: 0.35 + Math.random() * 0.55
        });
      }
      for (let i = 0; i < 24; i++) {
        this.windStreaks.push({
          x: Math.random() * 1200,
          y: 40 + Math.random() * 600,
          len: 35 + Math.random() * 75,
          speed: 180 + Math.random() * 220,
          alpha: 0.1 + Math.random() * 0.25
        });
      }
    }

    clearTransient() {
      this.particles = [];
      this.rings = [];
      this.discs = [];
      this.texts = [];
    }

    spawnBurst(x, y, color, count = 18, speed = 170, size = 4) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const mag = speed * (0.4 + Math.random() * 0.75);
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          color,
          size: size * (0.6 + Math.random() * 0.8),
          gravity: 110
        });
      }
    }

    spawnFirework(x, y) {
      const palette = ["#ffd15c", "#38e8ff", "#34f5a8", "#ff6b9d", "#ffffff"];
      const color = palette[Math.floor(Math.random() * palette.length)];
      this.spawnBurst(x, y, color, 28, 220, 4.5);
      this.spawnRing(x, y, color, 90, 0.55, 3);
    }

    spawnRing(x, y, color = "#38e8ff", maxRadius = 110, duration = 0.45, lineWidth = 4) {
      this.rings.push({
        x,
        y,
        r: 12,
        maxRadius,
        life: duration,
        maxLife: duration,
        color,
        lineWidth
      });
    }

    spawnShutterDisc(sx, sy, tx, ty, color = "#38e8ff") {
      this.discs.push({
        sx,
        sy,
        tx,
        ty,
        t: 0,
        duration: 0.16,
        color
      });
    }

    spawnText(x, y, text, color = "#ffffff", size = 16) {
      this.texts.push({
        x,
        y,
        vy: -48,
        text,
        color,
        size,
        life: 1.15,
        maxLife: 1.15
      });
    }

    update(dt, windX = 0, stormLevel = 0) {
      // Ambient snow
      const snowBoost = 1 + stormLevel * 0.85;
      for (const s of this.snow) {
        s.drift += dt * 2.2;
        s.x += (windX * 1.15 + Math.sin(s.drift) * 16) * dt;
        s.y += s.speedY * snowBoost * dt;
        if (s.y > 690) {
          s.y = -10;
          s.x = Math.random() * 1200;
        }
        if (s.x > 1220) s.x = -20;
        if (s.x < -20) s.x = 1220;
      }

      // Wind streaks
      const absWind = Math.abs(windX);
      if (absWind > 12) {
        const dir = windX >= 0 ? 1 : -1;
        for (const w of this.windStreaks) {
          w.x += dir * (w.speed + absWind * 2.4) * dt;
          if (dir > 0 && w.x - w.len > 1220) {
            w.x = -w.len;
            w.y = 40 + Math.random() * 600;
          } else if (dir < 0 && w.x + w.len < -20) {
            w.x = 1220 + w.len;
            w.y = 40 + Math.random() * 600;
          }
        }
      }

      // Transient particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      // Expanding strobe rings
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        if (r.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        const progress = 1 - r.life / r.maxLife;
        r.r = 12 + (r.maxRadius - 12) * progress;
      }

      // Shutter disc beams
      for (let i = this.discs.length - 1; i >= 0; i--) {
        const d = this.discs[i];
        d.t += dt;
        if (d.t >= d.duration) {
          this.discs.splice(i, 1);
        }
      }

      // Floating text
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const txt = this.texts[i];
        txt.life -= dt;
        if (txt.life <= 0) {
          this.texts.splice(i, 1);
          continue;
        }
        txt.y += txt.vy * dt;
      }
    }

    drawAmbient(ctx, windX = 0, stormLevel = 0) {
      // Wind streaks
      const absWind = Math.abs(windX);
      if (absWind > 12) {
        const dir = windX >= 0 ? 1 : -1;
        const windAlphaScale = Math.min(1, absWind / 120);
        ctx.save();
        ctx.lineCap = "round";
        for (const w of this.windStreaks) {
          ctx.strokeStyle = `rgba(205, 244, 255, ${w.alpha * windAlphaScale})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(w.x, w.y);
          ctx.lineTo(w.x - dir * w.len, w.y + Math.sin(w.x * 0.01) * 4);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Snow particles
      ctx.save();
      const count = stormLevel > 0 ? this.snow.length : Math.floor(this.snow.length * 0.55);
      for (let i = 0; i < count; i++) {
        const s = this.snow[i];
        ctx.fillStyle = `rgba(240, 249, 255, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawForeground(ctx) {
      ctx.save();

      // Shutter discs in flight
      for (const d of this.discs) {
        const p = Math.min(1, d.t / d.duration);
        const cx = d.sx + (d.tx - d.sx) * p;
        const cy = d.sy + (d.ty - d.sy) * p;

        ctx.strokeStyle = d.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.moveTo(d.sx, d.sy);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 13, p * 8, p * 8 + Math.PI * 1.4);
        ctx.stroke();
      }

      // Expanding rings
      for (const r of this.rings) {
        const alpha = Math.max(0, r.life / r.maxLife);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.lineWidth;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Particles
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating texts
      ctx.textAlign = "center";
      for (const txt of this.texts) {
        ctx.globalAlpha = Math.min(1, (txt.life / txt.maxLife) * 1.4);
        ctx.font = `900 ${txt.size}px "Segoe UI", sans-serif`;
        ctx.fillStyle = "rgba(3, 14, 28, 0.85)";
        ctx.fillText(txt.text, txt.x + 1.5, txt.y + 1.5);
        ctx.fillStyle = txt.color;
        ctx.fillText(txt.text, txt.x, txt.y);
      }

      ctx.restore();
    }
  }

  global.CSSG = global.CSSG || {};
  global.CSSG.ParticleSystem = ParticleSystem;
})(window);
