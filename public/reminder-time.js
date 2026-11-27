// Resolve the supported spoken day/period combinations in the device's local time.
const weekdays = [
  ["sunday", "ஞாயிறு", "ಭಾನುವಾರ", "रविवार", "ఆదివారం"],
  ["monday", "திங்கள்", "ಸೋಮವಾರ", "सोमवार", "సోమవారం"],
  ["tuesday", "செவ்வாய்", "ಮಂಗಳವಾರ", "मंगलवार", "మంగళవారం"],
  ["wednesday", "புதன்", "ಬುಧವಾರ", "बुधवार", "బుధవారం"],
  ["thursday", "வியாழ", "ಗುರುವಾರ", "गुरुवार", "गुरूवार", "बृहस्पतिवार", "గురువారం"],
  ["friday", "வெள்ளி", "ಶುಕ್ರವಾರ", "शुक्रवार", "శుక్రవారం"],
  ["saturday", "சனி", "ಶನಿವಾರ", "शनिवार", "శనివారం"],
];
const periods = [
  [9, ["morning", "காலை", "ಬೆಳಿಗ್ಗೆ", "सुबह", "ఉదయం"]],
  [13, ["afternoon", "மதியம்", "ಮಧ್ಯಾಹ್ನ", "दोपहर", "మధ్యాహ్నం"]],
  [18, ["evening", "மாலை", "ಸಂಜೆ", "शाम", "సాయంత్రం"]],
];
export function spokenTime(transcript, now = new Date()) {
  const value = transcript.normalize("NFC").toLowerCase();
  const period = periods.find(([, words]) =>
    words.some((w) => value.includes(w)),
  );
  if (!period) return null;
  let offset;
  if (["tomorrow", "நாளை", "ನಾಳೆ", "कल", "రేపు"].some((w) => value.includes(w))) offset = 1;
  else if (["today", "இன்று", "ಇಂದು", "आज", "ఈ రోజు", "ఈరోజు"].some((w) => value.includes(w)))
    offset = 0;
  else {
    const day = weekdays.findIndex((words) =>
      words.some((w) => value.includes(w)),
    );
    if (day < 0) return null;
    offset = (day - now.getDay() + 7) % 7;
  }
  const time = new Date(now);
  time.setDate(time.getDate() + offset);
  time.setHours(period[0], 0, 0, 0);
  return time > now ? time : null;
}
