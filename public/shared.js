import { pick, tr } from "./locale.js";
export const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let activeAccount;
export function setActiveAccount(user) {
  activeAccount = user?.id;
}
export async function api(path, method = "GET", body) {
  const headers = body ? { "Content-Type": "application/json" } : {};
  if (activeAccount && !["session", "register", "login"].includes(path))
    headers["X-Expected-Account"] = activeAccount;
  const response = await fetch("/api/" + path, {
    method,
    credentials: "same-origin",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (response.status === 409 && data.error === "account_changed")
    window.location.reload();
  if (!response.ok)
    throw Object.assign(
      new Error(data.code || data.error || "request_failed"),
      { status: response.status },
    );
  return data;
}
export function errorMessage(err, lang) {
  const key = {
    invalid_credentials: "creds",
    username_taken: "taken",
    invalid_username: "invalidName",
    invalid_password: "passwordHint",
    terms_required: "agree",
    rate_limited: "quota",
    unauthorized: "expired",
    login_required: "expired",
    demo_session_required: "demoExpired",
    accounts_unavailable: "hostedAccounts",
    invalid_image: "imgErr",
    too_large: "imgErr",
    request_too_large: "imgErr",
    provider_unavailable: "service",
  }[err.message];
  if (key) return tr(lang, key);
  const errors = {
    daily_limit: [
      "Today’s AI limit has been reached. Try again tomorrow. Practice activities are still available.",
      "आज की एआई सीमा पूरी हो गई है। कल फिर कोशिश करें। अभ्यास अभी भी उपलब्ध हैं।",
      "ఈ రోజు ఏఐ పరిమితి చేరుకుంది. రేపు మళ్లీ ప్రయత్నించండి. సాధన ఇప్పటికీ అందుబాటులో ఉంది.",
    ],
    provider_timeout: [
      "Saathi’s reply took too long. Please ask again.",
      "साथी का जवाब आने में ज़्यादा समय लगा। कृपया फिर से पूछें।",
      "సాథి జవాబుకు ఎక్కువ సమయం పట్టింది. మళ్లీ అడగండి.",
    ],
    ai_unconfigured: [
      "AI replies are unavailable until this server has a Groq API key. You can still use the examples and practice activities.",
      "एआई जवाबों के लिए इस सर्वर पर Groq API कुंजी चाहिए। आप अभी भी उदाहरण और अभ्यास इस्तेमाल कर सकते हैं।",
      "ఏఐ జవాబులకు ఈ సర్వర్‌లో Groq API కీ అవసరం. మీరు ఉదాహరణలు, సాధనను ఉపయోగించవచ్చు.",
    ],
    invalid_pdf: [
      "Choose a complete, unlocked PDF up to 3 MB, or paste the notice text.",
      "3 MB तक की पूरी PDF चुनें जिस पर पासवर्ड न लगा हो, या सूचना का पाठ चिपकाएँ।",
      "3 MB వరకు ఉన్న పూర్తి, పాస్‌వర్డ్ లేని PDF ఎంచుకోండి లేదా నోటీసు పాఠ్యాన్ని అతికించండి.",
    ],
    pdf_limit: [
      "Attach only the relevant pages or paste the notice text.",
      "केवल ज़रूरी पन्ने लगाएँ या सूचना का पाठ चिपकाएँ।",
      "అవసరమైన పేజీలను మాత్రమే జోడించండి లేదా నోటీసు పాఠ్యాన్ని అతికించండి.",
    ],
    missing_material: [
      "Add the notice as text, a photo or a PDF before asking.",
      "सवाल पूछने से पहले सूचना का पाठ, फ़ोटो या PDF जोड़ें।",
      "అడిగే ముందు నోటీసు పాఠ్యం, ఫోటో లేదా PDF జోడించండి.",
    ],
    private_material: [
      "Enter just a topic for the online search.",
      "ऑनलाइन खोज के लिए केवल विषय लिखें।",
      "శోధన కోసం అంశం మాత్రమే ఇవ్వండి.",
    ],
    unverified_source: [
      "No verified source was found. Try a more specific topic.",
      "पुष्ट स्रोत नहीं मिला। अधिक स्पष्ट विषय देकर कोशिश करें।",
      "ధ్రువీకరించిన మూలం దొరకలేదు. మరింత నిర్దిష్ట అంశంతో ప్రయత్నించండి.",
    ],
  };
  if (errors[err.message]) return pick(lang, errors[err.message]);
  return tr(
    lang,
    err.status === 429
      ? "quota"
      : err.status === 401
        ? "expired"
        : !err.status || err.status >= 500
          ? "service"
          : "err",
  );
}
let timer,
  rec = null,
  utterance = null;
export function notify(text) {
  const el = document.querySelector("#toast");
  el.textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => {
    el.textContent = "";
  }, 6500);
}
export function stopVoice() {
  if (rec) {
    rec.onresult = null;
    try {
      rec.abort();
    } catch {}
    rec = null;
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  utterance = null;
}
const speechLocale = { en: "en-IN", hi: "hi-IN", te: "te-IN", ta: "ta-IN", kn: "kn-IN" };
export function speak(text, lang, onEnd, onUnavailable = notify) {
  stopVoice();
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    onUnavailable(tr(lang, "voiceUnavailable"));
    return;
  }
  const reading = new SpeechSynthesisUtterance(text);
  utterance = reading;
  reading.lang = speechLocale[lang];
  reading.rate = 0.91;
  const voices = window.speechSynthesis.getVoices();
  const match =
    voices.find((v) => v.lang.toLowerCase() === reading.lang.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang + "-"));
  if (match) reading.voice = match;
  reading.onerror = (event) => {
    if (
      utterance === reading &&
      !["interrupted", "canceled"].includes(event.error)
    )
      onUnavailable(tr(lang, "voiceUnavailable"));
  };
  reading.onend = () => {
    if (utterance === reading) onEnd?.();
  };
  window.speechSynthesis.speak(reading);
}
export function listen(lang, onResult, button, onFail) {
  const wasRecording = rec && button?.dataset.recording === "true";
  stopVoice();
  if (wasRecording) return;
  const Engine = window.SpeechRecognition || window.webkitSpeechRecognition;
  function fail(key) {
    notify(tr(lang, key));
    onFail?.();
  }
  if (!Engine) {
    fail("noMic");
    return;
  }
  const instance = new Engine();
  rec = instance;
  instance.lang = speechLocale[lang];
  instance.interimResults = false;
  instance.continuous = false;
  const previous = button?.innerHTML;
  if (button) {
    button.textContent = tr(lang, "listening");
    button.dataset.recording = "true";
  }
  let received = false,
    failed = false;
  instance.onresult = (event) => {
    const said = event.results?.[0]?.[0]?.transcript?.trim();
    if (said) {
      received = true;
      onResult(said);
    }
  };
  instance.onerror = (event) => {
    failed = true;
    if (event.error === "aborted") return;
    fail(
      ["not-allowed", "service-not-allowed"].includes(event.error)
        ? "denied"
        : "retryVoice",
    );
  };
  instance.onend = () => {
    if (rec === instance) {
      rec = null;
      if (!failed && !received) fail("retryVoice");
    }
    if (button?.isConnected && button.dataset.recording === "true") {
      button.innerHTML = previous;
      delete button.dataset.recording;
    }
  };
  try {
    instance.start();
  } catch {
    instance.onend();
    fail("noMic");
  }
}
export const normalized = (text) =>
  text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
