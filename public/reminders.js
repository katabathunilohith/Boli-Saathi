import { spokenTime } from "./reminder-time.js";
import { listen } from "./shared.js";
import { demoReminders } from "./demo-session.js";
import { tr, translated } from "./locale.js";
if (!document.querySelector('link[href="/reminders.css"]')) {
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = "/reminders.css";
  document.head.append(sheet);
}
let guests = [];
export function clearGuestReminders() {
  guests = [];
}

const strings = {
  en: [
    "Notice reminders",
    "Choose when to check this notice. Reminders appear when you open this page.",
    "Guest reminders last until this page is closed or refreshed.",
    "What do you need to do?",
    "Check this notice",
    "When",
    "Tomorrow at 9 AM",
    "Choose a date and time",
    "Save reminder",
    "Done",
    "Could not save or load reminders. Try again.",
    "Choose a future time within one year.",
    "Say the reminder",
    "Your reminders",
    "Microphone unavailable. You can type your reminder.",
    "Due",
  ],
  hi: [
    "सूचना की याद दिलाएँ",
    "सूचना कब देखनी है चुनें। इस पेज को खोलने पर आपकी याद दिलाने वाली सूची दिखेगी।",
    "अतिथि की सूची पेज बंद करने या फिर से लोड करने तक रहती है।",
    "आपको क्या करना है?",
    "यह सूचना देखनी है",
    "कब",
    "कल सुबह 9 बजे",
    "तारीख और समय चुनें",
    "याद दिलाने के लिए सहेजें",
    "हो गया",
    "सूची सहेजी या खोली नहीं जा सकी। फिर कोशिश करें।",
    "अगले एक साल के भीतर का समय चुनें।",
    "बोलकर याद दर्ज करें",
    "आपकी सूची",
    "माइक्रोफ़ोन उपलब्ध नहीं है। आप लिख सकते हैं।",
    "समय हो गया",
  ],
  te: [
    "నోటీసు గుర్తులు",
    "ఈ నోటీసు ఎప్పుడు చూడాలో ఎంచుకోండి. ఈ పేజీ తెరిచినప్పుడు మీ గుర్తులు కనిపిస్తాయి.",
    "అతిథి గుర్తులు ఈ పేజీని మూసే వరకు లేదా రీలోడ్ చేసే వరకు ఉంటాయి.",
    "ఏం చేయాలి?",
    "ఈ నోటీసు చూడాలి",
    "ఎప్పుడు",
    "రేపు ఉదయం 9 గంటలకు",
    "తేదీ, సమయం ఎంచుకోండి",
    "గుర్తు దాచు",
    "పూర్తయింది",
    "గుర్తులు దాచడం లేదా తెరవడం కుదరలేదు. మళ్లీ ప్రయత్నించండి.",
    "ఏడాదిలోపు రాబోయే సమయాన్ని ఎంచుకోండి.",
    "గుర్తును చెప్పండి",
    "మీ గుర్తులు",
    "మైక్రోఫోన్ అందుబాటులో లేదు. మీరు టైప్ చేయవచ్చు.",
    "సమయం అయింది",
  ],
};
const element = (tag, text) =>
  Object.assign(document.createElement(tag), { textContent: text || "" });
const button = (label, fn) => {
  const b = element("button", label);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
};

