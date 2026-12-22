/*
 * The updates sign-up pop-up for demoretechnologysolutions.com, storm-scope.com and demoreleadengine.com.
 * All three load this one file. It opens once, after a short wait, and stays away for 30 days once closed.
 * A link to #get-20-off opens it at any time.
 */
(function () {
  if (window.demoreSignup) return;
  window.demoreSignup = true;
  var HOME = "https://www.demoretechnologysolutions.com";
  var KEY = "demore-signup";
  var HASH = "#get-20-off";
  var WAIT = 15000;
  // Pages where a pop-up would get in the way: signing in, paying, contacting us, legal and private pages.
  var SKIP =
    /^\/(login|signup|register|checkout|contact|privacy|terms|admin|app|workspace|control-center-admin|updates-admin|lead-inbox|claim)(\/|\.|$)/;
  // These two sentences are saved with each sign-up. Keep them equal to src/lib/updates.ts.
  var EMAIL_TEXT =
    "Email me news, offers and updates about Demore Technology Solutions, StormScope and Demore Lead Engine. I can unsubscribe at any time.";
  var SMS_TEXT =
    "I agree to receive promotional and marketing text messages from Demore Technology Solutions, such as offers and service announcements. Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out at any time. Consent is not required to submit this form or to make a purchase.";

  function saved() {
    try {
      return Number(localStorage.getItem(KEY)) || 0;
    } catch (e) {
      return 0;
    }
  }
  function hideFor(days) {
    try {
      localStorage.setItem(KEY, String(Date.now() + days * 86400000));
    } catch (e) {
      /* Private windows may refuse storage. */
    }
  }
  // One sign-up covers all three websites. Browsers keep each site's storage apart, so links between the sites carry it.
  var JOINED = "demore_joined";
  var SITES = /^(www\.)?(demoretechnologysolutions|storm-scope|demoreleadengine)\.com$/;
  function joined() {
    return saved() > Date.now() + 365 * 86400000;
  }
  function receiveJoined() {
    var url = new URL(location.href);
    if (!url.searchParams.has(JOINED)) return;
    hideFor(3650);
    url.searchParams.delete(JOINED);
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  }
  function carryJoined(e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !joined()) return;
    var url;
    try {
      url = new URL(a.href);
    } catch (e2) {
      return;
    }
    if (
      url.protocol !== "https:" ||
      !SITES.test(url.hostname) ||
      url.hostname === location.hostname
    )
      return;
    url.searchParams.set(JOINED, "1");
    a.href = url.href;
  }
  function track(name) {
    if (typeof window.gtag === "function") window.gtag("event", name, { site: location.hostname });
  }

  var CSS =
    ":host{all:initial}*{box-sizing:border-box}" +
    "dialog{font:16px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;color:#f5f7fa;background:#10151c;border:1px solid #34404e;border-radius:16px;padding:24px;width:min(540px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain}" +
    "dialog::backdrop{background:rgba(0,0,0,.6)}" +
    "h2{font-size:26px;line-height:1.15;margin:0 44px 8px 0}p{margin:0 0 14px;color:#c4ccd6}a{color:#5ef0a5}" +
    "label{display:block;font-weight:600;margin-top:12px}small{font-weight:400;color:#aab4c0;font-size:14px}" +
    "input:not([type=checkbox]){display:block;width:100%;min-height:46px;margin-top:4px;padding:8px 12px;font:inherit;color:#f5f7fa;background:#0a0e13;border:1px solid #6b7989;border-radius:8px}" +
    ".pair{display:grid;grid-template-columns:1fr 1fr;gap:0 14px;align-items:end}@media(max-width:600px){.pair{display:block}}" +
    "fieldset{border:0;padding:0;margin:16px 0 0}legend{font-weight:600;padding:0}" +
    ".check{display:flex;gap:10px;font-weight:400;font-size:14px;line-height:1.4;color:#d5dce4;cursor:pointer}.check input{flex:none;width:22px;height:22px;margin:0;accent-color:#2fd583}.check b{display:block;font-size:16px;color:#f5f7fa}" +
    "button{font:inherit;cursor:pointer}.go{width:100%;min-height:48px;margin-top:18px;border:0;border-radius:8px;background:#2fd583;color:#04140b;font-weight:700}.go:disabled{opacity:.6}" +
    ".x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:8px;background:none;color:#f5f7fa;font-size:26px;line-height:1}" +
    ":focus-visible{outline:3px solid #7cc4ff;outline-offset:2px}.err{color:#ffb4a8;margin:14px 0 0;font-weight:600}.err:empty{display:none}.trap{position:absolute;left:-9999px}.fine{font-size:13px;margin:12px 0 0}" +
    "@media(max-width:600px){dialog{margin:auto auto 0;width:100vw;max-width:100vw;max-height:88dvh;border-radius:16px 16px 0 0;padding:20px 16px calc(20px + env(safe-area-inset-bottom))}h2{font-size:23px}}";

  var FORM =
    '<button class="x" type="button" aria-label="Close">×</button>' +
    '<h2 id="t">Get 20% off to start</h2>' +
    "<p>Sign up once for news and offers from all three Demore websites. We’ll email you a code for your first StormScope month, first custom project or first Lead Engine quote.</p>" +
    "<form novalidate>" +
    '<div class="pair"><label>Name<input name="name" autocomplete="name" maxlength="100" required></label>' +
    '<label>Company <small>(if you have one)</small><input name="company" autocomplete="organization" maxlength="120"></label></div><div class="pair">' +
    '<label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label>' +
    '<label>Mobile <small>(needed for texts)</small><input name="phone" type="tel" autocomplete="tel-national" maxlength="40"></label></div>' +
    '<label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
    "<fieldset><legend>How should we send updates? Choose one or both.</legend>" +
    '<label class="check"><input type="checkbox" name="emailOk"><span><b>Email</b>' +
    EMAIL_TEXT +
    "</span></label>" +
    '<label class="check"><input type="checkbox" name="smsOk"><span><b>Texts</b>' +
    SMS_TEXT +
    "</span></label></fieldset>" +
    '<p class="err" role="alert"></p><button class="go">Email me my code</button>' +
    '<p class="fine">New customers, one use, one offer at a time. <a target="_blank" rel="noopener" href="' +
    HOME +
    '/terms#signup-offer">Offer terms</a> · <a target="_blank" rel="noopener" href="' +
    HOME +
    '/privacy#updates">Privacy</a></p></form>';

  var dialog;
  function build() {
    var host = document.createElement("div");
    document.body.appendChild(host);
    var root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<style>" + CSS + "</style><dialog aria-labelledby='t'></dialog>";
    dialog = root.querySelector("dialog");
    dialog.addEventListener("close", function () {
      if (saved() < Date.now()) hideFor(30);
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog && e.detail) {
        var r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dialog.close();
      }
    });
  }

  function open() {
    if (!dialog || (!dialog.isConnected && !dialog.getRootNode().host.isConnected)) build();
    if (dialog.open) return;
    dialog.innerHTML = FORM;
    dialog.querySelector(".x").onclick = function () {
      dialog.close();
    };
    dialog.querySelector("form").onsubmit = submit;
    dialog.showModal();
    dialog.scrollTop = 0;
    track("signup_offer_shown");
  }

  function submit(e) {
    e.preventDefault();
    var f = e.target;
    var err = f.querySelector(".err");
    var go = f.querySelector(".go");
    var v = {
      name: f.elements.namedItem("name").value.trim(),
      company: f.elements.namedItem("company").value.trim(),
      email: f.elements.namedItem("email").value.trim(),
      phone: f.elements.namedItem("phone").value.trim(),
      website: f.elements.namedItem("website").value,
      emailOk: f.elements.namedItem("emailOk").checked,
      smsOk: f.elements.namedItem("smsOk").checked,
      page: location.pathname.slice(0, 200),
    };
    var bad =
      v.name.length < 2
        ? ["name", "Enter your name."]
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)
          ? ["email", "Enter a valid email address. We send your code there."]
          : !v.emailOk && !v.smsOk
            ? ["emailOk", "Choose email, texts or both to get the code."]
            : v.smsOk && v.phone.replace(/\D/g, "").length < 10
              ? ["phone", "Enter your mobile number to get texts."]
              : null;
    err.textContent = bad ? bad[1] : "";
    if (bad) return f.elements.namedItem(bad[0]).focus();
    go.disabled = true;
    go.textContent = "Sending…";
    fetch(HOME + "/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(v),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok || !body.ok) throw new Error(body.error || "");
        });
      })
      .then(function () {
        hideFor(3650);
        track("signup_offer_joined");
        dialog.innerHTML =
          '<button class="x" type="button" aria-label="Close">×</button><h2 id="t" tabindex="-1">Check your email</h2><p>You’re signed up for all three Demore websites, and your 20% code is on its way. If you don’t see it in a few minutes, check your spam folder.</p><button class="go" type="button">Done</button>';
        dialog.querySelectorAll("button").forEach(function (b) {
          b.onclick = function () {
            dialog.close();
          };
        });
        dialog.querySelector("h2").focus();
      })
      .catch(function (e2) {
        go.disabled = false;
        go.textContent = "Email me my code";
        var message = e2 instanceof TypeError || e2 instanceof SyntaxError ? "" : e2.message;
        err.textContent = message || "That didn’t send. Please try again.";
      });
  }

  function busy() {
    var a = document.activeElement;
    return (
      document.hidden ||
      (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) ||
      document.querySelector("dialog[open],[role=dialog]:not([data-state=closed])")
    );
  }
  function auto() {
    if (saved() > Date.now()) return;
    if (SKIP.test(location.pathname) || busy()) return void setTimeout(auto, 5000);
    open();
  }
  function fromLink() {
    if (location.hash === HASH) {
      history.replaceState(history.state, "", location.pathname + location.search);
      open();
    }
  }
  document.addEventListener(
    "click",
    function (e) {
      var a = e.target.closest && e.target.closest('a[href$="' + HASH + '"]');
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      open();
    },
    true,
  );
  document.addEventListener("click", carryJoined, true);
  document.addEventListener("auxclick", carryJoined, true);
  window.addEventListener("hashchange", fromLink);
  function start() {
    receiveJoined();
    fromLink();
    setTimeout(auto, WAIT);
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
