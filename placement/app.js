/* Sina Language Academy - adaptive placement engine.
   The questions and the answer key live on the Google grading service, never
   in this file. The page asks for one question at a time and asks the service
   to mark each answer.

   Settings live in config.js. This file should not need editing. */
(function () {
  var CFG = window.PLACEMENT || {};
  var LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var PASS = 2;          // right answers needed at a level to move up
  var MAXQ = 3;          // questions allowed at one level
  var cbSeq = 0;
  var busy = false;
  var state = {
    name: "", age: "", email: "", phone: "",
    level: 0, asked: [], answers: {}, passed: [], current: null,
    finished: false, partial: false, startedAt: 0
  };

  function $(id) { return document.getElementById(id); }
  function show(id) {
    ["screen-start", "screen-quiz", "screen-result"].forEach(function (s) {
      var el = $(s); if (el) el.hidden = s !== id;
    });
    window.scrollTo(0, 0);
  }
  function contactMode() {
    var m = String(CFG.contactRequired || "phone").toLowerCase();
    return (m === "email" || m === "both") ? m : "phone";
  }
  function levelName(i) { return LEVELS[i] || ""; }

  // The service is asked with JSONP: a <script> tag, so the browser needs no CORS
  // step. A phone on a weak signal drops requests, so every call is tried twice,
  // each try with its own callback name and a cache-buster.
  var API_TRIES = 2, API_WAIT = 15000;

  function api(params) {
    return new Promise(function (resolve, reject) {
      if (!CFG.api) { reject(new Error("no-api")); return; }
      var tries = 0;
      function once() {
        tries++;
        var name = "sinaCb" + (++cbSeq);
        var qs = ["callback=" + name, "_=" + Date.now()];
        Object.keys(params).forEach(function (k) {
          if (params[k] === undefined || params[k] === null) return;
          qs.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
        });
        var script = document.createElement("script");
        var done = false;
        var timer = setTimeout(function () { fail(new Error("timeout")); }, API_WAIT);
        function cleanup() {
          clearTimeout(timer);
          try { delete window[name]; } catch (e) { window[name] = undefined; }
          if (script && script.parentNode) script.parentNode.removeChild(script);
        }
        function fail(err) {
          if (done) return;
          done = true;
          cleanup();
          if (tries < API_TRIES) { setTimeout(once, 800); return; }
          reject(err);
        }
        window[name] = function (data) {
          if (done) return;
          done = true;
          cleanup();
          resolve(data || {});
        };
        script.onerror = function () { fail(new Error("network")); };
        script.src = CFG.api + (CFG.api.indexOf("?") > -1 ? "&" : "?") + qs.join("&");
        document.head.appendChild(script);
      }
      once();
    });
  }

  function stats(band) {
    var asked = 0, correct = 0;
    state.asked.forEach(function (id) {
      var a = state.answers[id];
      if (!a || a.band !== band) return;
      asked++;
      if (a.correct) correct++;
    });
    return { asked: asked, correct: correct };
  }
  function totalCorrect() {
    var n = 0;
    state.asked.forEach(function (id) { if (state.answers[id] && state.answers[id].correct) n++; });
    return n;
  }

  function save() {
    try { localStorage.setItem("sina-placement-v3", JSON.stringify(state)); } catch (e) {}
  }
  function clear() {
    try { localStorage.removeItem("sina-placement-v3"); } catch (e) {}
  }

  function renderStart() {
    if ($("startTitle")) $("startTitle").textContent = "English Placement Test";
    if ($("examLine")) $("examLine").textContent = "English Placement Test";
    if ($("startNote")) $("startNote").textContent = "About 12 questions, 5 minutes.";
    if ($("studentName")) $("studentName").value = state.name || "";
    if ($("studentAge")) $("studentAge").value = state.age || "";
    if ($("studentEmail")) $("studentEmail").value = state.email || "";
    if ($("studentPhone")) $("studentPhone").value = state.phone || "";
    var mode = contactMode();
    var cnote = mode === "both" ? "Email and phone are both required."
      : mode === "email" ? "Email is required. Phone is optional."
      : "Phone is required. Email is optional.";
    if ($("contactNote")) $("contactNote").textContent = cnote + " Your teacher uses it to send your level and your class time.";
    show("screen-start");
  }

  function validate() {
    var name = $("studentName").value.trim();
    var age = $("studentAge").value.trim();
    var email = $("studentEmail").value.trim();
    var phone = $("studentPhone").value.trim();
    var mode = contactMode();
    var ageMin = Number(CFG.ageMin) || 6;
    var ageMax = Number(CFG.ageMax) || 99;
    var problems = [];
    if (!name) problems.push("write your full name");
    if (CFG.ageRequired !== false && !age) problems.push("write your age");
    if (age && (Number(age) < ageMin || Number(age) > ageMax)) problems.push("write an age between " + ageMin + " and " + ageMax);
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) problems.push("check the email address");
    if ((mode === "email" || mode === "both") && !email) problems.push("write your email");
    if ((mode === "phone" || mode === "both") && !phone) problems.push("write your phone number");
    if (phone && phone.replace(/[^0-9]/g, "").length < 8) problems.push("check the phone number");
    var err = $("startErr");
    if (problems.length) {
      if (err) { err.textContent = "Please " + problems.join(", ") + "."; err.hidden = false; }
      return false;
    }
    if (err) err.hidden = true;
    state.name = name; state.age = age; state.email = email; state.phone = phone;
    return true;
  }

  function start() {
    if (!validate()) return;
    state.level = 0;
    state.asked = [];
    state.answers = {};
    state.passed = [];
    state.current = null;
    state.finished = false;
    state.partial = false;
    state.startedAt = Date.now();
    save();
    loadQuestion();
  }

  function loadQuestion() {
    if (busy) return;
    busy = true;
    var band = levelName(state.level);
    setProgress("Getting question " + (state.asked.length + 1) + "...");
    api({ op: "next", band: band, used: state.asked.join(",") })
      .then(function (r) {
        busy = false;
        if (!r || !r.q) { finish(true); return; }
        state.current = r.q;
        state.asked.push(r.q.id);
        save();
        renderQuestion();
      })
      .catch(function () {
        busy = false;
        setProgress("");
        failed("Could not reach the test server. Check your internet and tap Retry.");
      });
  }

  function setProgress(text) {
    if ($("progressText")) $("progressText").textContent = text;
  }

  function failed(message) {
    if ($("qText")) $("qText").textContent = message;
    var body = $("qBody");
    if (!body) return;
    body.innerHTML = "";
    var b = document.createElement("button");
    b.className = "btn btn-primary";
    b.type = "button";
    b.textContent = "Retry";
    b.addEventListener("click", function () {
      var q = state.current;
      if (q && !state.answers[q.id]) renderQuestion(); else loadQuestion();
    });
    body.appendChild(b);
    var reload = document.createElement("button");
    reload.className = "btn btn-ghost";
    reload.type = "button";
    reload.textContent = "Reload the page";
    reload.addEventListener("click", function () { location.reload(); });
    body.appendChild(reload);
    show("screen-quiz");
  }

  function renderQuestion() {
    var q = state.current;
    if (!q) { finish(true); return; }
    setProgress("Question " + state.asked.length + " · Level " + q.band);
    if ($("progressFill")) $("progressFill").style.width = Math.round(((state.level + 0.5) / LEVELS.length) * 100) + "%";
    if ($("qText")) $("qText").textContent = q.text || "";
    if ($("qMarks")) $("qMarks").textContent = "Level " + q.band;
    var body = $("qBody");
    if (!body) return;
    body.innerHTML = "";
    var prev = state.answers[q.id];
    (q.options || []).forEach(function (label, k) {
      var row = document.createElement("label");
      row.className = "opt" + (prev && prev.choice === k ? " sel" : "");
      var input = document.createElement("input");
      input.type = "radio";
      input.name = "q";
      input.checked = !!(prev && prev.choice === k);
      input.addEventListener("change", function () { answer(k); });
      var span = document.createElement("span");
      span.textContent = label;
      row.appendChild(input);
      row.appendChild(span);
      body.appendChild(row);
    });
    show("screen-quiz");
  }

  function answer(k) {
    if (busy || state.finished || !state.current) return;
    busy = true;
    var q = state.current;
    setProgress("Checking your answer...");
    api({ op: "check", id: q.id, choice: k })
      .then(function (r) {
        busy = false;
        if (!r || r.ok !== true) { failed("The test server did not answer. Tap Retry."); return; }
        state.answers[q.id] = { band: q.band, choice: k, choiceLabel: (q.options || [])[k], text: q.text, correct: !!r.correct };
        save();
        advance();
      })
      .catch(function () {
        busy = false;
        failed("Could not reach the test server. Check your internet and tap Retry.");
      });
  }

  function advance() {
    var lv = levelName(state.level);
    var r = stats(lv);
    var wrong = r.asked - r.correct;
    if (r.correct >= PASS) {
      state.passed.push(lv);
      if (state.level >= LEVELS.length - 1) { finish(false); return; }
      state.level++;
      loadQuestion();
      return;
    }
    if (wrong >= 2 || r.asked >= MAXQ) { finish(false); return; }
    loadQuestion();
  }

  function placedLevel() {
    if (state.passed.length) return state.passed[state.passed.length - 1];
    return "Starter (pre-A1)";
  }

  function levelLine() {
    return LEVELS.map(function (b) {
      var r = stats(b);
      if (!r.asked) return "";
      return b + " " + r.correct + "/" + r.asked;
    }).filter(Boolean).join(" · ");
  }

  function resultText(res) {
    var lines = [];
    lines.push("Sina Language Academy");
    lines.push("English Placement Test");
    lines.push("Student: " + state.name);
    lines.push("Suggested level: " + res.level + " (teacher confirms)");
    lines.push("Score: " + res.correct + " of " + res.answered + " correct");
    lines.push(res.partial
      ? "Attempt: partial, " + res.answered + " questions answered"
      : "Attempt: complete, " + res.answered + " questions");
    lines.push("By level: " + res.byLevel);
    lines.push("Finished: " + res.when);
    return lines.join("\n");
  }

  function send(res) {
    var out = $("resultSaved");
    if (!out) return;
    if (!CFG.endpoint || !CFG.fields) {
      out.textContent = "This result was not sent: the test has no saving address set.";
      return;
    }
    var f = CFG.fields;
    var body = new URLSearchParams();
    body.set(f.name, state.name || "");
    body.set(f.age, state.age || "");
    body.set(f.email, state.email || "");
    body.set(f.phone, state.phone || "");
    body.set(f.score, res.correct + " of " + res.answered + " correct");
    body.set(f.level, res.level || "");
    body.set(f.status, (res.partial ? "Partial" : "Complete") + ", " + res.answered + " questions" +
      (res.partial ? ", stopped at " + res.level : ""));
    out.textContent = "Sending your result to your teacher...";
    fetch(CFG.endpoint, { method: "POST", mode: "no-cors", body: body })
      .then(function () { out.textContent = "Your result was sent to your teacher. Keep this screenshot as a backup."; })
      .catch(function () { out.textContent = "Could not send automatically. Take a screenshot of this page and send it to your teacher."; });
  }

  function finish(manual) {
    state.finished = true;
    state.partial = !!manual;
    var answered = state.asked.length;
    var correct = totalCorrect();
    var res = {
      level: placedLevel(),
      answered: answered,
      correct: correct,
      partial: !!manual,
      byLevel: levelLine(),
      when: new Date().toLocaleString()
    };
    save();

    if ($("resultName")) $("resultName").textContent = state.name;
    if ($("resultScore")) $("resultScore").textContent = correct;
    if ($("resultTotal")) $("resultTotal").textContent = " / " + answered;
    if ($("resultPercent")) $("resultPercent").textContent = "Suggested level: " + res.level;
    if ($("resultReview")) $("resultReview").textContent = "";
    var st = $("resultStatus");
    if (st) {
      st.textContent = manual
        ? "Partial attempt: " + answered + " questions answered. The level is only a guide until the test is finished."
        : "Complete attempt: " + answered + " questions answered.";
      st.className = "result-status" + (manual ? "" : " ok");
    }
    if ($("resultSuggest")) $("resultSuggest").textContent = "Correct by level: " + res.byLevel +
      ". A level needs " + PASS + " right answers to pass, and the level below has to pass too.";
    if ($("resultMeta")) $("resultMeta").textContent = "Finished " + res.when;

    var list = $("breakdown");
    if (list) {
      list.innerHTML = "";
      state.asked.forEach(function (id, n) {
        var a = state.answers[id];
        var li = document.createElement("li");
        var m = document.createElement("span");
        m.className = "m " + (a && a.correct ? "ok" : "no");
        m.textContent = a && a.correct ? "1 / 1" : "0 / 1";
        var qp = document.createElement("p");
        qp.className = "q";
        qp.textContent = (n + 1) + ". [" + (a ? a.band : "") + "] " + (a && a.text ? a.text : id);
        var ap = document.createElement("p");
        ap.className = "a";
        ap.textContent = "Your answer: " + (a && a.choice !== undefined && a.choice !== null ? a.choiceLabel : "(no answer)");
        li.appendChild(m); li.appendChild(qp); li.appendChild(ap);
        list.appendChild(li);
      });
    }

    show("screen-result");
    window.__examResult = res;
    send(res);
  }

  if ($("startBtn")) $("startBtn").addEventListener("click", start);
  if ($("studentName")) $("studentName").addEventListener("keydown", function (e) { if (e.key === "Enter") start(); });
  if ($("submitNowBtn")) $("submitNowBtn").addEventListener("click", function () {
    var btn = $("submitNowBtn");
    if (busy) return;
    if (!state.warned) {
      state.warned = true;
      if (btn) btn.textContent = "Tap again to finish now";
      return;
    }
    finish(true);
  });
  if ($("againBtn")) $("againBtn").addEventListener("click", function () {
    clear();
    var keep = { age: state.age, email: state.email, phone: state.phone };
    state = {
      name: "", age: keep.age, email: keep.email, phone: keep.phone,
      level: 0, asked: [], answers: {}, passed: [], current: null,
      finished: false, partial: false, startedAt: 0
    };
    if ($("studentName")) $("studentName").value = "";
    renderStart();
  });
  if ($("copyBtn")) $("copyBtn").addEventListener("click", function () {
    if (!window.__examResult) return;
    var text = resultText(window.__examResult);
    var done = function () { $("copyBtn").textContent = "Copied"; setTimeout(function () { $("copyBtn").textContent = "Copy result text"; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  });

  // Ask the service once as the page opens: it warms the connection, and a device
  // that cannot reach it is told so before it fills the form.
  function probe() {
    var note = $("startWarn");
    if (!note) return;
    api({ op: "next", band: "A1", used: "" }).then(function () {
      note.hidden = true;
    }).catch(function () {
      note.textContent = "The test server is not answering from this device. Check the internet, turn off any VPN, then reload the page.";
      note.hidden = false;
    });
  }

  renderStart();
  probe();
})();
