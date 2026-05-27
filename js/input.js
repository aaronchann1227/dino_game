export default class InputManager {
  constructor(canvas) {
    this._pressed = false;
    this._held = false;
    this._crouchHeld = false;

    this._onKeyDown = (e) => {
      if ((e.code === 'Space' || e.code === 'ArrowUp') && !this._held) {
        e.preventDefault();
        this._pressed = true;
        this._held = true;
      }
      if (e.code === 'ArrowDown' || e.key === 'ArrowDown') {
        e.preventDefault();
        this._crouchHeld = true;
      } else if (e.code === 'KeyS' || e.key === 's') {
        this._crouchHeld = true;
      }
    };
    this._onKeyUp = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') this._held = false;
      if (e.code === 'ArrowDown' || e.key === 'ArrowDown' || e.code === 'KeyS' || e.key === 's') {
        this._crouchHeld = false;
      }
    };
    this._onTouch = (e) => {
      e.preventDefault();
      this._pressed = true;
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('touchstart', this._onTouch, { passive: false });
  }

  get jumpPressed()  { return this._pressed; }
  get jumpHeld()     { return this._held; }
  get crouchHeld()   { return this._crouchHeld; }

  update() {
    this._pressed = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
