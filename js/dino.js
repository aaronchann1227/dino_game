import C from './constants.js';

const STAND_H  = 47;
const CROUCH_H = 26;

export default class Dino {
  constructor(ctx, colorTheme) {
    this.ctx = ctx;
    this.colorTheme = colorTheme;
    this.x = C.DINO_X;
    this.y = C.GROUND_Y;
    this.vy = 0;
    this.isGrounded = true;
    this.wasGrounded = true;
    this.state = 'idle';
    this.animFrame = 0;
    this.animTimer = 0;
    this.blinkTimer = 0;
    this.blinking = false;
    this.W = 44;
    this.H = STAND_H;
  }

  getHitbox() {
    return { x: this.x, y: this.y - this.H, w: this.W, h: this.H };
  }

  jump() {
    if (!this.isGrounded) return false;
    this.vy = C.JUMP_VELOCITY;
    this.isGrounded = false;
    this.state = 'jumping';
    this.H = STAND_H;
    return true;
  }

  cutJump() {
    if (this.vy < -5) this.vy = -5;
  }

  crouch() {
    if (!this.isGrounded || this.state === 'dead') return;
    this.state = 'crouching';
    this.H = CROUCH_H;
  }

  uncrouch() {
    if (this.state !== 'crouching') return;
    this.state = 'running';
    this.H = STAND_H;
  }

  update(dt) {
    this.wasGrounded = this.isGrounded;

    if (!this.isGrounded) {
      this.vy += C.GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= C.GROUND_Y) {
        this.y = C.GROUND_Y;
        this.vy = 0;
        this.isGrounded = true;
        if (this.state !== 'dead') this.state = 'running';
      }
    }

    if (this.state === 'running' || this.state === 'crouching') {
      this.animTimer += dt;
      if (this.animTimer >= 7) {
        this.animFrame = 1 - this.animFrame;
        this.animTimer = 0;
      }
    }

    if (this.state === 'idle') {
      this.blinkTimer += dt;
      if (this.blinkTimer > 180) {
        this.blinking = !this.blinking;
        this.blinkTimer = 0;
      }
    }
  }

  die() {
    this.state = 'dead';
    this.H = STAND_H;
  }

  reset() {
    this.y = C.GROUND_Y;
    this.vy = 0;
    this.isGrounded = true;
    this.wasGrounded = true;
    this.state = 'idle';
    this.animFrame = 0;
    this.animTimer = 0;
    this.blinkTimer = 0;
    this.blinking = false;
    this.H = STAND_H;
  }

  draw() {
    const { ctx, x, y, state, animFrame, blinking } = this;
    const bx = x;
    const by = y - this.H;

    const GREEN  = '#1a1a1a';
    const DGREEN = '#000000';
    const LGREE  = '#555555';
    const WHITE  = '#ffffff';
    const BLACK  = '#222222';

    const r = (col, rx, ry, rw, rh) => {
      ctx.fillStyle = col;
      ctx.fillRect(bx + rx, by + ry, rw, rh);
    };

    if (state === 'crouching') {
      this._drawCrouching(r, WHITE, BLACK, GREEN, DGREEN, LGREE, animFrame);
    } else {
      this._drawStanding(r, WHITE, BLACK, GREEN, DGREEN, LGREE, state, animFrame, blinking);
    }
  }

  _drawStanding(r, WHITE, BLACK, GREEN, DGREEN, LGREE, state, animFrame, blinking) {
    // Tail
    r(GREEN,  0, 21,  7,  8);
    r(GREEN,  0, 27,  4,  6);
    r(GREEN,  1, 31,  2,  3);

    // Body
    r(GREEN,  2, 19, 25, 17);
    r(LGREE,  5, 23, 14,  9);

    // Tiny arms
    r(DGREEN, 20, 21,  9,  4);
    r(DGREEN, 23, 25,  6,  3);
    r(DGREEN, 22, 28,  5,  2);

    // Neck
    r(GREEN,  12, 10,  9, 12);

    // Skull
    r(GREEN,  15,  0, 27, 14);

    // Jaw
    r(GREEN,  20,  9, 22,  9);

    // Eye
    if (state === 'dead') {
      r(WHITE, 18,  2,  9,  7);
      r(BLACK, 18,  2,  3,  3);
      r(BLACK, 24,  2,  3,  3);
      r(BLACK, 21,  4,  3,  3);
      r(BLACK, 18,  6,  3,  3);
      r(BLACK, 24,  6,  3,  3);
    } else if (!blinking) {
      r(WHITE, 18,  2,  9,  7);
      r(BLACK, 20,  3,  6,  5);
      r(WHITE, 21,  4,  3,  2);
    }

    // Nostril
    r(DGREEN, 36,  6,  2,  2);

    // Teeth
    r(WHITE,  24, 17,  3,  3);
    r(WHITE,  29, 17,  3,  3);
    r(WHITE,  35, 17,  3,  3);

    // Legs
    if (state === 'running') {
      if (animFrame === 0) {
        r(GREEN,   7, 36, 11,  7);
        r(DGREEN,  3, 43, 17,  4);
        r(GREEN,  22, 36, 11,  5);
        r(DGREEN, 20, 40, 13,  4);
      } else {
        r(GREEN,   7, 36, 11,  5);
        r(DGREEN,  8, 40, 13,  4);
        r(GREEN,  22, 36, 11,  7);
        r(DGREEN, 20, 43, 17,  4);
      }
    } else {
      r(GREEN,   7, 36, 11,  7);
      r(GREEN,  22, 36, 11,  7);
      r(DGREEN,  3, 43, 17,  4);
      r(DGREEN, 20, 43, 17,  4);
    }
  }

  _drawCrouching(r, WHITE, BLACK, GREEN, DGREEN, LGREE, animFrame) {
    // H=26, character is flattened and low to the ground

    // Tail (low)
    r(GREEN,  0,  9,  6,  8);
    r(GREEN,  0, 14,  4,  5);
    r(GREEN,  1, 18,  2,  3);

    // Body (long and flat)
    r(GREEN,  2,  7, 26, 13);
    r(LGREE,  5, 10, 15,  7);

    // Tiny arms
    r(DGREEN, 20,  8,  8,  3);
    r(DGREEN, 22, 11,  6,  2);

    // Neck (short)
    r(GREEN,  13,  3,  8,  6);

    // Skull (flatter)
    r(GREEN,  15,  0, 27, 10);

    // Jaw
    r(GREEN,  21,  6, 21,  7);

    // Eye
    r(WHITE, 18,  1,  9,  5);
    r(BLACK, 20,  2,  6,  4);
    r(WHITE, 21,  2,  3,  2);

    // Nostril
    r(DGREEN, 36,  4,  2,  2);

    // Teeth
    r(WHITE,  25, 12,  3,  2);
    r(WHITE,  30, 12,  3,  2);
    r(WHITE,  35, 12,  3,  2);

    // Legs (crouching, shorter stride)
    if (animFrame === 0) {
      r(GREEN,   7, 19, 10,  4);
      r(DGREEN,  3, 23, 15,  3);
      r(GREEN,  22, 19, 10,  2);
      r(DGREEN, 20, 21, 12,  3);
    } else {
      r(GREEN,   7, 19, 10,  2);
      r(DGREEN,  8, 21, 12,  3);
      r(GREEN,  22, 19, 10,  4);
      r(DGREEN, 20, 23, 15,  3);
    }
  }
}
