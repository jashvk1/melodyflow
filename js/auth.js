/**
 * MelodyFlow — Authentication module (front-end demo)
 *
 * NOTE: This project has no backend, so accounts live in the browser's
 * localStorage and passwords are salted + hashed (SHA-256) before storing.
 * That is fine for a demo/prototype, but real authentication must be done
 * on a server. Swap the functions in `Store` for API calls when you add one.
 *
 * Include this file in the <head> of EVERY page (before other scripts).
 * It redirects to login.html when nobody is signed in.
 */
(function () {
  'use strict';

  var USERS_KEY = 'mf_users';
  var SESSION_KEY = 'mf_session';
  var LOCK_KEY = 'mf_lock';
  var MAX_ATTEMPTS = 5;
  var LOCK_MS = 30 * 1000;

  var onLoginPage = /login\.html$/i.test(location.pathname);

  /* ---------- Safe storage helpers ---------- */
  function read(storage, key) {
    try { return JSON.parse(storage.getItem(key)); } catch (e) { return null; }
  }
  function write(storage, key, value) {
    try { storage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  /* ---------- Hashing ---------- */
  function toHex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function randomSalt() {
    var a = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return toHex(a);
  }
  function fallbackHash(str) { // only used when SubtleCrypto is unavailable (e.g. file://)
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
  }
  function hash(password, salt) {
    var data = salt + ':' + password;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(data)).then(toHex);
    }
    return Promise.resolve(fallbackHash(data));
  }

  /* ---------- Validation ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var Validate = {
    name: function (v) {
      v = (v || '').trim();
      if (!v) return 'Please enter your name.';
      if (v.length < 2) return 'Name must be at least 2 characters.';
      if (v.length > 50) return 'Name must be 50 characters or fewer.';
      return '';
    },
    email: function (v) {
      v = (v || '').trim();
      if (!v) return 'Please enter your email address.';
      if (!EMAIL_RE.test(v)) return 'Enter a valid email, like name@example.com.';
      return '';
    },
    // Used on sign in: only require presence (don't leak password rules)
    passwordRequired: function (v) {
      if (!v) return 'Please enter your password.';
      return '';
    },
    // Used on sign up: enforce strength
    passwordStrong: function (v) {
      if (!v) return 'Please create a password.';
      if (v.length < 8) return 'Use at least 8 characters.';
      if (!/[a-z]/.test(v)) return 'Add a lowercase letter.';
      if (!/[A-Z]/.test(v)) return 'Add an uppercase letter.';
      if (!/[0-9]/.test(v)) return 'Add a number.';
      if (/\s/.test(v)) return 'Password cannot contain spaces.';
      return '';
    },
    confirm: function (v, original) {
      if (!v) return 'Please confirm your password.';
      if (v !== original) return 'Passwords do not match.';
      return '';
    },
    // 0 – 4
    strength: function (v) {
      var s = 0;
      if (!v) return 0;
      if (v.length >= 8) s++;
      if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
      if (/[0-9]/.test(v)) s++;
      if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) s++;
      return s;
    }
  };

  /* ---------- User store ---------- */
  function users() { return read(localStorage, USERS_KEY) || []; }
  function saveUsers(list) { return write(localStorage, USERS_KEY, list); }
  function normEmail(e) { return (e || '').trim().toLowerCase(); }

  // Seed a demo account so the app can be tried right away.
  function seedDemo() {
    if (users().length) return Promise.resolve();
    var salt = randomSalt();
    return hash('Melody@123', salt).then(function (h) {
      saveUsers([{ name: 'Jash', email: 'demo@melodyflow.app', salt: salt, hash: h, createdAt: Date.now() }]);
    });
  }

  /* ---------- Lockout (brute-force throttle) ---------- */
  function lockState() { return read(localStorage, LOCK_KEY) || { fails: 0, until: 0 }; }
  function secondsLocked() {
    var s = lockState();
    var left = Math.ceil((s.until - Date.now()) / 1000);
    return left > 0 ? left : 0;
  }
  function recordFail() {
    var s = lockState();
    if (s.until && s.until <= Date.now()) s = { fails: 0, until: 0 };
    s.fails++;
    if (s.fails >= MAX_ATTEMPTS) { s.until = Date.now() + LOCK_MS; s.fails = 0; }
    write(localStorage, LOCK_KEY, s);
    return s;
  }
  function clearFails() { try { localStorage.removeItem(LOCK_KEY); } catch (e) {} }

  /* ---------- Session ---------- */
  function currentUser() {
    return read(sessionStorage, SESSION_KEY) || read(localStorage, SESSION_KEY);
  }
  function startSession(user, remember) {
    var session = { name: user.name, email: user.email, at: Date.now() };
    try { sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(SESSION_KEY); } catch (e) {}
    write(remember ? localStorage : sessionStorage, SESSION_KEY, session);
  }
  function endSession() {
    try { sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  /* ---------- Public actions ---------- */
  function register(data) {
    var errors = {};
    var e;
    if ((e = Validate.name(data.name))) errors.name = e;
    if ((e = Validate.email(data.email))) errors.email = e;
    if ((e = Validate.passwordStrong(data.password))) errors.password = e;
    if ((e = Validate.confirm(data.confirm, data.password))) errors.confirm = e;
    if (Object.keys(errors).length) return Promise.resolve({ ok: false, errors: errors });

    var email = normEmail(data.email);
    if (users().some(function (u) { return u.email === email; })) {
      return Promise.resolve({ ok: false, errors: { email: 'An account with this email already exists.' } });
    }
    var salt = randomSalt();
    return hash(data.password, salt).then(function (h) {
      var user = { name: data.name.trim(), email: email, salt: salt, hash: h, createdAt: Date.now() };
      var list = users();
      list.push(user);
      if (!saveUsers(list)) return { ok: false, form: 'Could not save your account. Is browser storage disabled?' };
      startSession(user, !!data.remember);
      return { ok: true, user: user };
    });
  }

  function login(data) {
    var locked = secondsLocked();
    if (locked) {
      return Promise.resolve({ ok: false, locked: locked, form: 'Too many attempts. Try again in ' + locked + 's.' });
    }
    var errors = {};
    var e;
    if ((e = Validate.email(data.email))) errors.email = e;
    if ((e = Validate.passwordRequired(data.password))) errors.password = e;
    if (Object.keys(errors).length) return Promise.resolve({ ok: false, errors: errors });

    var email = normEmail(data.email);
    var user = users().filter(function (u) { return u.email === email; })[0];

    // Always hash, even for unknown users, so timing doesn't reveal which emails exist.
    return hash(data.password, user ? user.salt : 'x').then(function (h) {
      if (!user || h !== user.hash) {
        var s = recordFail();
        var left = Math.max(MAX_ATTEMPTS - s.fails, 0);
        var msg = 'Incorrect email or password.';
        if (s.until > Date.now()) msg = 'Too many attempts. Try again in ' + secondsLocked() + 's.';
        else if (left <= 2 && left > 0) msg += ' ' + left + ' attempt' + (left === 1 ? '' : 's') + ' left.';
        return { ok: false, form: msg, locked: secondsLocked() };
      }
      clearFails();
      startSession(user, !!data.remember);
      return { ok: true, user: user };
    });
  }

  function logout() {
    endSession();
    location.replace('login.html');
  }

  window.MelodyAuth = {
    Validate: Validate,
    register: register,
    login: login,
    logout: logout,
    currentUser: currentUser,
    isLoggedIn: function () { return !!currentUser(); },
    secondsLocked: secondsLocked,
    ready: seedDemo()
  };

  /* ---------- Route guard ---------- */
  if (!onLoginPage && !currentUser()) {
    // Hide the page instantly so protected content never flashes.
    document.documentElement.style.visibility = 'hidden';
    location.replace('login.html');
    return;
  }

  // Signed-in user landing on login page → send them in.
  if (onLoginPage && currentUser()) {
    location.replace('home.html');
    return;
  }

  /* ---------- Personalise the app shell ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var user = currentUser();
    if (!user || onLoginPage) return;
    var initial = (user.name || '?').trim().charAt(0).toUpperCase();
    document.querySelectorAll('.user-avatar-small').forEach(function (el) {
      el.title = user.name;
      var span = el.querySelector('span');
      if (span) span.textContent = initial;
    });
  });
})();
