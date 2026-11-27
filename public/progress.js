import { api, errorMessage, escapeHtml, speak } from "./shared.js";
import { pick, modes } from "./locale.js";
import { icon } from "./icons.js";
import { readDemoProgress } from "./demo-session.js";

const words = {
  noScore: [
    "No scored answers yet.",
    "अभी अंक वाले जवाब नहीं हैं।",
    "ఇంకా స్కోరు ఉన్న జవాబులు లేవు.",
  ],
  start: [
    "Start a reading practice",
    "पढ़ने का अभ्यास शुरू करें",
    "చదివే సాధన మొదలుపెట్టండి",
  ],
  change: [
    "Change from the first to the latest scored day",
    "पहले और आखिरी अभ्यास दिवस के अंकों का अंतर",
    "మొదటి, చివరి సాధన రోజుల స్కోర్ల మధ్య తేడా",
  ],
  points: ["percentage points", "प्रतिशत अंक", "శాతం పాయింట్లు"],
  more: [
    "Practise on another day to compare your scores.",
    "अंक की तुलना करने के लिए किसी और दिन भी अभ्यास करें।",
    "స్కోర్లు పోల్చడానికి మరో రోజు కూడా సాధన చేయండి.",
  ],
  repeat: [
    "Practise this tool again",
    "इस साधन से फिर अभ्यास करें",
    "ఈ సాధనాన్ని మళ్లీ ప్రయత్నించండి",
  ],
};
const accuracy = (row) =>
  row.total ? Math.round((100 * row.correct) / row.total) : null;

export async function progressScreen(el, ctx) {
  const { lang, user, demo, t, title, isCurrent } = ctx;
  const word = (k) => pick(lang, words[k]);
  const dateLabel = (iso) =>
    new Intl.DateTimeFormat(lang + "-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(iso + "T00:00:00Z"));
  const heading = '<h1 class="page-title">' + t("progress") + "</h1>" +
    (demo ? '<p class="hint">' + t("demoData") + "</p>" : "");
  if (!user && !demo) {
    el.innerHTML =
      heading +
      '<section class="panel"><p class="lede">' +
      t("loginProgress") +
      '</p><a class="btn" href="#/login">' +
      t("login") +
      "</a></section>";
    return;
  }
  el.innerHTML = heading + '<p role="status">' + t("waiting") + "</p>";
  let data;
  try {
    data = demo ? readDemoProgress() : await api("progress");
  } catch (e) {
    if (isCurrent()) {
      el.innerHTML =
        heading +
        '<div class="panel"><p role="status">' +
        t("dataFail") +
        '</p><button class="outline">' +
        t("again") +
        "</button></div>";
      el.querySelector("button").onclick = () => progressScreen(el, ctx);
    }
    return;
  }
  if (!isCurrent()) return;
  const { summary, days } = data;
  const scored = days.filter((d) => d.total > 0),
    percent = accuracy(summary);
  const overall = percent === null ? "—" : percent + "%";
  const weakest = data.modes
    .filter((m) => m.total > 0 && Object.hasOwn(modes, m.mode))
    .sort(
      (a, b) =>
        a.correct / a.total - b.correct / b.total ||
        a.mode.localeCompare(b.mode),
    )[0];
  const mode = weakest?.mode || "reading";
  const cards = [
    [summary.sessions, t("attempts")],
    [summary.total, t("answers")],
    [overall, t("accuracy")],
  ];
  const metrics = cards
    .map(
      ([value, label]) =>
        '<div class="metric panel"><strong>' +
        value +
        "</strong><span>" +
        label +
        "</span></div>",
    )
    .join("");
  const rows = scored
    .map(
      (d) =>
        "<tr><td>" +
        dateLabel(d.date) +
        "</td><td>" +
        d.correct +
        " / " +
        d.total +
        "</td><td>" +
        accuracy(d) +
        "%</td></tr>",
    )
    .join("");
  const bars = scored
    .map((d) => {
      const score = accuracy(d);
      return (
        '<div class="chart-col"><b>' +
        score +
        '%</b><div class="bar" style="height:' +
        Math.max(2, score * 1.3) +
        'px"></div><span>' +
        dateLabel(d.date) +
        "</span></div>"
      );
    })
    .join("");
  let difference = word("more");
  if (scored.length >= 2) {
    const delta = accuracy(scored.at(-1)) - accuracy(scored[0]);
    difference =
      word("change") +
      " · " +
      (delta > 0 ? "+" : "") +
      delta +
      " " +
      word("points");
  }
  const graph = scored.length
    ? '<div class="chart" aria-hidden="true">' +
      bars +
      "</div><p>" +
      difference +
      "</p><details><summary>" +
      t("detail") +
      "</summary><table><thead><tr><th>" +
      t("date") +
      "</th><th>" +
      t("correct") +
      " / " +
      t("answers") +
      "</th><th>" +
      t("accuracy") +
      "</th></tr></thead><tbody>" +
      rows +
      "</tbody></table></details>"
    : "<p>" + t(summary.sessions ? "noSource" : "noProgress") + "</p>";
  const recText = weakest
    ? t("keep") +
      " " +
      title(mode) +
      ". " +
      weakest.correct +
      " / " +
      weakest.total
    : word("start");
  el.innerHTML =
    heading +
    '<div class="progress-metrics">' +
    metrics +
    '</div><section class="panel"><h2>' +
    t("history") +
    '</h2><p class="chart-info">' +
    t("period") +
    "</p>" +
    graph +
    '<button id="hear-progress" class="quiet">' +
    icon("volume") +
    t("read") +
    '</button></section><section class="panel progress-actions"><h2>' +
    t("suggest") +
    "</h2><p>" +
    escapeHtml(recText) +
    '</p><div class="actions"><a class="outline" href="#/tool/' +
    mode +
    '">' +
    title(mode) +
    " " +
    icon("arrow", 16) +
    '</a><button id="suggest" class="btn">' +
    t("personal") +
    '</button></div><div id="personal-result" role="status"></div></section>';
  el.querySelector("#hear-progress").onclick = () =>
    speak(
      [
        t("attempts"),
        summary.sessions,
        t("accuracy"),
        percent === null ? word("noScore") : overall,
        scored.length ? difference : t("noProgress"),
        recText,
      ].join(". "),
      lang,
    );
  const ask = el.querySelector("#suggest"),
    result = el.querySelector("#personal-result");
  ask.onclick = async () => {
    if (ask.disabled) return;
    ask.disabled = true;
    result.textContent = t("waiting");
    try {
      const request = {
        mode: "progress",
        language: lang,
        prompt: "",
      };
      if (demo) request.demoProgress = data;
      const { answer } = await api("ai", "POST", request);
      if (!isCurrent()) return;
      const para = document.createElement("p");
      para.textContent = answer;
      const read = document.createElement("button");
      read.className = "quiet";
      read.innerHTML = icon("volume") + t("read");
      read.onclick = () => speak(answer, lang);
      result.replaceChildren(para, read);
      speak(answer, lang);
    } catch (e) {
      if (isCurrent()) result.textContent = errorMessage(e, lang);
    } finally {
      ask.disabled = false;
    }
  };
}
