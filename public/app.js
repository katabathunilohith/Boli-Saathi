import { langs, tr, modes, activities, pick } from "./locale.js";
import { icon } from "./icons.js";
import { terms } from "./examples.js";
import {
  escapeHtml as esc,
  api,
  errorMessage,
  notify,
  speak,
  listen,
  stopVoice,
  setActiveAccount,
  normalized,
} from "./shared.js";
import { toolScreen } from "./tools.js";
import { progressScreen } from "./progress.js";
import { clearGuestReminders } from "./reminders.js";

const root = document.getElementById("app");
let lang = "en";
try {
  lang = localStorage.getItem("boli-language") || "en";
} catch {}
if (!Object.hasOwn(langs, lang)) lang = "en";
let user = null,
  demo = false,
  filter = "all",
  authTab = "login",
  renderId = 0,
  writeLanguage = Promise.resolve();
const t = (k) => tr(lang, k),
  title = (id) => pick(lang, modes[id][0]),
  description = (id) => pick(lang, modes[id][1]);
const $ = (s) => root.querySelector(s);
const route = () =>
  location.hash.slice(1) ||
  { "/login": "/login", "/terms": "/terms", "/progress": "/progress" }[
    location.pathname
  ] ||
  "/home";
function persistLanguage(value) {
  try {
    localStorage.setItem("boli-language", value);
  } catch {}
}
function setLanguage(value) {
  if (!Object.hasOwn(langs, value) || value === lang) return;
  lang = value;
  persistLanguage(value);
  render();
  notify(t("languageChange") + " · " + langs[lang]);
  if (user) {
    const id = user.id;
    writeLanguage = writeLanguage.then(async () => {
      if (user?.id !== id) return;
      try {
        await api("account", "PATCH", { language: value });
      } catch (e) {
        if (user?.id === id) notify(errorMessage(e, lang));
      }
    });
  }
}
function nav(name, id) {
  return (
    '<a href="#/' +
    id +
    '" ' +
    (route() === "/" + id ? 'aria-current="page"' : "") +
    ">" +
    icon(name === "home" ? "home" : "graph", 17) +
    t(name) +
    "</a>"
  );
}
function home() {
  const cards = Object.keys(modes)
    .filter(id => filter === "all" || (filter === "everyday") === (id === "notice"))
    .map(id => `
      <article class="tool-card">
        <a class="card-main" href="#/tool/${id}" data-tool="${id}">
          <span aria-hidden="true" class="activity-art c-${id}"></span>
          <div class="card-copy"><h3>${pick(lang, activities[id])}</h3>
            <span class="tool-name">${title(id)}</span><p>${description(id)}</p></div>
          <span class="card-arrow">${icon("arrow",18)}</span>
        </a>
        <button class="listen-link" data-hear="${id}" aria-label="${t("listen")} · ${pick(lang, activities[id])}">
          ${icon("volume",17)}${t("listen")}
        </button>
      </article>`).join("");
  const filters = ["all","everyday","education"].map(id =>
    `<button class="pill" data-filter="${id}" aria-pressed="${filter===id}">${t(id)}</button>`).join("");
  return `
    <section class="hero">
      <div class="hero-copy"><h1>${t("title")}</h1><p>${t("intro")}</p>
        <div class="actions"><button class="btn" id="voice-home">${icon("mic",22)}${t("speak")}</button>
          <button class="outline" id="hear-tools" aria-haspopup="dialog">${icon("volume",20)}${t("hearTools")}</button></div>
      </div>
      <div class="hero-image"><img src="/assets/cheriyal-family.webp"
        srcset="/assets/cheriyal-family-small.webp 320w, /assets/cheriyal-family.webp 1050w"
        sizes="(max-width: 600px) 30vw, (max-width: 1100px) 35vw, 430px" alt="" width="1050" height="700"></div>
    </section>
    <div id="voice-help" hidden class="voice-strip"><p>${t("voiceHome")}</p><div class="voice-choices">
      ${Object.entries(langs).map(([id,label])=>`<button class="minor" data-lang="${id}" lang="${id}">${label}</button>`).join("")}
    </div></div>
    <section aria-labelledby="tools-label"><div class="section-head"><h2 id="tools-label">${t("tools")}</h2>
      <div class="filters">${filters}</div></div><div class="tool-grid">${cards}</div></section>
    <dialog class="audio-guide" aria-labelledby="guide-title">
      <div class="guide-head"><span id="guide-count"></span><button class="quiet" id="guide-close">${t("closeGuide")} ×</button></div>
      <span aria-hidden="true" id="guide-art"></span><h2 id="guide-title"></h2><p id="guide-description"></p>
      <div class="actions"><a class="btn" id="guide-open" aria-describedby="guide-title">${t("openActivity")}${icon("arrow",18)}</a>
      <button class="quiet" id="guide-read">${icon("volume",18)}${t("listen")}</button></div>
      <p id="guide-status" class="statusline" role="status"></p>
      <div class="guide-nav"><button class="outline" id="guide-prev">${icon("back",18)}${t("previous")}</button>
      <button class="outline" id="guide-next">${t("next")}${icon("arrow",18)}</button></div>
    </dialog>`;
}
function homeActions() {
  const dialog = $(".audio-guide");
  const options = Array.from(root.querySelectorAll("[data-tool]"), link => link.dataset.tool);
  let index = 0;
  function readOption() {
    const id = options[index];
    const status = $("#guide-status");
    status.textContent = "";
    speak(pick(lang, activities[id]) + ". " + description(id), lang, undefined,
      message => { status.textContent = message; });
  }
  function showOption(position) {
    index = position;
    const id = options[index];
    $("#guide-count").textContent = (index+1) + " / " + options.length;
    $("#guide-art").className = "activity-art c-" + id;
    $("#guide-title").textContent = pick(lang,activities[id]);
    $("#guide-description").textContent = description(id);
    $("#guide-open").href = "#/tool/" + id;
    const previous = $("#guide-prev"), next = $("#guide-next");
    const focused = document.activeElement;
    previous.disabled = index === 0;
    next.disabled = index === options.length - 1;
    if ((focused === previous && previous.disabled) || (focused === next && next.disabled))
      $("#guide-open").focus();
    readOption();
  }
  $("#hear-tools").onclick = () => {dialog.showModal(); showOption(0);};
  $("#guide-close").onclick = () => dialog.close();
  dialog.onclose = stopVoice;
  $("#guide-read").onclick = readOption;
  $("#guide-prev").onclick = () => showOption(index-1);
  $("#guide-next").onclick = () => showOption(index+1);
  const voice = $("#voice-home");
  voice.onclick = () => {
    $("#voice-help").hidden = false;
    listen(
      lang,
      (transcript) => {
        const said = normalized(transcript);
        const languages = {
          en: ["english", "अंग्रेजी", "अंग्रेज़ी", "ఆంగ్లం", "ఇంగ్లీష్"],
          hi: ["hindi", "हिंदी", "हिन्दी", "హిందీ"],
          ta: ["தமிழ்", "tamil"],
          kn: ["ಕನ್ನಡ", "kannada"],
          te: ["telugu", "तेलुगु", "తెలుగు"],
        };
        const l = Object.keys(languages).find((id) =>
          languages[id].some((word) => said.includes(normalized(word))),
        );
        if (l) {
          setLanguage(l);
        }
        if (
          [t("progress"), "progress", "प्रगति", "పురోగతి"].some((v) =>
            said.includes(normalized(v)),
          )
        ) {
          location.hash = "/progress";
          return;
        }
        const aliases = {
          notice: ["அறிவிப்பு", "கடிதம்", "ಸೂಚನೆ", "ನೋಟಿಸ್", "notice", "circular", "letter", "चिट्ठी", "सूचना", "నోటీసు"],
          homework: ["வீட்டுப்பாடம்", "மனைப்பாடம்", "ಮನೆಕೆಲಸ", "homework", "assignment", "होमवर्क", "హోంవర్క్"],
          question: ["கேள்வி", "ಪ್ರಶ್ನೆ", "question", "सवाल", "ప్రశ్న"],
          book: ["புத்தகம்", "ಪುಸ್ತಕ", "book", "पुस्तक", "किताब", "పుస్తకం"],
          reading: ["வாசிப்பு", "ಓದುವಿಕೆ", "reading", "पढ़ाई", "చదవడం"],
          practical: ["செய்முறை", "ಪ್ರಾಯೋಗಿಕ", "practical", "चरण", "దశలు"],
        };
        const id = Object.keys(modes).find((k) =>
          [pick(lang, activities[k]), title(k), ...activities[k], ...modes[k][0], ...aliases[k]].some((name) =>
            said.includes(normalized(name)),
          ),
        );
        if (id) {
          location.hash = "/tool/" + id;
          return;
        }
        if (!l) notify(t("retryVoice"));
      },
      voice,
    );
  };
  root
    .querySelectorAll("[data-hear]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          speak(
            pick(lang, activities[b.dataset.hear]) + ". " + description(b.dataset.hear),
            lang,
          )),
    );
  root.querySelectorAll("[data-filter]").forEach(
    (b) =>
      (b.onclick = () => {
        filter = b.dataset.filter;
        render();
        $("[data-filter=" + filter + "]").focus();
      }),
  );
  root
    .querySelectorAll("[data-lang]")
    .forEach((b) => (b.onclick = () => setLanguage(b.dataset.lang)));
}
function accountPage() {
  if (demo)
    return (
      '<section class="small-layout panel"><h1 class="page-title">' +
      t("demoSession") +
      '</h1><p class="lede">' + t("demoData") +
      '</p><p>' + t("hostedAccounts") +
      '</p><div class="actions"><a class="btn" href="#/progress">' +
      t("progress") + '</a><a class="quiet" href="#/home">' +
      t("home") + '</a></div></section>'
    );
  if (user)
    return (
      '<section class="small-layout panel"><h1 class="page-title">' +
      t("account") +
      '</h1><p class="lede">' +
      esc(user.username) +
      '</p><div class="actions"><a class="btn" href="#/progress">' +
      t("progress") +
      '</a><button class="outline" id="logout">' +
      t("logout") +
      "</button></div></section>"
    );
  const signUp = authTab === "register";
  return (
    '<section class="small-layout panel"><h1 class="page-title">' +
    t(signUp ? "register" : "login") +
    '</h1><p class="lede">' +
    t("loginDesc") +
    '</p><div class="filters">' +
    ["login", "register"]
      .map(
        (tab) =>
          '<button data-auth="' +
          tab +
          '" class="pill" aria-pressed="' +
          (tab === authTab) +
          '">' +
          t(tab) +
          "</button>",
      )
      .join("") +
    '</div><form id="auth-form"><label class="field">' +
    t("username") +
    '<input name="username" id="username" autocomplete="username" required maxlength="50" minlength="2" autocapitalize="none" spellcheck="false"></label><label class="field">' +
    t("password") +
    '<input name="password" id="password" type="password" autocomplete="' +
    (signUp ? "new-password" : "current-password") +
    '" required maxlength="256" ' +
    (signUp ? 'minlength="8"' : "") +
    "></label>" +
    (signUp
      ? '<p class="hint">' +
        t("passwordHint") +
        '</p><label class="checkline"><input name="terms" type="checkbox" required>' +
        t("agree") +
        '</label><a href="#/terms">' +
        t("terms") +
        '</a><p class="hint">' +
        t("helpLogin") +
        "</p>"
      : "") +
    '<p id="auth-status" role="status" class="statusline error"></p><div class="actions" ><button class="btn" type="submit">' +
    t(signUp ? "register" : "login") +
    '</button><a class="quiet" href="#/home">' +
    t("guest") +
    "</a></div></form></section>"
  );
}
function authActions() {
  if (user) {
    const btn = $("#logout");
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        await api("logout", "POST");
        user = null;
        clearGuestReminders();
        authTab = "login";
        location.hash = "/home";
        render();
        notify(t("signedOut"));
      } catch (e) {
        notify(errorMessage(e, lang));
        btn.disabled = false;
      }
    };
    return;
  }
  root.querySelectorAll("[data-auth]").forEach(
    (b) =>
      (b.onclick = () => {
        authTab = b.dataset.auth;
        render();
      }),
  );
  const form = $("#auth-form");
  form.onsubmit = async (event) => {
    event.preventDefault();
    const submit = form.querySelector("[type=submit]");
    if (submit.disabled) return;
    submit.disabled = true;
    const status = $("#auth-status");
    status.textContent = t("waiting");
    const register = authTab === "register";
    try {
      const request = {
        username: form.username.value,
        password: form.password.value,
      };
      if (register)
        Object.assign(request, {
          language: lang,
          agreeTerms: form.terms.checked,
        });
      const result = await api(
        register ? "register" : "login",
        "POST",
        request,
      );
      user = result.user;
      lang = user.language;
      persistLanguage(lang);
      clearGuestReminders();
      form.reset();
      location.hash = "/home";
      render();
      notify(t("signedIn"));
    } catch (e) {
      status.textContent = errorMessage(e, lang);
    } finally {
      submit.disabled = false;
    }
  };
}
function render() {
  setActiveAccount(user);
  const token = ++renderId;
  stopVoice();
  document.documentElement.lang = lang;
  const path = route(),
    id = path.split("/")[2],
    isTool = path.startsWith("/tool/") && Object.hasOwn(modes, id);
  const label = isTool
    ? title(id)
    : t(
        path === "/progress"
          ? "progress"
          : path === "/login"
            ? (demo ? "demoSession" : "account")
            : path === "/terms"
              ? "terms"
              : "home",
      );
  document.title = label + " · Boli Saathi";
  root.innerHTML =
    '<a class="skip" href="#main">' +
    t("skip") +
    '</a><header class="mast"><div class="wrap mast-inner"><a class="brand" href="#/home" aria-label="Boli Saathi · ' +
    t("home") +
    '"><img src="/assets/favicon.svg" alt="">Boli Saathi</a><nav class="topnav" aria-label="' +
    t("menu") +
    '">' +
    nav("home", "home") +
    nav("progress", "progress") +
    '</nav><div class="top-actions"><div class="lang-actions"><label class="lang">' +
    icon("globe", 17) +
    '<select id="language" aria-label="' +
    t("language") +
    '">' +
    Object.entries(langs)
      .map(
        ([id, label]) =>
          '<option value="' +
          id +
          '" lang="' +
          id +
          '" ' +
          (lang === id ? "selected" : "") +
          ">" +
          label +
          "</option>",
      )
      .join("") +
    "</select>" +
    icon("chev", 15) +
    '</label><button id="language-audio" class="lang-audio" aria-expanded="false" aria-controls="language-options" aria-label="' +
    t("listen") +
    " · " +
    t("language") +
    '">' +
    icon("volume", 17) +
    '</button><div id="language-options" hidden></div></div><a class="signin" href="#/login">' +
    icon("user", 16) +
    t(demo ? "demo" : user ? "account" : "login") +
    '</a></div></div></header><main id="main" class="wrap" tabindex="-1"></main><footer class="foot"><div class="wrap"><b>Boli Saathi</b><a href="#/terms">' +
    t("terms") +
    "</a></div></footer>";
  $("#language").onchange = (e) => setLanguage(e.target.value);
  const langAudio = $("#language-audio"),
    options = $("#language-options");
  langAudio.onclick = () => {
    const open = options.hidden;
    options.hidden = !open;
    langAudio.setAttribute("aria-expanded", String(open));
    if (!open) {
      stopVoice();
      return;
    }
    options.innerHTML = Object.entries(langs)
      .map(
        ([code, name]) =>
          '<div class="lang-row"><button class="quiet" data-pick="' +
          code +
          '" lang="' +
          code +
          '">' +
          name +
          '</button><button class="quiet" data-preview="' +
          code +
          '" lang="' +
          code +
          '" aria-label="' +
          tr(code, "listen") +
          " · " +
          name +
          '">' +
          icon("volume", 17) +
          "</button></div>",
      )
      .join("");
    const greetings = {
      en: "English. Learn in English.",
      hi: "हिन्दी। हिन्दी में सीखें।",
      ta: "தமிழ். தமிழில் கற்கலாம்.",
      kn: "ಕನ್ನಡ. ಕನ್ನಡದಲ್ಲಿ ಕಲಿಯಿರಿ.",
      te: "తెలుగు. తెలుగులో నేర్చుకోండి.",
    };
    options
      .querySelectorAll("[data-preview]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            speak(greetings[b.dataset.preview], b.dataset.preview)),
      );
    options.querySelectorAll("[data-pick]").forEach(
      (b) =>
        (b.onclick = () => {
          setLanguage(b.dataset.pick);
          options.hidden = true;
          langAudio.setAttribute("aria-expanded", "false");
        }),
    );
    speak(t("language") + ". " + langs[lang], lang);
  };
  $(".skip").onclick = (e) => {
    e.preventDefault();
    $("#main").focus();
  };
  const main = $("#main"),
    ctx = {
      lang,
      user,
      demo,
      t,
      title,
      description,
      isCurrent: () => token === renderId,
    };
  if (isTool) {
    toolScreen(main, id, ctx);
  } else if (path === "/login") {
    main.innerHTML = accountPage();
    if (!demo) authActions();
  } else if (path === "/terms") {
    main.innerHTML =
      '<section class="small-layout"><h1 class="page-title">' +
      t("terms") +
      '</h1><div class="panel terms-list">' +
      terms
        .map(
          ([h, p]) =>
            "<article><h2>" +
            pick(lang, h) +
            "</h2><p>" +
            pick(lang, p) +
            "</p></article>",
        )
        .join("") +
      '</div><button class="quiet" id="read-terms">' +
      icon("volume") +
      t("read") +
      "</button></section>";
    $("#read-terms").onclick = () =>
      speak(
        terms.flatMap((pair) => pair.map((row) => pick(lang, row))).join(". "),
        lang,
      );
  } else if (path === "/progress") {
    progressScreen(main, ctx);
  } else {
    main.innerHTML = home();
    homeActions();
  }
}
root.textContent = t("waiting");
try {
  const session = await api("session");
  user = session.user;
  demo = !user && session.demo === true;
  if (user && Object.hasOwn(langs, user.language)) {
    lang = user.language;
    persistLanguage(lang);
  }
} catch {}
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
  $("#main").focus({ preventScroll: true });
});
render();
