import C from './constants.js';

export default class Ground {
  constructor(ctx, colorTheme) {
    this.ctx = ctx;
    this.colorTheme = colorTheme;
    this.offset = 0;
    this.pebbles = Array.from({ length: 35 }, () => ({
      relX: Math.random() * C.CANVAS_WIDTH,
      size: Math.floor(Math.random() * 3) + 1,
      y: C.GROUND_Y + 5 + Math.floor(Math.random() * 8),
    }));
  }

  update(speed) {
    this.offset = (this.offset + speed) % C.CANVAS_WIDTH;
  }

  draw() {
    const { ctx, colorTheme } = this;
    ctx.fillStyle = colorTheme.ground;
    ctx.fillRect(0, C.GROUND_Y, C.CANVAS_WIDTH, 3);
    for (const p of this.pebbles) {
      const x = (p.relX - this.offset + C.CANVAS_WIDTH * 2) % C.CANVAS_WIDTH;
      ctx.fillRect(x, p.y, p.size, p.size);
    }
  }

  reset() {
    this.offset = 0;
  }
}
