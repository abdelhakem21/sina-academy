/* Sina Language Academy - student account area: screens and API calls. */
(function () {
  var CFG = window.SINA || {};
  var S = { token: null, student: null };

  var ERR = {
    name_required: 'اكتب اسمك الأول.',
    email_invalid: 'الإيميل مش مظبوط، راجع الكتابة.',
    email_taken: 'الإيميل ده معمول بيه حساب قبل كده. جرّب تسجّل الدخول.',
    pass_short: 'كلمة السر لازم ٦ حروف أو أرقام على الأقل.',
    pass_mismatch: 'كلمتين السر مش زي بعض.',
    bad_login: 'الإيميل أو كلمة السر غلط.',
    blocked: 'الحساب ده موقوف. كلّم المدرس.',
    no_session: 'لازم تسجّل الدخول تاني.',
    code_short: 'الكود ناقص، اكتبه كامل.',
    code_unknown: 'الكود ده مش موجود. راجع الكود مع المدرس.',
    code_taken: 'الكود ده مستخدم على حساب تاني، ومينفعش يتحل على حسابك.',
    code_revoked: 'الكود ده ملغي. كلّم المدرس.',
    bad_token: 'رابط إعادة التعيين مش صحيح.',
    token_used: 'الرابط ده استخدم قبل كده. اطلب رابط جديد.',
    token_expired: 'الرابط انتهت صلاحيته. اطلب رابط جديد.',
    bad_old: 'كلمة السر القديمة غلط.',
    forbidden: 'المفتاح غلط.',
    use_google: 'الحساب ده بيدخل بجوجل. اضغط زرار "الدخول بجوجل" تحت.',
    google_failed: 'جوجل مرجّعش بيانات صحيحة. جرّب تاني.',
    google_email_unverified: 'إيميل جوجل ده مش متأكد منه. جرّب حساب تاني.',
    busy: 'السيرفر مشغول لحظة، جرّب تاني.',
    missing: 'كمّل البيانات.',
    bad_op: 'حصلت مشكلة في الطلب.',
    network: 'مفيش اتصال بالسيرفر. اتأكد من النت وجرّب تاني.',
    server: 'حصلت مشكلة عندنا، جرّب تاني بعد شوية.'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function msg(kind, text) { return '<div class="msg ' + kind + ' show">' + esc(text) + '</div>'; }
  function errText(r) {
    var k = (r && r.error) || 'server';
    return ERR[k] || ERR.server;
  }

  /* ---------------------------------------------------------------- api */

  var seq = 0;
  var POST_OPS = { signup: 1, login: 1, reset: 1, changepass: 1 };

  function jsonp(params) {
    return new Promise(function (resolve, reject) {
      var name = 'sinaCb' + (++seq);
      var qs = [];
      Object.keys(params).forEach(function (k) {
        if (params[k] === undefined || params[k] === null) return;
        qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
      });
      var sc = document.createElement('script');
      var timer = setTimeout(function () { done(); reject({ error: 'network' }); }, 20000);
      function done() {
        clearTimeout(timer);
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (sc.parentNode) sc.parentNode.removeChild(sc);
      }
      window[name] = function (data) { done(); resolve(data || {}); };
      sc.onerror = function () { done(); reject({ error: 'network' }); };
      sc.src = CFG.api + '?callback=' + name + (qs.length ? '&' + qs.join('&') : '');
      document.head.appendChild(sc);
    });
  }

  function post(params) {
    return fetch(CFG.api, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(params)
    }).then(function (r) { return r.json(); });
  }

  function api(op, params) {
    var body = {};
    Object.keys(params || {}).forEach(function (k) { body[k] = params[k]; });
    body.op = op;
    if (POST_OPS[op]) {
      return post(body).catch(function () { return jsonp(body); });
    }
    return jsonp(body).catch(function () {
      return post(body).catch(function () { return { ok: false, error: 'network' }; });
    });
  }

  /* -------------------------------------------------------------- state */

  function save() {
    try {
      if (S.token) localStorage.setItem('sina.token', S.token);
      else localStorage.removeItem('sina.token');
    } catch (e) { }
  }
  function load() {
    try { S.token = localStorage.getItem('sina.token') || null; } catch (e) { S.token = null; }
  }
  function signOut() {
    if (S.token) api('logout', { token: S.token });
    S.token = null; S.student = null; S.checked = false; save();
    if (location.hash === '#/login') render();
    else location.hash = '#/login';
  }

  function stageInfo(code) {
    var st = (CFG.stages || {})[String(code || '').toUpperCase()];
    return st || null;
  }

  function navLinks() {
    var li = $('navLogin'), su = $('navSignup');
    if (!li) return;
    if (S.token && S.student) {
      li.textContent = 'حسابي'; li.href = '#/home';
      su.textContent = 'خروج'; su.href = '#/login';
      su.onclick = function (e) { e.preventDefault(); signOut(); };
    } else {
      li.textContent = 'دخول'; li.href = '#/login';
      su.textContent = 'حساب جديد'; su.href = '#/signup';
      su.onclick = null;
    }
  }

  /* -------------------------------------------------------------- views */

  function googleBlock(where) {
    return '<div class="or">أو</div>' +
      '<div class="gbtn" id="gbtn"></div>' +
      '<p class="gbtn-note">' + (where === 'signup'
        ? 'لو دخلت بجوجل، الحساب بيتعمل على طول بنفس الإيميل.'
        : 'لو حسابك متعمل بجوجل، ادخل بيه من هنا.') + '</p>';
  }

  function viewLogin() {
    return '<div class="card narrow">' +
      '<h1>تسجيل الدخول</h1>' +
      '<p class="lead">ادخل بإيميلك وكلمة السر بتوع حسابك على المنصة.</p>' +
      '<form id="f-login" novalidate>' +
      '<label for="li-email">الإيميل</label>' +
      '<input id="li-email" type="email" autocomplete="username" placeholder="name@example.com" required>' +
      '<label for="li-pass">كلمة السر</label>' +
      '<input id="li-pass" type="password" autocomplete="current-password" placeholder="••••••••" required>' +
      '<div id="li-msg"></div>' +
      '<button class="btn-primary" type="submit">دخول</button>' +
      '</form>' +
      googleBlock('login') +
      '<div class="links"><a class="text" href="#/forgot">نسيت كلمة السر؟</a>' +
      '<a class="text" href="#/signup">معنديش حساب</a></div>' +
      '</div>';
  }

  function viewSignup() {
    return '<div class="card narrow">' +
      '<h1>حساب جديد</h1>' +
      '<p class="lead">اعمل حسابك مرة واحدة، وبعدها تحط الكود اللي المدرس إداهولك.</p>' +
      '<form id="f-signup" novalidate>' +
      '<label for="su-name">الاسم</label>' +
      '<input id="su-name" type="text" autocomplete="name" placeholder="اسمك زي ما المدرس يعرفه" required>' +
      '<label for="su-email">الإيميل</label>' +
      '<input id="su-email" type="email" autocomplete="username" placeholder="name@example.com" required>' +
      '<label for="su-pass">كلمة السر</label>' +
      '<input id="su-pass" type="password" autocomplete="new-password" placeholder="٦ حروف أو أرقام على الأقل" required>' +
      '<label for="su-pass2">كلمة السر مرة تانية</label>' +
      '<input id="su-pass2" type="password" autocomplete="new-password" placeholder="اكتبها تاني" required>' +
      '<div id="su-msg"></div>' +
      '<button class="btn-primary" type="submit">اعمل الحساب</button>' +
      '</form>' +
      googleBlock('signup') +
      '<div class="links"><a class="text" href="#/login">عندي حساب بالفعل</a></div>' +
      '</div>';
  }

  function viewForgot() {
    return '<div class="card narrow">' +
      '<h1>نسيت كلمة السر</h1>' +
      '<p class="lead">اكتب إيميل حسابك، وهنبعتلك رابط تغيّر بيه كلمة السر.</p>' +
      '<form id="f-forgot" novalidate>' +
      '<label for="fg-email">الإيميل</label>' +
      '<input id="fg-email" type="email" autocomplete="username" placeholder="name@example.com" required>' +
      '<div id="fg-msg"></div>' +
      '<button class="btn-primary" type="submit">ابعتلي رابط</button>' +
      '</form>' +
      '<div class="links"><a class="text" href="#/login">رجعني للدخول</a></div>' +
      '</div>';
  }

  function viewReset() {
    var t = (location.hash.split('?t=')[1] || '').split('&')[0];
    if (!t) {
      return '<div class="card narrow center"><h1>رابط غير صحيح</h1>' +
        '<p class="lead">الرابط ده ناقص. اطلب رابط جديد من صفحة "نسيت كلمة السر".</p>' +
        '<a class="text" href="#/forgot">اطلب رابط جديد</a></div>';
    }
    return '<div class="card narrow">' +
      '<h1>كلمة سر جديدة</h1>' +
      '<p class="lead">اكتب كلمة السر الجديدة مرتين.</p>' +
      '<form id="f-reset" novalidate data-t="' + esc(t) + '">' +
      '<label for="rs-pass">كلمة السر الجديدة</label>' +
      '<input id="rs-pass" type="password" autocomplete="new-password" required>' +
      '<label for="rs-pass2">تأكيد كلمة السر</label>' +
      '<input id="rs-pass2" type="password" autocomplete="new-password" required>' +
      '<div id="rs-msg"></div>' +
      '<button class="btn-primary" type="submit">احفظ كلمة السر</button>' +
      '</form>' +
      '</div>';
  }

  function viewHome() {
    var st = S.student || {};
    var codes = st.codes || [];
    var info = stageInfo(st.stage);
    var initial = String(st.name || '?').trim().charAt(0);

    var stageBlock;
    if (codes.length) {
      stageBlock = '<div class="stage-card">' +
        '<span class="badge">' + esc(info ? info.short : (st.stage || '—')) + '</span>' +
        '<div class="meta"><strong>' + esc(info ? info.name : 'مستواك مفتوح') + '</strong>' +
        '<span>الكود: ' + esc(codes[0].code) + ' &middot; متفعّل على حسابك</span></div>' +
        (info && info.url ? '<a class="btn-gold" style="text-decoration:none;padding:12px 16px;border-radius:12px;font-weight:700" href="' + esc(info.url) + '">افتح المحتوى</a>' : '') +
        '</div>';
    } else {
      stageBlock = '<div class="stage-card">' +
        '<span class="badge">؟</span>' +
        '<div class="meta"><strong>لسه مفيش كود على حسابك</strong>' +
        '<span>اكتب الكود اللي المدرس إداهولك تحت، وهيتثبّت على حسابك للأبد.</span></div>' +
        '</div>';
    }

    var codeForm = codes.length ? '' :
      '<div class="card"><h2>عندك كود؟</h2>' +
      '<p class="hint">الكود بيتثبّت على حسابك مرة واحدة. لو حد تاني جرّب نفس الكود مش هيفتح معاه.</p>' +
      '<form id="f-code" novalidate>' +
      '<label for="cd-code">كود الدخول</label>' +
      '<input id="cd-code" class="code" type="text" inputmode="latin" autocomplete="off" placeholder="SINAXXXXXXXX" maxlength="24" required>' +
      '<div id="cd-msg"></div>' +
      '<button class="btn-primary" type="submit">فعّل الكود</button>' +
      '</form></div>';

    var codeList = codes.length > 1 ?
      '<div class="card"><h2>الأكواد المفعّلة</h2><ul class="clean">' +
      codes.map(function (c) {
        var i = stageInfo(c.stage);
        return '<li><span>' + esc(i ? i.name : c.stage) + '</span>' +
          '<span class="tag used">' + esc(c.code) + '</span></li>';
      }).join('') + '</ul></div>' : '';

    return '<div class="hero">' +
      '<div style="display:flex;align-items:center;gap:16px">' +
      '<span class="avatar">' + esc(initial) + '</span>' +
      '<div><h1>أهلاً ' + esc(st.name || '') + '</h1>' +
      '<p>' + esc(st.email || '') + '</p></div></div>' +
      '<button class="btn-ghost" id="btn-out" style="background:rgba(255,255,255,.10);color:#fff;border-color:rgba(255,255,255,.3)">تسجيل خروج</button>' +
      '</div>' +
      '<div class="card" style="margin-top:18px">' +
      '<div class="section-head"><h2>مستواك على المنصة</h2>' +
      '<span class="tag">' + (codes.length ? 'مفتوح' : 'مستني الكود') + '</span></div>' +
      stageBlock + '</div>' +
      codeForm + codeList +
      '<div class="card"><h2>الحساب</h2>' +
      '<ul class="clean">' +
      '<li><span>الإيميل</span><span class="small">' + esc(st.email || '') + '</span></li>' +
      '<li><span>كلمة السر</span><a class="text small" href="#/pass">تغيير كلمة السر</a></li>' +
      '<li><span>خروج من الحساب</span><a class="text small" href="#/login" id="out2">تسجيل خروج</a></li>' +
      '</ul></div>';
  }

  function viewPass() {
    return '<div class="card narrow">' +
      '<h1>تغيير كلمة السر</h1>' +
      '<form id="f-pass" novalidate>' +
      '<label for="cp-old">كلمة السر الحالية</label>' +
      '<input id="cp-old" type="password" autocomplete="current-password" required>' +
      '<label for="cp-new">كلمة السر الجديدة</label>' +
      '<input id="cp-new" type="password" autocomplete="new-password" required>' +
      '<div id="cp-msg"></div>' +
      '<button class="btn-primary" type="submit">احفظ</button>' +
      '</form>' +
      '<div class="links"><a class="text" href="#/home">رجعني لحسابي</a></div></div>';
  }

  function viewCodes() {
    return '<div class="card">' +
      '<h1>لوحة المدرس</h1>' +
      '<p class="lead">من هنا تطلع أكواد للطلبة. كل كود بيتثبّت على أول حساب يفعّله.</p>' +
      '<label for="tc-key">مفتاح المدرس</label>' +
      '<input id="tc-key" type="password" placeholder="المفتاح" autocomplete="off">' +
      '<div class="row">' +
      '<div><label for="tc-stage">المستوى</label>' +
      '<input id="tc-stage" type="text" placeholder="KG1 / P3 / PREP1" autocomplete="off"></div>' +
      '<div><label for="tc-n">عدد الأكواد</label>' +
      '<input id="tc-n" type="text" inputmode="numeric" value="1"></div>' +
      '</div>' +
      '<label for="tc-label">اسم الطالب (اختياري)</label>' +
      '<input id="tc-label" type="text" placeholder="مثلاً: مريم أحمد" autocomplete="off">' +
      '<div id="tc-msg"></div>' +
      '<button class="btn-primary" id="tc-new" type="button">اطلع أكواد جديدة</button>' +
      '<div class="codes-out" id="tc-out"></div>' +
      '<div class="spacer"></div>' +
      '<button class="btn-ghost" id="tc-list" type="button" style="width:100%">اعرض كل الأكواد</button>' +
      '<div id="tc-table"></div>' +
      '</div>';
  }

  function viewNotFound() {
    return '<div class="card narrow center"><h1>الصفحة مش موجودة</h1>' +
      '<p class="lead">الرابط ده مش صح.</p><a class="text" href="#/home">رجعني</a></div>';
  }

  /* ------------------------------------------------------------ actions */

  function go(hash) { location.hash = hash; }

  function render() {
    var app = $('app');
    var h = location.hash || '#/login';
    var route = h.split('?')[0];
    navLinks();

    if (!S.token && route !== '#/signup' && route !== '#/forgot' && route !== '#/reset' && route !== '#/codes') {
      route = '#/login';
    }
    if (S.token && (route === '#/login' || route === '')) {
      route = '#/home';
      if (location.hash !== '#/home') { try { history.replaceState(null, '', '#/home'); } catch (e) { } }
    }

    if (route === '#/login') app.innerHTML = viewLogin();
    else if (route === '#/signup') app.innerHTML = viewSignup();
    else if (route === '#/forgot') app.innerHTML = viewForgot();
    else if (route === '#/reset') app.innerHTML = viewReset();
    else if (route === '#/home') app.innerHTML = viewHome();
    else if (route === '#/pass') app.innerHTML = viewPass();
    else if (route === '#/codes') app.innerHTML = viewCodes();
    else app.innerHTML = viewNotFound();

    wire(route);
    if (route === '#/home' && !S.checked) verifySession();
  }

  function verifySession() {
    api('me', { token: S.token }).then(function (r) {
      if (!r.ok) {
        if (r.error === 'no_session') { S.token = null; S.student = null; save(); go('#/login'); }
        return;
      }
      S.student = r.student;
      S.checked = true;
      if ((location.hash || '').indexOf('#/home') === 0) render();
    });
  }

  function busy(btn, on) {
    if (!btn) return;
    btn.disabled = !!on;
    if (on) { btn.dataset.t = btn.textContent; btn.textContent = 'لحظة...'; }
    else if (btn.dataset.t) btn.textContent = btn.dataset.t;
  }

  var gReady = false;
  function mountGoogle(msgId) {
    var el = document.getElementById('gbtn');
    if (!el || !CFG.clientId) return;
    if (!(window.google && google.accounts && google.accounts.id)) {
      setTimeout(function () { mountGoogle(msgId); }, 400);
      return;
    }
    if (!gReady) {
      google.accounts.id.initialize({
        client_id: CFG.clientId,
        callback: function (resp) { onGoogle(resp, msgId); },
        auto_select: false
      });
      gReady = true;
    }
    google.accounts.id.renderButton(el, {
      theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill',
      logo_alignment: 'left', width: 280, locale: 'ar'
    });
  }

  function onGoogle(resp, msgId) {
    var box = document.getElementById(msgId);
    if (!resp || !resp.credential) {
      if (box) box.innerHTML = msg('bad', 'جوجل مرجّعش بيانات. جرّب تاني.');
      return;
    }
    if (box) box.innerHTML = msg('info', 'بنتأكد من حساب جوجل...');
    api('google', { id_token: resp.credential }).then(function (r) {
      if (!r.ok) { if (box) box.innerHTML = msg('bad', errText(r)); return; }
      S.token = r.token; S.student = r.student; S.checked = true; save();
      go('#/home');
    });
  }

  function wire(route) {
    var out = $('out2');
    if (out) out.onclick = function (e) { e.preventDefault(); signOut(); };

    if (route === '#/login') {
      mountGoogle('li-msg');
      var f = $('f-login');
      f.onsubmit = function (e) {
        e.preventDefault();
        var btn = f.querySelector('button');
        var email = $('li-email').value.trim();
        var pass = $('li-pass').value;
        if (!email || !pass) { $('li-msg').innerHTML = msg('bad', ERR.missing); return; }
        busy(btn, true);
        api('login', { email: email, pass: pass }).then(function (r) {
          busy(btn, false);
          if (!r.ok) { $('li-msg').innerHTML = msg('bad', errText(r)); return; }
          S.token = r.token; S.student = r.student; S.checked = true; save();
          go('#/home');
        });
      };
    }

    if (route === '#/signup') {
      mountGoogle('su-msg');
      var f2 = $('f-signup');
      f2.onsubmit = function (e) {
        e.preventDefault();
        var btn = f2.querySelector('button');
        var name = $('su-name').value.trim();
        var email = $('su-email').value.trim();
        var p1 = $('su-pass').value, p2 = $('su-pass2').value;
        if (p1 !== p2) { $('su-msg').innerHTML = msg('bad', ERR.pass_mismatch); return; }
        busy(btn, true);
        api('signup', { name: name, email: email, pass: p1 }).then(function (r) {
          busy(btn, false);
          if (!r.ok) { $('su-msg').innerHTML = msg('bad', errText(r)); return; }
          S.token = r.token; S.student = r.student; S.checked = true; save();
          go('#/home');
        });
      };
    }

    if (route === '#/forgot') {
      var f3 = $('f-forgot');
      f3.onsubmit = function (e) {
        e.preventDefault();
        var btn = f3.querySelector('button');
        busy(btn, true);
        api('forgot', { email: $('fg-email').value.trim() }).then(function (r) {
          busy(btn, false);
          $('fg-msg').innerHTML = msg('good',
            'لو الإيميل ده معمول بيه حساب، هيوصلك رابط لتغيير كلمة السر خلال دقيقة. راجع صندوق الوارد والسبام.');
        });
      };
    }

    if (route === '#/reset') {
      var f4 = $('f-reset');
      if (f4) f4.onsubmit = function (e) {
        e.preventDefault();
        var btn = f4.querySelector('button');
        var p1 = $('rs-pass').value, p2 = $('rs-pass2').value;
        if (p1 !== p2) { $('rs-msg').innerHTML = msg('bad', ERR.pass_mismatch); return; }
        busy(btn, true);
        api('reset', { t: f4.dataset.t, pass: p1 }).then(function (r) {
          busy(btn, false);
          if (!r.ok) { $('rs-msg').innerHTML = msg('bad', errText(r)); return; }
          $('rs-msg').innerHTML = msg('good', 'تم. كلمة السر اتغيرت، تقدر تسجّل الدخول بيها دلوقتي.');
          setTimeout(function () { go('#/login'); }, 1400);
        });
      };
    }

    if (route === '#/home') {
      var btnOut = $('btn-out');
      if (btnOut) btnOut.onclick = signOut;
      var fc = $('f-code');
      if (fc) fc.onsubmit = function (e) {
        e.preventDefault();
        var b = fc.querySelector('button');
        busy(b, true);
        api('redeem', { token: S.token, code: $('cd-code').value.trim() }).then(function (r) {
          busy(b, false);
          if (!r.ok) { $('cd-msg').innerHTML = msg('bad', errText(r)); return; }
          S.student = r.student;
          render();
        });
      };
    }

    if (route === '#/pass') {
      var f5 = $('f-pass');
      f5.onsubmit = function (e) {
        e.preventDefault();
        var btn = f5.querySelector('button');
        busy(btn, true);
        api('changepass', { token: S.token, old: $('cp-old').value, pass: $('cp-new').value }).then(function (r) {
          busy(btn, false);
          if (!r.ok) { $('cp-msg').innerHTML = msg('bad', errText(r)); return; }
          $('cp-msg').innerHTML = msg('good', 'تم تغيير كلمة السر.');
        });
      };
    }

    if (route === '#/codes') {
      var key = function () { return $('tc-key').value.trim(); };
      $('tc-new').onclick = function () {
        var b = $('tc-new');
        busy(b, true);
        api('codes.new', {
          key: key(), stage: $('tc-stage').value.trim(), n: $('tc-n').value.trim(), label: $('tc-label').value.trim()
        }).then(function (r) {
          busy(b, false);
          if (!r.ok) { $('tc-msg').innerHTML = msg('bad', errText(r)); return; }
          $('tc-msg').innerHTML = msg('good', 'اتعملت ' + r.codes.length + ' كود.');
          $('tc-out').innerHTML = r.codes.map(function (c) { return '<code>' + esc(c) + '</code>'; }).join('');
        });
      };
      $('tc-list').onclick = function () {
        api('codes.list', { key: key() }).then(function (r) {
          if (!r.ok) { $('tc-msg').innerHTML = msg('bad', errText(r)); return; }
          $('tc-msg').innerHTML = '';
          var rows = r.codes.slice().reverse().map(function (c) {
            return '<tr><td><code>' + esc(c.code) + '</code></td><td>' + esc(c.stage) + '</td>' +
              '<td>' + esc(c.label || '—') + '</td>' +
              '<td>' + (c.boundEmail ? esc(c.boundEmail) : '<span class="hint">متاح</span>') + '</td></tr>';
          }).join('');
          $('tc-table').innerHTML = '<table><thead><tr><th>الكود</th><th>المستوى</th><th>الطالب</th><th>مستخدم على</th></tr></thead><tbody>' + rows + '</tbody></table>';
        });
      };
    }
  }

  /* ---------------------------------------------------------------- boot */

  window.addEventListener('hashchange', render);
  load();
  if (S.token) {
    api('me', { token: S.token }).then(function (r) {
      if (r.ok) S.student = r.student;
      else { S.token = null; S.student = null; save(); }
      render();
    });
  } else {
    render();
  }
})();