export function mountReminders(container, { lang, user, demo, speak }) {
  const t = strings[lang] || strings.en.map(value => translated(lang, value));
  const locale = lang + "-IN";
  const details = element("details");
  details.className = "notice-reminders";
  const form = element("form"),
    title = element("input"),
    time = element("input"),
    status = element("p"),
    list = element("ul");
  const label = element("label", t[3]),
    timeLabel = element("label", t[5]);
  title.value = t[4];
  title.maxLength = 160;
  title.required = true;
  label.append(title);
  time.type = "datetime-local";
  time.required = true;
  timeLabel.append(time);
  status.setAttribute("role", "status");
  function preset() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    time.value = new Date(d - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }
  preset();
  const save = element("button", t[8]);
  save.type = "submit";
  const voiceLabel = button(t[12], () =>
    listen(
      lang,
      (said) => {
        title.value = said.trim().slice(0, 160);
      },
      voiceLabel,
    ),
  );
  const timeWords =
    {
      ta: ["நேரத்தைச் சொல்லுங்கள்", "வியாழன் மாலை என்பது போல் சொல்லுங்கள். சேமிக்கும் முன் நேரத்தைச் சரிபாருங்கள்."],
      kn: ["ಸಮಯ ಹೇಳಿ", "ಗುರುವಾರ ಸಂಜೆ ಎಂಬಂತೆ ಹೇಳಿ. ಉಳಿಸುವ ಮೊದಲು ಸಮಯವನ್ನು ಪರಿಶೀಲಿಸಿ."],
      en: [
        "Say when",
        "Say a day and time of day, like “Thursday evening”. Check the time before saving.",
      ],
      hi: [
        "समय बोलें",
        "दिन और समय बोलें, जैसे “गुरुवार शाम”। सहेजने से पहले समय देखें।",
      ],
      te: [
        "సమయం చెప్పండి",
        "“గురువారం సాయంత్రం”లా రోజు, సమయం చెప్పండి. దాచే ముందు సమయం చూడండి.",
      ],
    }[lang] || [];
  const voiceTime = button(timeWords[0], () =>
    listen(
      lang,
      (said) => {
        const due = spokenTime(said);
        if (!due) {
          status.textContent = timeWords[1];
          if (speak) speak(timeWords[1]);
          return;
        }
        time.value = new Date(due - due.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        status.textContent = due.toLocaleString(locale, {
          dateStyle: "long",
          timeStyle: "short",
        });
        if (speak) speak(status.textContent);
      },
      voiceTime,
    ),
  );
  form.append(
    label,
    voiceLabel,
    timeLabel,
    voiceTime,
    element("p", timeWords[1]),
    button(t[6], preset),
    save,
  );
  details.append(element("summary", t[0]), element("p", t[1]));
  if (!user) details.append(element("p", demo ? tr(lang, "demoData") : t[2]));
  details.append(form, status, element("h3", t[13]), list);
  container.replaceChildren(details);

  async function api(method, body) {
    const res = await fetch("/api/reminders", {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Expected-Account": user.id,
      },
      body: body && JSON.stringify(body),
    });
    if (
      res.status === 409 &&
      (await res.clone().json()).error === "account_changed"
    )
      location.reload();
    if (!res.ok) throw Error();
    return res.json();
  }
  const localRows = () => demo ? demoReminders.read() : guests;
  function saveLocalRows(rows) {
    if (demo) demoReminders.write(rows);
    else guests = rows;
  }
  async function refresh() {
    const rows = user ? (await api("GET")).reminders : localRows();
    list.replaceChildren();
    for (const row of rows) {
      const due = new Date(row.dueAt);
      const message =
        (due <= new Date() ? t[15] + " · " : "") +
        row.label +
        " · " +
        due.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
      const li = element("li", message + " ");
      if (speak) li.append(button("🔊", () => speak(message)));
      if (li.lastElementChild)
        li.lastElementChild.setAttribute("aria-label", message);
      li.append(
        button(t[9], async () => {
          try {
            if (user) await api("DELETE", { id: row.id });
            else saveLocalRows(localRows().filter((r) => r.id !== row.id));
            await refresh();
          } catch {
            status.textContent = t[10];
          }
        }),
      );
      list.append(li);
    }
  }
  details.addEventListener("toggle", () => {
    if (details.open)
      refresh().catch(() => {
        status.textContent = t[10];
      });
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (save.disabled) return;
    const when = new Date(time.value).getTime();
    if (
      !Number.isFinite(when) ||
      when <= Date.now() ||
      when > Date.now() + 366 * 86400000
    ) {
      status.textContent = t[11];
      return;
    }
    const row = {
      id: crypto.randomUUID(),
      label: title.value.trim(),
      dueAt: new Date(when).toISOString(),
    };
    if (!row.label) {
      title.focus();
      return;
    }
    save.disabled = true;
    status.textContent = "";
    try {
      if (user) await api("POST", row);
      else
        saveLocalRows([...localRows(), row].sort((a, b) =>
          a.dueAt.localeCompare(b.dueAt),
        ));
      await refresh();
      status.textContent = t[13] + " · " + row.label;
    } catch {
      status.textContent = t[10];
    } finally {
      save.disabled = false;
    }
  });
}
