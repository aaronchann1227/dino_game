import C from './constants.js';

export default class ScoreManager {
  constructor() {
    this.score = 0;
    this.displayScore = 0;
    this._lastMilestone = 0;
    this.highScore = this._loadHigh();
  }

  update(speed) {
    this.score += speed * C.SCORE_RATE_FACTOR;
    this.displayScore = Math.floor(this.score);
  }

  checkMilestone() {
    const milestone = Math.floor(this.displayScore / C.DAY_NIGHT_INTERVAL);
    if (milestone > this._lastMilestone) {
      this._lastMilestone = milestone;
      return true;
    }
    return false;
  }

  saveHighScore() {
    if (this.displayScore > this.highScore) {
      this.highScore = this.displayScore;
      try { localStorage.setItem('dino_highscore', this.highScore); } catch {}
    }
  }

  reset() {
    this.score = 0;
    this.displayScore = 0;
    this._lastMilestone = 0;
    this.highScore = this._loadHigh();
  }

  getDisplay() {
    return { score: this.displayScore, highScore: this.highScore };
  }

  _loadHigh() {
    try { return parseInt(localStorage.getItem('dino_highscore') || '0', 10); } catch { return 0; }
  }
}
