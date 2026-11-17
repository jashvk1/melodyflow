/**
 * MelodyFlow — Login page behaviour
 * Depends on js/auth.js (window.MelodyAuth)
 */
(function () {
  'use strict';

  var Auth = window.MelodyAuth;
  if (!Auth) return;
  var V = Auth.Validate;

  var $ = function (id) { return document.getElementById(id); };
  var card = $('authCard');
  var forms = { login: $('loginForm'), signup: $('signupForm') };
  var tabs = { login: $('tabLogin'), signup: $('tabSignup') };
  var indicator = $('tabIndicator');

  /* ---------- Tabs ---------- */
  function showTab(which) {
    var other = which === 'login' ? 'signup' : 'login';
    forms[other].hidden = true;
    forms[which].hidden = false;
    forms[which].classList.remove('entering');
    void forms[which].offsetWidth; // restart animation
    forms[which].classList.add('entering');

    tabs[which].classList.add('active');
    tabs[which].setAttribute('aria-selected', 'true');
    tabs[other].classList.remove('active');
    tabs[other].setAttribute('aria-selected', 'false');
    indicator.classList.toggle('right', which === 'signup');

    document.title = (which === 'login' ? 'Sign in' : 'Create account') + ' — MelodyFlow';
    history.replaceState(null, '', which === 'signup' ? '#signup' : '#login');
  }

  tabs.login.addEventListener('click', function () { showTab('login'); });
  tabs.signup.addEventListener('click', function () { showTab('signup'); });

  // Arrow-key navigation between tabs (ARIA tabs pattern)
  [tabs.login, tabs.signup].forEach(function (t) {
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var next = t === tabs.login ? 'signup' : 'login';
        showTab(next);
        tabs[next].focus();
      }
    });
  });

  if (location.hash === '#signup') showTab('signup');

  /* ---------- Show / hide password ---------- */
  document.querySelectorAll('[data-reveal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = $(btn.getAttribute('data-reveal'));
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      input.focus();
    });
  });

  /* ---------- Field helpers ---------- */
  function setError(inputId, errId, message) {
    var input = $(inputId);
    var wrap = input.closest('.field');
    $(errId).textContent = message || '';
    wrap.classList.toggle('invalid', !!message);
    wrap.classList.toggle('valid', !message && input.value.length > 0);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (message) input.setAttribute('aria-describedby', errId);
    else input.removeAttribute('aria-describedby');
  }

  function showAlert(el, message, type) {
    if (!message) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = message;
    el.classList.toggle('success', type === 'success');
    el.hidden = false;
  }

  function shake() {
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  function setLoading(btn, loading) {
    btn.disabled = loading;
    btn.classList.toggle('loading', loading);
  }

  // Validate a field after the user leaves it; re-validate live once an error is showing
  function bind(inputId, errId, validator, touchedMarker) {
    var input = $(inputId);
    var touched = false;
    function run() { setError(inputId, errId, validator()); }
    input.addEventListener('blur', function () { if (input.value || touched) { touched = true; run(); } });
    input.addEventListener('input', function () {
      if (touched || input.closest('.field').classList.contains('invalid')) { touched = true; run(); }
    });
    if (touchedMarker) touchedMarker.push(function () { touched = true; });
  }

  /* ---------- SIGN IN ---------- */
  var loginAlert = $('loginAlert');
  var loginBtn = $('loginSubmit');
  var lockTimer = null;

  bind('loginEmail', 'loginEmailErr', function () { return V.email($('loginEmail').value); });
  bind('loginPassword', 'loginPasswordErr', function () { return V.passwordRequired($('loginPassword').value); });

  function startLockCountdown() {
    clearInterval(lockTimer);
    function tick() {
      var s = Auth.secondsLocked();
      if (s <= 0) {
        clearInterval(lockTimer);
        loginBtn.disabled = false;
        showAlert(loginAlert, '');
        return;
      }
      loginBtn.disabled = true;
      showAlert(loginAlert, 'Too many attempts. Try again in ' + s + 's.');
    }
    tick();
    lockTimer = setInterval(tick, 1000);
  }

  if (Auth.secondsLocked() > 0) startLockCountdown();

  forms.login.addEventListener('submit', function (e) {
    e.preventDefault();
    showAlert(loginAlert, '');
    var data = {
      email: $('loginEmail').value,
      password: $('loginPassword').value,
      remember: $('loginRemember').checked
    };

    // Client-side validation first
    var eErr = V.email(data.email);
    var pErr = V.passwordRequired(data.password);
    setError('loginEmail', 'loginEmailErr', eErr);
    setError('loginPassword', 'loginPasswordErr', pErr);
    if (eErr || pErr) {
      shake();
      (eErr ? $('loginEmail') : $('loginPassword')).focus();
      return;
    }

    setLoading(loginBtn, true);
    // Small minimum delay so the loading state feels intentional, not flickery
    Promise.all([Auth.ready, Auth.login(data), new Promise(function (r) { setTimeout(r, 550); })])
      .then(function (res) {
        var result = res[1];
        if (result.ok) {
          showAlert(loginAlert, 'Signed in. Taking you to MelodyFlow…', 'success');
          setTimeout(function () { location.replace('home.html'); }, 350);
          return;
        }
        setLoading(loginBtn, false);
        shake();
        if (result.errors) {
          setError('loginEmail', 'loginEmailErr', result.errors.email);
          setError('loginPassword', 'loginPasswordErr', result.errors.password);
        }
        if (result.locked) startLockCountdown();
        else if (result.form) showAlert(loginAlert, result.form);
        $('loginPassword').select();
      });
  });

  $('fillDemo').addEventListener('click', function () {
    $('loginEmail').value = 'demo@melodyflow.app';
    $('loginPassword').value = 'Melody@123';
    ['loginEmail', 'loginPassword'].forEach(function (id) {
      setError(id, id + 'Err', '');
    });
    showAlert(loginAlert, '');
    loginBtn.focus();
  });

  /* ---------- SIGN UP ---------- */
  var signupAlert = $('signupAlert');
  var signupBtn = $('signupSubmit');
  var meter = $('meter');
  var meterLabel = $('meterLabel');
  var strengthWords = ['Use 8+ characters with upper, lower case and a number.', 'Weak', 'Fair', 'Good', 'Strong'];

  bind('signupName', 'signupNameErr', function () { return V.name($('signupName').value); });
  bind('signupEmail', 'signupEmailErr', function () { return V.email($('signupEmail').value); });
  bind('signupPassword', 'signupPasswordErr', function () { return V.passwordStrong($('signupPassword').value); });
  bind('signupConfirm', 'signupConfirmErr', function () {
    return V.confirm($('signupConfirm').value, $('signupPassword').value);
  });

  $('signupPassword').addEventListener('input', function () {
    var level = V.strength(this.value);
    meter.setAttribute('data-level', level);
    meterLabel.textContent = this.value ? strengthWords[level] : strengthWords[0];
    // keep "confirm" in sync if already filled
    if ($('signupConfirm').value) {
      setError('signupConfirm', 'signupConfirmErr', V.confirm($('signupConfirm').value, this.value));
    }
  });

  forms.signup.addEventListener('submit', function (e) {
    e.preventDefault();
    showAlert(signupAlert, '');
    var data = {
      name: $('signupName').value,
      email: $('signupEmail').value,
      password: $('signupPassword').value,
      confirm: $('signupConfirm').value,
      remember: $('signupRemember').checked
    };

    var errs = {
      name: V.name(data.name),
      email: V.email(data.email),
      password: V.passwordStrong(data.password),
      confirm: V.confirm(data.confirm, data.password)
    };
    setError('signupName', 'signupNameErr', errs.name);
    setError('signupEmail', 'signupEmailErr', errs.email);
    setError('signupPassword', 'signupPasswordErr', errs.password);
    setError('signupConfirm', 'signupConfirmErr', errs.confirm);

    var firstBad = ['name', 'email', 'password', 'confirm'].filter(function (k) { return errs[k]; })[0];
    if (firstBad) {
      shake();
      $('signup' + firstBad.charAt(0).toUpperCase() + firstBad.slice(1)).focus();
      return;
    }

    setLoading(signupBtn, true);
    Promise.all([Auth.ready, Auth.register(data), new Promise(function (r) { setTimeout(r, 650); })])
      .then(function (res) {
        var result = res[1];
        if (result.ok) {
          showAlert(signupAlert, 'Account created. Welcome to MelodyFlow!', 'success');
          setTimeout(function () { location.replace('home.html'); }, 450);
          return;
        }
        setLoading(signupBtn, false);
        shake();
        if (result.errors) {
          setError('signupName', 'signupNameErr', result.errors.name);
          setError('signupEmail', 'signupEmailErr', result.errors.email);
          setError('signupPassword', 'signupPasswordErr', result.errors.password);
          setError('signupConfirm', 'signupConfirmErr', result.errors.confirm);
        }
        if (result.form) showAlert(signupAlert, result.form);
      });
  });
})();
