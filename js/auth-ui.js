import { isConfigured, getSession, signIn, signUp } from './supabase.js';

export default class AuthUI {
  constructor(onAuthSuccess) {
    this._onAuthSuccess = onAuthSuccess;
    this._modal = document.getElementById('auth-modal');
    this._form = document.getElementById('auth-form');
    this._emailInput = document.getElementById('auth-email');
    this._passInput = document.getElementById('auth-password');
    this._submitBtn = document.getElementById('auth-submit');
    this._toggleBtn = document.getElementById('auth-toggle');
    this._errorEl = document.getElementById('auth-error');
    this._isLogin = true;

    this._form.addEventListener('submit', (e) => { e.preventDefault(); this._submit(); });
    this._toggleBtn.addEventListener('click', () => this._toggle());
  }

  show() { this._modal.style.display = 'flex'; }
  hide() { this._modal.style.display = 'none'; }

  async init() {
    if (!isConfigured) {
      this._onAuthSuccess(null);
      return;
    }
    const session = await getSession();
    if (session) {
      this._onAuthSuccess(session.user);
    } else {
      this.show();
    }
  }

  _toggle() {
    this._isLogin = !this._isLogin;
    this._submitBtn.textContent = this._isLogin ? 'Log In' : 'Sign Up';
    this._toggleBtn.textContent = this._isLogin
      ? 'Need an account? Sign up'
      : 'Have an account? Log in';
    this._errorEl.textContent = '';
  }

  async _submit() {
    const email = this._emailInput.value.trim();
    const password = this._passInput.value;
    this._errorEl.textContent = '';
    this._submitBtn.disabled = true;

    try {
      const result = this._isLogin
        ? await signIn(email, password)
        : await signUp(email, password);

      if (result.error) throw result.error;

      const user = result.data?.user;
      if (!user) {
        this._errorEl.textContent = 'Check your email to confirm your account.';
        return;
      }
      this.hide();
      this._onAuthSuccess(user);
    } catch (err) {
      this._errorEl.textContent = err.message || 'Authentication failed.';
    } finally {
      this._submitBtn.disabled = false;
    }
  }
}
