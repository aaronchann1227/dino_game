import C from './constants.js';

class Obstacle {
  constructor(ctx, colorTheme, speed) {
    this.ctx = ctx;
    this.colorTheme = colorTheme;
    this.speed = speed;
    this.x = C.CANVAS_WIDTH + 20;
  }

  update(dt) {
    this.x -= this.speed * dt;
  }

  isOffScreen() {
    return this.x + this.width < 0;
  }

  getHitbox() { throw new Error('abstract'); }
  draw() { throw new Error('abstract'); }
}

// ─── Cactus ──────────────────────────────────────────────────────────────────

const CACTUS_DEFS = [
  // variant 0: single tall cactus
  [{ x: 0, y: 0, w: 14, h: 50 }, { x: -12, y: 12, w: 12, h: 8 }, { x: 14, y: 18, w: 12, h: 8 }],
  // variant 1: two cacti
  [{ x: 0, y: 0, w: 14, h: 44 }, { x: -10, y: 10, w: 10, h: 7 },
   { x: 20, y: 4, w: 14, h: 50 }, { x: 34, y: 20, w: 10, h: 7 }],
  // variant 2: three cacti cluster
  [{ x: 0, y: 6, w: 12, h: 38 }, { x: -8, y: 14, w: 9, h: 6 },
   { x: 16, y: 0, w: 14, h: 46 }, { x: 30, y: 8, w: 10, h: 6 },
   { x: 44, y: 10, w: 12, h: 36 }, { x: 56, y: 18, w: 8, h: 6 }],
];

export class Cactus extends Obstacle {
  constructor(ctx, colorTheme, speed) {
    super(ctx, colorTheme, speed);
    this.variant = Math.floor(Math.random() * C.CACTUS_VARIANTS);
    const rects = CACTUS_DEFS[this.variant];
    let minX = Infinity, maxX = -Infinity;
    for (const r of rects) { minX = Math.min(minX, r.x); maxX = Math.max(maxX, r.x + r.w); }
    this.width = maxX - minX;
    this._rects = rects;
  }

  getHitbox() {
    const rects = this._rects;
    let minX = Infinity, maxX = -Infinity, minY = Infinity;
    for (const r of rects) {
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.w);
      minY = Math.min(minY, r.y);
    }
    const height = Math.max(...rects.map(r => r.h + r.y)) - minY;
    return { x: this.x + minX, y: C.GROUND_Y - height - minY, w: maxX - minX, h: height };
  }

  draw() {
    const { ctx, colorTheme, x } = this;
    ctx.fillStyle = '#2d7a2d';
    for (const r of this._rects) {
      ctx.fillRect(x + r.x, C.GROUND_Y - r.h - r.y, r.w, r.h);
    }
  }
}

// ─── Pterodactyl ─────────────────────────────────────────────────────────────

export class Pterodactyl extends Obstacle {
  constructor(ctx, colorTheme, speed) {
    super(ctx, colorTheme, speed);
    const heights = C.PTERO_HEIGHTS;
    this.flyY = heights[Math.floor(Math.random() * heights.length)];
    this.width = 46;
    this.height = 26;
    this.wingTimer = 0;
    this.wingUp = true;
  }

  update(dt) {
    super.update(dt);
    this.wingTimer += dt;
    if (this.wingTimer >= 12) { this.wingUp = !this.wingUp; this.wingTimer = 0; }
  }

  getHitbox() {
    return { x: this.x + 4, y: this.flyY - 14, w: 30, h: 18 };
  }

  draw() {
    const { ctx, x, flyY, wingUp } = this;
    const c = this.colorTheme.dino;
    ctx.save();
    ctx.fillStyle = c;

    // Body
    ctx.fillRect(x + 8, flyY - 10, 24, 12);

    // Beak
    ctx.fillRect(x + 32, flyY - 6, 12, 5);

    // Tail
    ctx.fillRect(x, flyY - 4, 10, 5);
    ctx.fillRect(x - 6, flyY - 8, 8, 5);

    // Eye
    ctx.fillStyle = this.colorTheme.bg;
    ctx.fillRect(x + 32, flyY - 8, 5, 5);
    ctx.fillStyle = c;
    ctx.fillRect(x + 34, flyY - 7, 2, 2);

    // Wings
    ctx.fillStyle = c;
    if (wingUp) {
      // Wings up
      ctx.fillRect(x + 10, flyY - 22, 20, 14);
      ctx.fillRect(x + 8, flyY - 18, 6, 10);
    } else {
      // Wings down
      ctx.fillRect(x + 10, flyY + 2, 20, 10);
      ctx.fillRect(x + 8, flyY + 2, 6, 8);
    }

    ctx.restore();
  }
}

// ─── Factory ─────────────────────────────────────────────────────────────────

export function createObstacle(ctx, colorTheme, speed, score) {
  if (score >= C.PTERODACTYL_UNLOCK_SCORE && Math.random() < 0.35) {
    return new Pterodactyl(ctx, colorTheme, speed);
  }
  return new Cactus(ctx, colorTheme, speed);
}
