import C from './constants.js';
import Dino from './dino.js';
import Ground from './ground.js';
import ScoreManager from './score.js';
import ParticleSystem from './particles.js';
import Renderer, { colorTheme } from './renderer.js';
import InputManager from './input.js';
import { createObstacle } from './obstacle.js';
import { checkCollisions } from './collision.js';
import { saveScore, getLeaderboard, signOut } from './supabase.js';

export default class Game {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.state = 'idle';
    this.speed = C.INITIAL_SPEED;
    this.obstacles = [];
    this.nextObstacleIn = 80;
    this.isNight = false;
    this._userId = null;
  this._userEmail = null;
    this._lastTs = null;
    this._rafId = null;

    this.renderer = new Renderer(ctx, canvas);
    this.input = new InputManager(canvas);
    this.ground = new Ground(ctx, colorTheme);
    this.dino = new Dino(ctx, colorTheme);
    this.score = new ScoreManager();
    this.particles = new ParticleSystem(ctx);

    this._loop = this._loop.bind(this);

    document.getElementById('restart-btn').addEventListener('click', () => {
      if (this.state === 'gameover') this._startGame();
    });
    document.getElementById('logout-btn')?.addEventListener('click', async () => {
      await signOut();
      document.getElementById('auth-modal').style.display = 'flex';
      this._pause();
    });
  }

  setUser(user) {
    this._userId = user?.id ?? null;
    this._userEmail = user?.email ?? null;
  }

  start() {
    this.renderer.drawStartScreen();
    this._rafId = requestAnimationFrame(this._loop);
  }

  _pause() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = null;
    this._lastTs = null;
  }

  _loop(ts) {
    this._rafId = requestAnimationFrame(this._loop);
    if (!this._lastTs) { this._lastTs = ts; return; }
    const rawDt = (ts - this._lastTs) / 16.667;
    const dt = Math.min(rawDt, 3);
    this._lastTs = ts;
    this._update(dt);
    this._draw();
  }

  _update(dt) {
    const jumped = this.input.jumpPressed;
    this.input.update();

    if (this.state === 'idle') {
      if (jumped) this._startGame();
      return;
    }
    if (this.state !== 'running') return;

    if (jumped) {
      if (this.dino.jump()) this.particles.emit(this.dino.x + 10, C.GROUND_Y, 'jump');
    }

    if (!this.input.jumpHeld && !this.dino.isGrounded && this.dino.vy < 0) {
      this.dino.cutJump();
    }

    if (!jumped && this.input.crouchHeld) {
      this.dino.crouch();
    } else {
      this.dino.uncrouch();
    }

    this.ground.update(this.speed);
    this.dino.update(dt);

    if (!this.dino.wasGrounded && this.dino.isGrounded) {
      this.particles.emit(this.dino.x + 10, C.GROUND_Y, 'land');
    }

    this.particles.update(dt);

    for (const obs of this.obstacles) obs.update(dt);
    this.obstacles = this.obstacles.filter(o => !o.isOffScreen());

    this.nextObstacleIn -= dt;
    if (this.nextObstacleIn <= 0) this._spawnObstacle();

    this.score.update(this.speed);
    if (this.score.checkMilestone()) {
      this.isNight = !this.isNight;
      this.renderer.setNightMode(this.isNight);
    }

    this.speed = Math.min(C.INITIAL_SPEED + this.score.displayScore * C.SPEED_SCORE_FACTOR, C.MAX_SPEED);

    if (checkCollisions(this.dino.getHitbox(), this.obstacles)) {
      this._gameOver();
    }
  }

  _draw() {
    this.renderer.clear();
    this.renderer.drawBackground();
    this.particles.draw();
    this.ground.draw();
    this.dino.draw();
    for (const obs of this.obstacles) obs.draw();
    this.renderer.drawHUD(this.score.getDisplay());
  }

  _startGame() {
    this.state = 'running';
    this.speed = C.INITIAL_SPEED;
    this.obstacles = [];
    this.nextObstacleIn = 80;
    this.isNight = false;
    this.renderer.setNightMode(false);
    this.dino.reset();
    this.dino.state = 'running';
    this.ground.reset();
    this.score.reset();
    this.particles.reset();
    this.renderer.hideMessage();
  }

  async _gameOver() {
    this.state = 'gameover';
    this.dino.die();
    this.score.saveHighScore();
    this.renderer.drawGameOver();

    if (this._userId) {
      try {
        await saveScore(this._userId, this._userEmail, this.score.displayScore);
        const lb = await getLeaderboard();
        this.renderer.drawLeaderboard(lb);
      } catch {}
    }
  }

  _spawnObstacle() {
    const obs = createObstacle(this.ctx, colorTheme, this.speed, this.score.displayScore);
    this.obstacles.push(obs);
    const gapFrames = C.OBSTACLE_MIN_GAP + Math.random() * (C.OBSTACLE_MAX_GAP - C.OBSTACLE_MIN_GAP);
    this.nextObstacleIn = gapFrames / this.speed;
  }
}
