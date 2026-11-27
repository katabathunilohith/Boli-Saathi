import tamil from "./language-ta.js";
import kannada from "./language-kn.js";
const additional = { ta: tamil, kn: kannada };
export function translated(lang, english) {
  return additional[lang]?.[english] ?? english;
}
const copy = {
  home: ["Home", "शुरुआत", "మొదటి పేజీ"],
  progress: ["My progress", "मेरी प्रगति", "నా పురోగతి"],
  login: ["Log in", "लॉग इन", "లాగిన్"],
  logout: ["Log out", "लॉग आउट", "లాగ్ అవుట్"],
  language: ["Language", "भाषा", "భాష"],
  skip: ["Skip to content", "मुख्य भाग पर जाएँ", "ప్రధాన భాగానికి వెళ్లండి"],
  title: ["What would you like to do?", "आज आप क्या करना चाहेंगे?", "ఈ రోజు మీరు ఏం చేయాలనుకుంటున్నారు?"],
  intro: [
    "Tap the microphone and say “Read a notice”. Or choose a picture below.",
    "माइक दबाकर कहें “सूचना पढ़ें”। आप नीचे कोई चित्र भी चुन सकते हैं।",
    "మైక్ నొక్కి “నోటీసు చదవండి” అనండి. లేదా కింద ఒక బొమ్మను ఎంచుకోండి.",
  ],
  openActivity: ["Open activity", "शुरू करें", "మొదలుపెట్టండి"],
  closeGuide: ["Close", "बंद करें", "మూసివేయండి"],
  speak: ["Tap to speak", "बोलने के लिए दबाएँ", "మాట్లాడటానికి నొక్కండి"],
  hearTools: ["Hear my options", "विकल्प सुनें", "ఎంపికలు వినండి"],
  tools: ["Choose an activity", "एक गतिविधि चुनें", "ఒక పనిని ఎంచుకోండి"],
  all: ["All tools", "सभी साधन", "అన్నీ"],
  education: ["Education", "शिक्षा", "విద్య"],
  everyday: ["Everyday", "रोज़मर्रा", "రోజువారీ"],
  listen: ["Listen", "सुनें", "వినండి"],
  terms: ["Terms and conditions", "नियम और शर्तें", "నియమాలు, షరతులు"],
  account: ["My account", "मेरा खाता", "నా ఖాతా"],
  demo: ["Demo", "डेमो", "డెమో"],
  demoSession: ["Demo session", "डेमो सत्र", "డెమో సెషన్"],
  demoData: [
    "Your practice results and reminders stay in this tab for this session.",
    "इस सत्र के अभ्यास के परिणाम और रिमाइंडर इसी टैब में रहते हैं।",
    "ఈ సెషన్‌లో మీ సాధన ఫలితాలు, గుర్తులు ఈ ట్యాబ్‌లోనే ఉంటాయి.",
  ],
  hostedAccounts: [
    "To keep your progress across visits, log in on a hosted version with accounts enabled.",
    "अगली बार भी अपनी प्रगति देखने के लिए, खाता सुविधा वाले होस्टेड संस्करण पर लॉग इन करें।",
    "తర్వాత కూడా మీ పురోగతిని చూడాలంటే ఖాతాల సౌకర్యం ఉన్న హోస్టెడ్ వెర్షన్‌లో లాగిన్ చేయండి.",
  ],
  demoSaved: [
    "Saved to this tab’s progress for this session.",
    "इस सत्र के लिए परिणाम इसी टैब की प्रगति में दर्ज हो गया।",
    "ఈ సెషన్ కోసం ఫలితం ఈ ట్యాబ్ పురోగతిలో నమోదైంది.",
  ],
  demoExpired: [
    "Refresh this page to start a new demo session, then ask again.",
    "नया डेमो सत्र शुरू करने के लिए पेज फिर से खोलें, फिर सवाल पूछें।",
    "కొత్త డెమో సెషన్ కోసం పేజీని రీలోడ్ చేసి మళ్లీ అడగండి.",
  ],
  languageChange: ["Language changed", "भाषा बदल गई", "భాష మారింది"],
  listening: ["Listening…", "सुन रहे हैं…", "వింటున్నాం…"],
  noMic: [
    "Voice input is unavailable here. Choose an option or type instead.",
    "यहाँ बोलकर इनपुट उपलब्ध नहीं है। विकल्प चुनें या टाइप करें।",
    "ఇక్కడ మాటల ఇన్‌పుట్ అందుబాటులో లేదు. ఎంపిక చేయండి లేదా టైప్ చేయండి.",
  ],
  denied: [
    "Microphone access was denied. Allow it in browser settings or use the buttons.",
    "माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र की सेटिंग में अनुमति दें या बटन चुनें।",
    "మైక్రోఫోన్ అనుమతి లేదు. బ్రౌజర్ సెట్టింగుల్లో అనుమతి ఇవ్వండి లేదా బటన్లు వాడండి.",
  ],
  retryVoice: [
    "I didn’t catch that. Try again or choose a button.",
    "सुनाई नहीं दिया। फिर बोलें या बटन चुनें।",
    "వినిపించలేదు. మళ్లీ చెప్పండి లేదా బటన్ ఎంచుకోండి.",
  ],
  voiceUnavailable: [
    "Read-aloud is unavailable on this device.",
    "इस डिवाइस पर पढ़कर सुनाना उपलब्ध नहीं है।",
    "ఈ పరికరంలో చదివి వినిపించడం అందుబాటులో లేదు.",
  ],
  voiceHome: [
    "Say a tool name, a language, or “my progress”.",
    "साधन या भाषा का नाम या “मेरी प्रगति” कहें।",
    "సాధనం పేరు, భాష పేరు లేదా “నా పురోగతి” చెప్పండి.",
  ],
  sample: ["Try an example", "उदाहरण आज़माएँ", "ఉదాహరణ ప్రయత్నించండి"],
  previous: ["Previous", "पिछला", "వెనుకకు"],
  next: ["Next", "अगला", "తదుపరి"],
  own: [
    "Use your own material",
    "अपनी सामग्री इस्तेमाल करें",
    "మీ పాఠ్యాన్ని ఉపయోగించండి",
  ],
  material: ["Text to work with", "पाठ या सूचना", "పాఠం లేదా నోటీసు"],
  questionLabel: [
    "What would you like help with?",
    "आपको किसमें मदद चाहिए?",
    "మీకు దేనిలో సహాయం కావాలి?",
  ],
  dictate: ["Speak your question", "सवाल बोलें", "మీ ప్రశ్న చెప్పండి"],
  ask: ["Ask Saathi", "साथी से पूछें", "సాథిని అడగండి"],
  fresh: [
    "Find current learning materials online",
    "ऑनलाइन नई शिक्षण सामग्री खोजें",
    "తాజా అభ్యాస వనరులను వెతకండి",
  ],
  freshNote: [
    "Only the question is sent for online search. Leave out personal details.",
    "ऑनलाइन खोज के लिए केवल सवाल भेजा जाता है। निजी जानकारी न लिखें।",
    "వెబ్ శోధనకు ప్రశ్న మాత్రమే పంపబడుతుంది. వ్యక్తిగత వివరాలు రాయవద్దు.",
  ],
  img: [
    "Attach a notice photo or PDF (up to 3 MB)",
    "सूचना का फ़ोटो या PDF लगाएँ (3 MB तक)",
    "నోటీసు ఫోటో లేదా PDF జోడించండి (3 MB వరకు)",
  ],
  imgErr: [
    "Choose a JPEG, PNG, WebP or PDF up to 3 MB.",
    "3 MB तक का JPEG, PNG, WebP या PDF चुनें।",
    "3 MB లోపు JPEG, PNG, WebP లేదా PDF ఎంచుకోండి.",
  ],
  waiting: ["Working…", "कृपया प्रतीक्षा करें…", "దయచేసి వేచి ఉండండి…"],
  sources: ["Sources", "स्रोत", "మూలాలు"],
  aiHint: [
    "Review the reply against the source before acting on it.",
    "कार्रवाई से पहले उत्तर को मूल सामग्री से मिलाएँ।",
    "చర్య తీసుకునే ముందు జవాబును మూలంతో సరిపోల్చండి.",
  ],
  loginAI: [
    "Log in to ask about your own material. You can try the example and practice below.",
    "अपनी सामग्री के लिए लॉग इन करें। उदाहरण और अभ्यास बिना खाते के कर सकते हैं।",
    "మీ పాఠ్యం గురించి అడగడానికి లాగిన్ చేయండి. ఖాతా లేకుండానే ఉదాహరణ, సాధన అందుబాటులో ఉన్నాయి.",
  ],
  practice: ["Quick practice", "छोटा अभ्यास", "చిన్న సాధన"],
  start: ["Start practice", "अभ्यास शुरू करें", "సాధన మొదలుపెట్టండి"],
  again: ["Try again", "फिर आज़माएँ", "మళ్లీ ప్రయత్నించండి"],
  correct: ["Correct", "सही", "సరైన జవాబు"],
  review: ["Let’s check", "जवाब देखें", "జవాబు చూద్దాం"],
  done: ["Practice complete", "अभ्यास पूरा हुआ", "సాధన పూర్తయింది"],
  saved: [
    "Saved to your progress.",
    "आपकी प्रगति में दर्ज हो गया।",
    "మీ పురోగతిలో నమోదైంది.",
  ],
  guestResult: [
    "Guest practice stays in this session. Log in before your next practice to save your results.",
    "यह अतिथि अभ्यास इसी सत्र में रहेगा। अगला परिणाम सहेजने के लिए पहले लॉग इन करें।",
    "అతిథి సాధన ఈ సెషన్‌కే పరిమితం. తదుపరి ఫలితం దాచడానికి ముందుగా లాగిన్ చేయండి.",
  ],
  saveFail: [
    "Couldn’t save this result.",
    "यह परिणाम सहेजा नहीं जा सका।",
    "ఈ ఫలితం సేవ్ కాలేదు.",
  ],
  retrySave: ["Retry saving", "फिर सहेजें", "మళ్లీ దాచండి"],
  practiceDesc: [
    "Answer three questions to check your understanding.",
    "अपनी समझ जाँचने के लिए तीन सवालों के जवाब दें।",
    "మీ అవగాహనను పరీక్షించడానికి మూడు ప్రశ్నలకు జవాబివ్వండి.",
  ],
  speakChoice: ["Say an answer", "जवाब बोलें", "జవాబు చెప్పండి"],
  confirm: ["Submit answer", "जवाब की पुष्टि करें", "జవాబు నిర్ధారించండి"],
  register: ["Create an account", "खाता बनाएँ", "ఖాతా సృష్టించండి"],
  loginDesc: [
    "Save your practice and see how your understanding changes over time.",
    "अपना अभ्यास सहेजें और समय के साथ अपनी प्रगति देखें।",
    "మీ సాధనను దాచి కాలక్రమంలో మార్పును చూడండి.",
  ],
  username: ["Username", "उपयोगकर्ता नाम", "వినియోగదారు పేరు"],
  password: ["Password", "पासवर्ड", "పాస్‌వర్డ్"],
  passwordHint: [
    "Use 8–128 characters.",
    "8–128 अक्षर इस्तेमाल करें।",
    "8–128 అక్షరాలు వాడండి.",
  ],
  agree: [
    "I agree to the terms and conditions.",
    "मैं नियम और शर्तें स्वीकार करता/करती हूँ।",
    "నియమాలు, షరతులకు అంగీకరిస్తున్నాను.",
  ],
  guest: [
    "Continue as a guest",
    "अतिथि के रूप में जारी रखें",
    "అతిథిగా కొనసాగండి",
  ],
  signedIn: ["Logged in", "लॉग इन हो गया", "లాగిన్ అయ్యారు"],
  signedOut: ["Logged out", "लॉग आउट हो गया", "లాగ్ అవుట్ అయ్యారు"],
  loginProgress: [
    "Log in to see your own practice results.",
    "अपने अभ्यास के परिणाम देखने के लिए लॉग इन करें।",
    "మీ సాధన ఫలితాలు చూడడానికి లాగిన్ చేయండి.",
  ],
  noProgress: [
    "Your first completed practice will appear here.",
    "आपका पहला पूरा अभ्यास यहाँ दिखेगा।",
    "మీరు పూర్తి చేసిన మొదటి సాధన ఇక్కడ కనిపిస్తుంది.",
  ],
  history: [
    "Accuracy over time",
    "समय के साथ सही जवाब",
    "కాలక్రమంలో సరైన జవాబులు",
  ],
  period: [
    "Last 30 days · India time",
    "पिछले 30 दिन · भारतीय समय",
    "గత 30 రోజులు · భారత సమయం",
  ],
  attempts: ["Practices completed", "पूरे किए गए अभ्यास", "పూర్తిచేసిన సాధనలు"],
  accuracy: ["Overall accuracy", "कुल सही जवाब", "మొత్తం ఖచ్చితత్వం"],
  answers: ["Questions answered", "दिए गए जवाब", "ఇచ్చిన జవాబులు"],
  suggest: ["Next practice", "अगला अभ्यास", "తదుపరి సాధన"],
  personal: [
    "Get a personal suggestion",
    "निजी सुझाव लें",
    "వ్యక్తిగత సలహా పొందండి",
  ],
  keep: [
    "Revisit the tool with your lowest practice accuracy.",
    "जिस साधन में सबसे कम सही जवाब दिए, उसका अभ्यास करें।",
    "తక్కువ మార్కులు వచ్చిన సాధనాన్ని మళ్లీ ప్రయత్నించండి.",
  ],
  detail: [
    "View scores by date",
    "तारीख के अनुसार अंक देखें",
    "తేదీ వారీగా స్కోరు చూడండి",
  ],
  date: ["Date", "तारीख", "తేదీ"],
  dataFail: [
    "Couldn’t load your progress.",
    "आपकी प्रगति नहीं खुल सकी।",
    "మీ పురోగతి లోడ్ కాలేదు.",
  ],
  err: [
    "Something went wrong. Please try again.",
    "कुछ गड़बड़ी हुई। फिर कोशिश करें।",
    "సమస్య వచ్చింది. మళ్లీ ప్రయత్నించండి.",
  ],
  service: [
    "This service is unavailable right now. You can still use the sample activities.",
    "यह सेवा अभी उपलब्ध नहीं है। उदाहरण और अभ्यास इस्तेमाल कर सकते हैं।",
    "ఈ సేవ ఇప్పుడు అందుబాటులో లేదు. ఉదాహరణలు, సాధన ఉపయోగించవచ్చు.",
  ],
  creds: [
    "Username or password is incorrect.",
    "उपयोगकर्ता नाम या पासवर्ड गलत है।",
    "వినియోగదారు పేరు లేదా పాస్‌వర్డ్ తప్పు.",
  ],
  taken: [
    "This username is taken. Choose another.",
    "यह नाम पहले से है। दूसरा नाम चुनें।",
    "ఈ పేరు ఇప్పటికే ఉంది. మరో పేరు ఎంచుకోండి.",
  ],
  invalidName: [
    "Use 2–50 letters, numbers, spaces, dots, dashes or underscores in the username.",
    "नाम में 2–50 अक्षर, अंक, खाली जगह, बिंदु, डैश या अंडरस्कोर रखें।",
    "పేరులో 2–50 అక్షరాలు, అంకెలు, ఖాళీలు, చుక్క, డాష్ లేదా అండర్‌స్కోర్ వాడండి.",
  ],
  quota: [
    "Too many requests. Please try again later.",
    "बहुत सारे अनुरोध हैं। बाद में फिर कोशिश करें।",
    "చాలా అభ్యర్థనలు వచ్చాయి. తర్వాత మళ్లీ ప్రయత్నించండి.",
  ],
  expired: [
    "Please log in again.",
    "कृपया फिर लॉग इन करें।",
    "దయచేసి మళ్లీ లాగిన్ చేయండి.",
  ],
  noSource: [
    "No practice in the last 30 days.",
    "पिछले 30 दिनों में कोई अभ्यास नहीं हुआ।",
    "గత 30 రోజుల్లో సాధన చేయలేదు.",
  ],
  modeGuide: [
    "Hear this tool",
    "इस साधन के बारे में सुनें",
    "ఈ సాధనం గురించి వినండి",
  ],
  stop: ["Stop listening", "सुनना बंद करें", "ఆపండి"],
  step: ["Step", "चरण", "దశ"],
  practiceNav: [
    "Say “next”, “previous”, or an answer number.",
    "“अगला”, “पिछला” या जवाब का नंबर बोलें।",
    "“తదుపరి”, “వెనుకకు” లేదా జవాబు సంఖ్య చెప్పండి.",
  ],
  useVoice: ["Voice controls", "बोलकर चलाएँ", "మాటలతో నడపండి"],
  optional: ["Optional", "वैकल्पिक", "ఐచ్ఛికం"],
  exampleOf: ["of", "में से", "/"],
  read: ["Read aloud", "पढ़कर सुनाएँ", "చదివి వినిపించండి"],
  aiResult: ["Saathi’s reply", "साथी का जवाब", "సాథి జవాబు"],
  helpLogin: [
    "For children, use this with a parent or guardian.",
    "बच्चे इसका उपयोग माता-पिता या अभिभावक के साथ करें।",
    "పిల్లలు తల్లిదండ్రులు లేదా సంరక్షకులతో ఉపయోగించాలి.",
  ],
  menu: ["Menu", "मेनू", "మెనూ"],
  uploadPrivacy: [
    "Saathi sends your question and shared material to Groq. Only share material you have permission to send.",
    "साथी आपका सवाल और साझा की गई सामग्री Groq को भेजता है। केवल वही सामग्री साझा करें जिसे भेजने की अनुमति है।",
    "సాథి మీ ప్రశ్నను, మీరు పంచుకున్న సమాచారాన్ని Groqకి పంపుతుంది. పంపే అనుమతి ఉన్న సమాచారాన్ని మాత్రమే పంచుకోండి.",
  ],
};
const index = { en: 0, hi: 1, te: 2 };
export const langs = { en: "English", hi: "हिन्दी", te: "తెలుగు", ta: "தமிழ்", kn: "ಕನ್ನಡ" };
export const tr = (lang, key) => copy[key] ? pick(lang, copy[key]) : key;
export const pick = (lang, row) => row[index[lang]] ?? translated(lang, row[0]);
export const modes = {
  notice: [
    ["Chitthi Saathi", "चिट्ठी साथी", "చిట్ఠీ సాథి"],
    [
      "Understand notices and find out what to do next.",
      "सूचना समझें और जानें आगे क्या करना है।",
      "నోటీసు అర్థం చేసుకుని తర్వాత ఏం చేయాలో తెలుసుకోండి.",
    ],
  ],
  homework: [
    ["Ghar Ki Class", "घर की क्लास", "ఘర్ కీ క్లాస్"],
    [
      "Help your child with homework in your language.",
      "अपनी भाषा में बच्चे के होमवर्क में मदद करें।",
      "మీ భాషలో పిల్లల హోంవర్క్‌కు సహాయం చేయండి.",
    ],
  ],
  question: [
    ["Sawal Setu", "सवाल सेतु", "సవాల్ సేతు"],
    [
      "Turn your thoughts into a classroom question.",
      "अपने विचार को कक्षा में पूछने लायक सवाल बनाएँ।",
      "మీ ఆలోచనను తరగతిలో అడిగే ప్రశ్నగా మార్చండి.",
    ],
  ],
  book: [
    ["Book Khojo", "बुक खोजो", "బుక్ ఖోజో"],
    [
      "Find a passage and hear it read aloud.",
      "पाठ का हिस्सा खोजें और सुनें।",
      "పాఠ్యభాగాన్ని వెతికి చదివి వినండి.",
    ],
  ],
  reading: [
    ["Kaam Se Padhai", "काम से पढ़ाई", "కామ్ సే పఢాయి"],
    [
      "Practise reading words from everyday life.",
      "रोज़मर्रा के शब्दों को पढ़ने का अभ्यास करें।",
      "రోజువారీ పదాలను చదవడం సాధన చేయండి.",
    ],
  ],
  practical: [
    ["Practical Saathi", "प्रैक्टिकल साथी", "ప్రాక్టికల్ సాథి"],
    [
      "Follow hands-free steps while you learn a skill.",
      "कौशल सीखते हुए हर चरण बोलकर सुनें।",
      "పని నేర్చుకుంటూ చేతులు వాడకుండానే దశలు వినండి.",
    ],
  ],
};

export const activities = {
  notice: ["Read a notice", "सूचना पढ़ें", "నోటీసు చదవండి"],
  homework: ["Help with homework", "होमवर्क में मदद करें", "హోంవర్క్‌లో సహాయం చేయండి"],
  question: ["Ask a class question", "कक्षा में सवाल पूछें", "తరగతిలో ప్రశ్న అడగండి"],
  book: ["Find a passage", "किताब में अंश ढूँढें", "పాఠ్యభాగాన్ని వెతకండి"],
  reading: ["Read everyday words", "रोज़मर्रा के शब्द पढ़ें", "రోజువారీ పదాలు చదవండి"],
  practical: ["Follow a task step by step", "काम के चरण सीखें", "పని దశలు నేర్చుకోండి"],
};
