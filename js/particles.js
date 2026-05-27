import C from './constants.js';

export default class ParticleSystem {
  constructor(ctx) {
    this.ctx = ctx;
    this.particles = [];
  }

  emit(x, y, type) {
    const count = type === 'jump' ? C.PARTICLE_COUNT_JUMP : C.PARTICLE_COUNT_LAND;
    for (let i = 0; i < count; i++) {
      const angle = type === 'jump'
        ? Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 0.6
        : Math.PI + Math.random() * Math.PI;
      const speed = 1 + Math.random() * 2.5;
      this.particles.push({
        x: x + Math.random() * 20,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (type === 'jump' ? 1 : 0),
        life: type === 'jump' ? 25 + Math.random() * 15 : 15 + Math.random() * 10,
        maxLife: type === 'jump' ? 40 : 25,
        size: type === 'jump' ? 2 + Math.random() * 2 : 1 + Math.random() * 2,
      });
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.15 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
  }

  draw() {
    const { ctx } = this;
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * 0.7;
      ctx.fillStyle = '#c2b280';
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  reset() {
    this.particles = [];
  }
}
