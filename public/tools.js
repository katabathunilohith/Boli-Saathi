import { examples } from "./examples.js";
import { practice } from "./practice.js";
import { pick } from "./locale.js";
import { icon } from "./icons.js";
import {
  api,
  escapeHtml as esc,
  errorMessage,
  speak,
  listen,
  normalized,
  notify,
  stopVoice,
} from "./shared.js";
import { mountReminders } from "./reminders.js";
import { saveDemoPractice } from "./demo-session.js";

export function toolScreen(main, mode, ctx) {
  const { lang, user, t, title, description, isCurrent } = ctx;
  const items = examples[mode],
    local = (row) => pick(lang, row);
  const section = (selector) => main.querySelector(selector);
  let position = 0,
    handsFree = false;
  main.innerHTML =
    '<a class="back" href="#/home">' +
    icon("back", 17) +
    t("home") +
    '</a><header class="tooltitle"><span class="activity-art c-' +
    mode +
    '" aria-hidden="true"></span><div><h1>' +
    title(mode) +
    "</h1><p>" +
    description(mode) +
    '</p></div><button id="mode-guide" class="quiet">' +
    icon("volume") +
    t("modeGuide") +
    '</button></header><div class="work-grid"><div class="stack"><section class="panel"><h2>' +
    t("sample") +
    '</h2><div class="samples" id="samples"></div><div class="samplebox" id="example" aria-live="polite"></div><div class="actions"><button id="read-example" class="minor">' +
    icon("volume", 16) +
    t("read") +
    '</button><button id="sample-voice" class="minor">' +
    icon("mic", 16) +
    t("useVoice") +
    '</button></div><p class="voice-guide">' +
    local([
      "Say a section name, “next”, “previous”, “repeat”, or “stop”.",
      "भाग का नाम, “अगला”, “पिछला”, “दोहराएँ” या “बंद” कहें।",
      "భాగం పేరు, “తదుపరి”, “వెనుకకు”, “మళ్లీ” లేదా “ఆపండి” చెప్పండి.",
    ]) +
    '</p></section><section class="panel" id="practice"></section></div><div class="stack"><section class="panel" id="ai-panel"></section>' +
    (mode === "notice" ? '<div class="panel" id="reminders"></div>' : "") +
    "</div></div>";
  function readSample() {
    speak(
      local(items[position][0]) + ". " + local(items[position][1]),
      lang,
      () => {
        if (handsFree && isCurrent()) recordCommand();
      },
    );
  }
  function selectStep(index, read = false) {
    position = index;
    section("#samples").innerHTML = items
      .map(
        ([name], i) =>
          '<button data-step="' +
          i +
          '" aria-pressed="' +
          (i === index) +
          '">' +
          local(name) +
          "</button>",
      )
      .join("");
    section("#example").innerHTML =
      "<h3>" +
      local(items[index][0]) +
      "</h3><p>" +
      local(items[index][1]) +
      "</p>";
    main.querySelectorAll("[data-step]").forEach(
      (b) =>
        (b.onclick = () => {
          selectStep(Number(b.dataset.step));
          section('[data-step="' + position + '"]').focus();
        }),
    );
    if (read) readSample();
  }
  selectStep(0);
  section("#read-example").onclick = readSample;
  section("#mode-guide").onclick = () =>
    speak(
      title(mode) +
        ". " +
        description(mode) +
        ". " +
        items.map((it) => local(it[0])).join(". "),
      lang,
    );
  const voice = section("#sample-voice");
  const endCommands = () => {
    handsFree = false;
    voice.setAttribute("aria-pressed", "false");
  };
  function recordCommand() {
    listen(
      lang,
      (said) => {
        const words = normalized(said),
          matches = (ls) => ls.some((w) => words.includes(normalized(w)));
        if (matches(["நிறுத்து", "ನಿಲ್ಲಿಸು", "ನಿಲ್ಲಿಸಿ", "stop", "रुको", "बंद", "ఆపు", "ఆపండి"])) {
          endCommands();
          return;
        }
        if (matches([t("next"), "அடுத்த", "அடுத்து", "ಮುಂದೆ", "next", "अगला", "आगे", "తదుపరి", "ముందుకు"]))
          selectStep(Math.min(position + 1, items.length - 1), true);
        else if (
          matches([
            t("previous"), "முந்தைய", "ಹಿಂದೆ", "previous",
            "back",
            "पिछला",
            "पीछे",
            "వెనుకకు",
            "ముందు భాగం",
          ])
        )
          selectStep(Math.max(0, position - 1), true);
        else if (
          matches([
            "மீண்டும்", "ಮತ್ತೆ", "ಮರುಕಳಿಸಿ", "repeat",
            "read",
            "दोहराएँ",
            "दोहराओ",
            "सुनाओ",
            "మళ్లీ",
            "వినిపించు",
          ])
        )
          readSample();
        else {
          const i = items.findIndex(([names]) =>
            [local(names), ...names].some((name) => words.includes(normalized(name))),
          );
          if (i >= 0) selectStep(i, true);
          else {
            endCommands();
            notify(t("retryVoice"));
          }
        }
      },
      voice,
      endCommands,
    );
  }
  voice.onclick = () => {
    if (handsFree) {
      endCommands();
      stopVoice();
      return;
    }
    handsFree = true;
    voice.setAttribute("aria-pressed", "true");
    recordCommand();
  };
  mountPractice(section("#practice"), mode, ctx);
  mountAI(section("#ai-panel"), mode, ctx);
  if (mode === "notice")
    mountReminders(section("#reminders"), {
      lang,
      user,
      demo: ctx.demo,
      speak: (text) => speak(text, lang),
    });
}
function mountPractice(el, mode, { lang, t, user, demo, isCurrent }) {
  const savesProgress = Boolean(user || demo);
  const questions = practice[lang][mode],
    one = (s) => el.querySelector(s);
  let index = 0,
    correct = 0,
    selected = null,
    checked = false,
    eventId = null,
    saving = false,
    saved = false;
  const words = [
    ["1", "one", "ஒன்று", "ಒಂದು", "first", "एक", "पहला", "ఒకటి", "మొదటి"],
    ["2", "two", "இரண்டு", "ಎರಡು", "second", "दो", "दूसरा", "రెండు", "రెండవ"],
    ["3", "three", "மூன்று", "ಮೂರು", "third", "तीन", "तीसरा", "మూడు", "మూడవ"],
    ["4", "four", "fourth", "चार", "చौथा", "నాలుగు", "నాల్గవ"],
  ];
  function start() {
    index = correct = 0;
    selected = null;
    checked = false;
    saved = false;
    saving = false;
    eventId =
      crypto.randomUUID?.() ??
      "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (
          +c ^
          (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))
        ).toString(16),
      );
    draw();
    readQuestion();
  }
  function readQuestion() {
    const q = questions[index];
    const heading =
      pick(lang, ["Question", "सवाल", "ప్రశ్న"]) +
      " " +
      (index + 1) +
      " / " +
      questions.length +
      ". ";
    speak(
      heading +
        q.q +
        ". " +
        q.options.map((answer, i) => i + 1 + ". " + answer).join(". "),
      lang,
    );
  }
  function submit(choice) {
    if (checked || choice === null) return;
    selected = choice;
    checked = true;
    const q = questions[index],
      ok = selected === q.answer;
    if (ok) correct++;
    draw();
    speak(
      q.options[selected] +
        ". " +
        (ok ? t("correct") : t("review")) +
        ". " +
        q.why +
        ". " +
        t("next"),
      lang,
    );
  }
  function advance() {
    if (!checked) return;
    if (index === questions.length - 1) {
      result();
      return;
    }
    index++;
    selected = null;
    checked = false;
    draw();
    readQuestion();
  }
  function draw() {
    const q = questions[index];
    el.innerHTML =
      "<h2>" +
      t("practice") +
      '</h2><p class="hint">' +
      (index + 1) +
      " / " +
      questions.length +
      "</p><h3>" +
      esc(q.q) +
      '</h3><div class="choices">' +
      q.options
        .map(
          (answer, i) =>
            '<button class="choice" data-choice="' +
            i +
            '" aria-pressed="' +
            (selected === i) +
            '" ' +
            (checked ? "disabled" : "") +
            ">" +
            (i + 1) +
            ". " +
            esc(answer) +
            "</button>",
        )
        .join("") +
      '</div><p id="practice-status" class="samplebox" role="status">' +
      (checked
        ? (selected === q.answer ? t("correct") : t("review")) +
          " · " +
          esc(q.why)
        : "") +
      '</p><div class="actions"><button class="btn" ' +
      (checked
        ? 'id="practice-next"'
        : 'id="practice-submit" ' + (selected === null ? "disabled" : "")) +
      ">" +
      t(checked ? "next" : "confirm") +
      '</button><button class="minor" id="practice-mic">' +
      icon("mic", 16) +
      t(checked ? "useVoice" : "speakChoice") +
      '</button><button class="quiet" id="practice-read">' +
      icon("volume", 16) +
      t("listen") +
      "</button></div>";
    el.querySelectorAll("[data-choice]").forEach(
      (b) =>
        (b.onclick = () => {
          selected = Number(b.dataset.choice);
          el.querySelectorAll("[data-choice]").forEach((button, i) =>
            button.setAttribute("aria-pressed", String(selected === i)),
          );
          one("#practice-submit").disabled = false;
        }),
    );
    if (checked) one("#practice-next").onclick = advance;
    else one("#practice-submit").onclick = () => submit(selected);
    one("#practice-read").onclick = readQuestion;
    const mic = one("#practice-mic");
    mic.onclick = () =>
      listen(
        lang,
        (said) => {
          const word = normalized(said);
          if (checked) {
            if (
              ["அடுத்து", "ಮುಂದೆ", "next", "अगला", "आगे", "తదుపరి", "ముందుకు"].some((s) =>
                word.includes(s),
              )
            )
              advance();
            else notify(t("retryVoice"));
            return;
          }
          const choice = q.options.findIndex(
            (text, i) =>
              normalized(text) === word ||
              words[i]?.some((n) => word.split(" ").includes(n)),
          );
          if (choice >= 0) submit(choice);
          else notify(t("retryVoice"));
        },
        mic,
      );
  }
  async function save() {
    if (saving || saved || !savesProgress) return;
    saving = true;
    one("#practice-status").textContent = t("waiting");
    one("#retry-save").hidden = true;
    try {
      const result = { eventId, mode, correct, total: questions.length };
      if (demo) saveDemoPractice(result);
      else await api("progress", "POST", result);
      saved = true;
      if (isCurrent())
        one("#practice-status").textContent = t(demo ? "demoSaved" : "saved");
    } catch (e) {
      if (isCurrent()) {
        one("#practice-status").textContent =
          t("saveFail") + " " + errorMessage(e, lang);
        one("#retry-save").hidden = false;
      }
    } finally {
      saving = false;
      if (isCurrent()) one("#restart").disabled = false;
    }
  }
  function result() {
    el.innerHTML =
      "<h2>" +
      t("done") +
      "</h2><h3>" +
      correct +
      " / " +
      questions.length +
      '</h3><p id="practice-status" role="status">' +
      (savesProgress ? "" : t("guestResult")) +
      '</p><div class="actions"><button class="outline" id="restart" ' +
      (savesProgress ? "disabled" : "") +
      ">" +
      t("again") +
      '</button><button id="retry-save" class="minor" hidden>' +
      t("retrySave") +
      '</button><a class="quiet" href="#/' +
      (savesProgress ? "progress" : "login") +
      '">' +
      t(savesProgress ? "progress" : "login") +
      "</a></div>";
    one("#restart").onclick = start;
    one("#retry-save").onclick = () => {
      one("#restart").disabled = true;
      save();
    };
    speak(t("done") + ". " + correct + " / " + questions.length, lang);
    if (savesProgress) save();
  }
  el.innerHTML =
    "<h2>" +
    t("practice") +
    "</h2><p>" +
    t("practiceDesc") +
    '</p><div class="actions"><button class="outline" id="practice-start">' +
    icon("play", 16) +
    t("start") +
    "</button></div>";
  one("#practice-start").onclick = start;
}
const aiHints = {
  notice: [
    "Who does this notice apply to?",
    "यह सूचना किसके लिए है?",
    "ఈ నోటీసు ఎవరికి వర్తిస్తుంది?",
  ],
  homework: [
    "What can I ask my child about this homework?",
    "इस होमवर्क पर बच्चे से क्या पूछूँ?",
    "ఈ హోంవర్క్ గురించి మా పిల్లలను ఏం అడగాలి?",
  ],
  question: [
    "How can I ask this in my class? Say which language you use in class.",
    "कक्षा में यह कैसे पूछूँ? कक्षा की भाषा भी बताएँ।",
    "తరగతిలో ఇది ఎలా అడగాలి? తరగతి భాష కూడా చెప్పండి.",
  ],
  book: [
    "Find the passage that explains…",
    "वह अंश ढूँढें जो बताता है…",
    "దీన్ని వివరించే పాఠ్యభాగాన్ని వెతకండి…",
  ],
  reading: [
    "Help me read this word.",
    "इस शब्द को पढ़ने में मदद करें।",
    "ఈ పదం చదవడానికి సహాయం చేయండి.",
  ],
  practical: [
    "What is the next step in this checklist?",
    "इस सूची में अगला चरण क्या है?",
    "ఈ జాబితాలో తదుపరి దశ ఏది?",
  ],
};
function readAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("image"));
    reader.readAsDataURL(file);
  });
}
function mountAI(el, mode, { lang, t, user, demo, isCurrent }) {
  const one = (s) => el.querySelector(s);
  let history = [],
    busy = false,
    previousSource = "",
    last = "";
  el.innerHTML = "<h2>" + t("own") + "</h2>";
  if (!user && !demo) {
    el.insertAdjacentHTML(
      "beforeend",
      "<p>" +
        t("loginAI") +
        '</p><div class="actions"><a href="#/login" class="outline">' +
        icon("user", 16) +
        t("login") +
        "</a></div>",
    );
    return;
  }
  el.insertAdjacentHTML(
    "beforeend",
    '<form id="ai-form">' +
      (mode === "notice"
        ? ""
        : '<label class="checkline"><input type="checkbox" id="fresh">' +
          t("fresh") +
          '</label><p class="hint" id="fresh-note" hidden>' +
          t("freshNote") +
          "</p>") +
      '<div id="attachment"><label class="field">' +
      t("material") +
      " · " +
      t("optional") +
      '<textarea id="material" rows="3" maxlength="12000"></textarea></label><button type="button" class="quiet" id="dictate-material">' +
      icon("mic", 15) +
      pick(lang, ["Speak your material", "पाठ बोलें", "పాఠ్యం చెప్పండి"]) +
      "</button>" +
      (mode === "notice"
        ? '<label class="field">' +
          t("img") +
          '<input id="notice-image" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label>'
        : "") +
      '</div><label class="field">' +
      t("questionLabel") +
      '<textarea required maxlength="1500" id="prompt" rows="2" placeholder="' +
      esc(pick(lang, aiHints[mode])) +
      '"></textarea></label><p class="hint">' +
      t("uploadPrivacy") +
      '</p><div class="actions"><button class="btn" type="submit">' +
      t("ask") +
      '</button><button id="dictate" type="button" class="minor">' +
      icon("mic", 16) +
      t("dictate") +
      '</button></div></form><p class="statusline" role="status" id="ai-status"></p><div id="answer" class="resultbox" aria-live="polite"></div>',
  );
  const fresh = one("#fresh"),
    file = one("#notice-image");
  const materialMic = one("#dictate-material");
  materialMic.onclick = () =>
    listen(
      lang,
      (said) => {
        const field = one("#material");
        field.value = [field.value, said]
          .filter(Boolean)
          .join(" ")
          .slice(0, 12000);
        history = [];
        previousSource = "";
      },
      materialMic,
    );
  if (fresh)
    fresh.onchange = () => {
      one("#attachment").hidden = fresh.checked;
      one("#fresh-note").hidden = !fresh.checked;
    };
  function validFile(f) {
    return (
      !f ||
      (["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
        f.type,
      ) &&
        f.size > 0 &&
        f.size <= 3 * 1024 * 1024)
    );
  }
  if (file)
    file.onchange = () => {
      if (!validFile(file.files[0])) {
        file.value = "";
        one("#ai-status").textContent = t("imgErr");
      }
      history = [];
      previousSource = "";
    };
  one("#material").oninput = () => {
    history = [];
    previousSource = "";
  };
  async function send(read = false) {
    const prompt = one("#prompt").value.trim(),
      search = fresh?.checked || false;
    if (busy || !prompt) return;
    const f = file?.files?.[0];
    if (!validFile(f)) {
      one("#ai-status").textContent = t("imgErr");
      return;
    }
    busy = true;
    one("#ai-status").textContent = t("waiting");
    for (const b of el.querySelectorAll("button,input,textarea"))
      b.disabled = true;
    try {
      const data = { mode, language: lang, prompt, fresh: search },
        source = one("#material").value.trim();
      if (!search) {
        if (source) data.material = source;
        if (f)
          data[f.type === "application/pdf" ? "pdf" : "image"] =
            await readAttachment(f);
        if (history.length && source === previousSource)
          data.history = history.slice(-8);
      }
      const reply = await api("ai", "POST", data);
      if (!isCurrent()) return;
      last = String(reply.answer || "");
      if (!search) {
        previousSource = source;
        history.push(
          { role: "user", text: prompt.slice(0, 1500) },
          { role: "assistant", text: last.slice(0, 1800) },
        );
        history = history.slice(-8);
      }
      const sources = (reply.sources || []).filter((s) => {
        try {
          return ["https:", "http:"].includes(new URL(s.url).protocol);
        } catch {
          return false;
        }
      });
      const cited = new Set(sources.map((s) => s.url));
      const answerHtml = Array.isArray(reply.segments)
        ? reply.segments
            .map((segment) => {
              const text = esc(segment.text);
              if (!cited.has(segment.url)) return text;
              return (
                '<a href="' +
                esc(segment.url) +
                '" target="_blank" rel="noreferrer" title="' +
                esc(segment.title) +
                '">' +
                text +
                "</a>"
              );
            })
            .join("")
        : esc(last);
      one("#answer").innerHTML =
        "<h3>" +
        t("aiResult") +
        '</h3><p class="answer">' +
        answerHtml +
        "</p>" +
        (sources.length
          ? "<h4>" +
            t("sources") +
            "</h4><ul>" +
            sources
              .map(
                (s) =>
                  '<li><a target="_blank" rel="noreferrer" href="' +
                  esc(s.url) +
                  '">' +
                  esc(s.title || s.url) +
                  "</a></li>",
              )
              .join("") +
            "</ul>"
          : "") +
        '<p class="hint">' +
        t("aiHint") +
        '</p><button type="button" class="quiet" id="read-reply">' +
        icon("volume", 16) +
        t("listen") +
        "</button>";
      one("#read-reply").onclick = () => speak(last, lang);
      one("#ai-status").textContent = "";
      if (read) speak(last, lang);
    } catch (e) {
      if (isCurrent()) one("#ai-status").textContent = errorMessage(e, lang);
    } finally {
      busy = false;
      if (isCurrent())
        for (const b of el.querySelectorAll("button,input,textarea"))
          b.disabled = false;
    }
  }
  one("form").onsubmit = (e) => {
    e.preventDefault();
    send();
  };
  const mic = one("#dictate");
  mic.onclick = () =>
    listen(
      lang,
      (said) => {
        one("#prompt").value = said.slice(0, 1500);
        send(true);
      },
      mic,
    );
}
