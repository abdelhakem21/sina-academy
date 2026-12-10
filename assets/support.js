/* Sina Language Academy - support contact and the Sina Reply feedback box. */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbwgqQaF1VpIaQ-Ej6-QrJ_wmAvfsH_earyd8jE9XDUFEKxu8mMRE1DszFF9KtJ2NjU5ng/exec";
  var SUPPORT_EMAIL = "tgrade74@gmail.com"; // the one place to change the public support address

  var links = document.querySelectorAll("[data-support-email]");
  for (var i = 0; i < links.length; i++) {
    links[i].textContent = SUPPORT_EMAIL;
    links[i].setAttribute("href", "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent("Sina Language Academy - question"));
  }

  function jsonp(query, cb) {
    var name = "sr" + Math.random().toString(36).slice(2);
    var s = document.createElement("script");
    var done = false;
    var t = setTimeout(function () { finish(null); }, 30000);
    function finish(data) {
      if (done) return;
      done = true;
      clearTimeout(t);
      try { delete window[name]; } catch (e) { window[name] = undefined; }
      if (s.parentNode) s.parentNode.removeChild(s);
      cb(data);
    }
    window[name] = function (d) { finish(d || {}); };
    s.onerror = function () { finish(null); };
    s.src = API + (API.indexOf("?") > -1 ? "&" : "?") + query + "&callback=" + name;
    document.head.appendChild(s);
  }

  var form = document.getElementById("srForm");
  if (!form) return;
  var msg = document.getElementById("srMsg");
  var send = document.getElementById("srSend");
  var text = document.getElementById("srText");
  var nameIn = document.getElementById("srName");
  var contactIn = document.getElementById("srContact");

  function show(kind, en, ar) {
    msg.className = "sv-msg" + (kind ? " sv-msg--" + kind : "");
    msg.innerHTML = "";
    msg.appendChild(document.createTextNode(en));
    if (ar) {
      var sp = document.createElement("span");
      sp.className = "sv-msg-ar";
      sp.setAttribute("lang", "ar");
      sp.textContent = ar;
      msg.appendChild(sp);
    }
    msg.hidden = false;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (send.disabled) return;
    var body = (text.value || "").trim();
    if (body.replace(/\s+/g, "").length < 3) {
      show("err", "Write a message first.", "اكتب رسالتك أولًا.");
      text.focus();
      return;
    }
    send.disabled = true;
    send.textContent = "Sending…";
    var q = [
      "op=reply",
      "text=" + encodeURIComponent(body.slice(0, 1500)),
      "name=" + encodeURIComponent((nameIn.value || "").trim().slice(0, 80)),
      "contact=" + encodeURIComponent((contactIn.value || "").trim().slice(0, 80)),
      "page=" + encodeURIComponent(location.href.slice(0, 200))
    ].join("&");
    jsonp(q, function (r) {
      send.disabled = false;
      send.textContent = "Send";
      if (r && r.ok) {
        form.reset();
        show("ok", "Thank you. Your message reached the teacher.", "شكرًا، وصلت رسالتك إلى المدرس.");
      } else {
        show("err", "It did not go through. Check the internet and press Send again, or write to the email above.", "لم تصل الرسالة. تحقق من الإنترنت وحاول مرة أخرى.");
      }
    });
  });
})();
