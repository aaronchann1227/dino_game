import C from './constants.js';

export const colorTheme = {
  bg: '#f7f7f7',
  ground: '#535353',
  dino: '#535353',
  obstacle: '#535353',
  isNight: false,
};

const DAY = { bg: '#f7f7f7', ground: '#535353', dino: '#535353' };
const NIGHT = { bg: '#1a1a2e', ground: '#888', dino: '#e0e0e0' };

export default class Renderer {
  constructor(ctx, canvas) {
    this.ctx = ctx;
    this.canvas = canvas;
    this._scoreEl = document.getElementById('score-display');
    this._highEl = document.getElementById('highscore-display');
    this._msgPanel = document.getElementById('message-panel');
    this._msgText = document.getElementById('message-text');
    this._lbList = document.getElementById('leaderboard-list');
    this._lbSection = document.getElementById('leaderboard-section');
    this._stars = Array.from({ length: 60 }, () => ({
      x: Math.random() * C.CANVAS_WIDTH,
      y: Math.random() * (C.GROUND_Y - 40),
      size: Math.random() < 0.3 ? 2 : 1,
    }));
  }

  setNightMode(isNight) {
    colorTheme.isNight = isNight;
    const theme = isNight ? NIGHT : DAY;
    Object.assign(colorTheme, theme);
    document.body.classList.toggle('night', isNight);
  }

  clear() {
    this.ctx.clearRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);
  }

  drawBackground() {
    const { ctx } = this;
    ctx.fillStyle = colorTheme.bg;
    ctx.fillRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);
    if (colorTheme.isNight) {
      ctx.fillStyle = '#ffffff';
      for (const s of this._stars) {
        ctx.globalAlpha = 0.6 + Math.random() * 0.4;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
      ctx.globalAlpha = 1;
    }
  }

  drawHUD({ score, highScore }) {
    const fmt = (n) => String(n).padStart(5, '0');
    this._scoreEl.textContent = fmt(score);
    this._highEl.textContent = highScore > 0 ? `HI ${fmt(highScore)}` : '';
  }

  drawStartScreen() {
    this._msgText.textContent = 'Press Space or tap to start';
    this._lbSection && (this._lbSection.style.display = 'none');
    this._msgPanel.style.display = 'flex';
  }

  drawGameOver() {
    this._msgText.textContent = 'GAME OVER';
    this._msgPanel.style.display = 'flex';
  }

  hideMessage() {
    this._msgPanel.style.display = 'none';
  }

  drawLeaderboard(entries) {
    if (!this._lbSection || !this._lbList) return;
    this._lbList.innerHTML = entries
      .map((e, i) => `<li><span class="lb-rank">${i + 1}</span><span class="lb-name">${e.email}</span><span class="lb-score">${String(e.score).padStart(5, '0')}</span></li>`)
      .join('');
    this._lbSection.style.display = 'block';
  }
}
