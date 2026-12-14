(function () {
  var page = document.body.getAttribute("data-page") || "index";
  var dict = window.DICT[page];
  var langs = window.LANGS;
  var SITE = window.SITE;

  function fromQuery() {
    var m = new URLSearchParams(location.search).get("lang");
    return m && dict[m] ? m : null;
  }

  function stored() {
    try {
      var v = localStorage.getItem("ob-web-lang");
      return v && dict[v] ? v : null;
    } catch (e) {
      return null;
    }
  }

  function normalize(tag) {
    var t = String(tag).toLowerCase();
    if (t.indexOf("zh") === 0) {
      return /hant|-tw|-hk|-mo/.test(t) ? "zhHant" : "zh";
    }
    var c = t.slice(0, 2);
    return dict[c] ? c : null;
  }

  function fromBrowser() {
    var list = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var c = normalize(list[i]);
      if (c && dict[c]) return c;
    }
    return "en";
  }

  function htmlLang(code) {
    return code === "zhHant" ? "zh-Hant" : code;
  }

  function current() {
    return fromQuery() || stored() || fromBrowser();
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderLangs(lang) {
    var nav = document.getElementById("langs");
    if (!nav) return;
    nav.textContent = "";
    langs.forEach(function (pair) {
      var code = pair[0];
      var b = el("button", code === lang ? "active" : "", pair[1]);
      b.type = "button";
      b.setAttribute("lang", htmlLang(code));
      b.addEventListener("click", function () {
        try { localStorage.setItem("ob-web-lang", code); } catch (e) {}
        var url = new URL(location.href);
        url.searchParams.set("lang", code);
        history.replaceState(null, "", url);
        apply(code);
      });
      nav.appendChild(b);
    });
  }

  function renderSections(host, sections) {
    host.textContent = "";
    sections.forEach(function (s) {
      var card = el("section", "card");
      card.appendChild(el("h2", null, s.h));
      (s.p || []).forEach(function (t) { card.appendChild(el("p", null, t)); });
      if (s.ul && s.ul.length) {
        var ul = el("ul");
        s.ul.forEach(function (t) { ul.appendChild(el("li", null, t)); });
        card.appendChild(ul);
      }
      host.appendChild(card);
    });
  }

  function apply(lang) {
    var d = dict[lang];
    document.documentElement.lang = htmlLang(lang);
    document.title = "OpticBench — " + d.title;
    renderLangs(lang);

    if (page === "index") {
      document.getElementById("kicker").textContent = d.kicker;
      document.getElementById("pageTitle").textContent = d.title;
      document.getElementById("lead").textContent = d.lead;
      document.getElementById("tilePrivacyTitle").textContent = d.privacyTitle;
      document.getElementById("tilePrivacyDesc").textContent = d.privacyDesc;
      document.getElementById("tileSupportTitle").textContent = d.supportTitle;
      document.getElementById("tileSupportDesc").textContent = d.supportDesc;
      document.getElementById("tilePrivacyOpen").textContent = d.open + " →";
      document.getElementById("tileSupportOpen").textContent = d.open + " →";
      document.getElementById("footNote").textContent = d.foot;
    } else {
      document.getElementById("pageTitle").textContent = d.title;
      document.getElementById("pageMeta").textContent = d.updated;
      renderSections(document.getElementById("content"), d.sections);

      var cta = document.createElement("a");
      cta.className = "tag";
      cta.href = SITE.issues;
      cta.target = "_blank";
      cta.rel = "noopener";
      cta.textContent = d.contact + " →";
      var host = document.getElementById("cta");
      host.textContent = "";
      host.appendChild(cta);
      if (d.repo) {
        var repo = document.createElement("a");
        repo.className = "tag";
        repo.href = SITE.repo;
        repo.target = "_blank";
        repo.rel = "noopener";
        repo.style.marginLeft = "8px";
        repo.textContent = d.repo + " →";
        host.appendChild(repo);
      }
    }

    document.getElementById("footPrivacy").textContent = window.DICT.privacy[lang].title;
    document.getElementById("footSupport").textContent = window.DICT.support[lang].title;
  }

  apply(current());
})();
