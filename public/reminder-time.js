// Resolve the supported spoken day/period combinations in the device's local time.
const weekdays = [
  ["sunday", "रविवार", "ఆదివారం"],
  ["monday", "सोमवार", "సోమవారం"],
  ["tuesday", "मंगलवार", "మంగళవారం"],
  ["wednesday", "बुधवार", "బుధవారం"],
  ["thursday", "गुरुवार", "गुरूवार", "बृहस्पतिवार", "గురువారం"],
  ["friday", "शुक्रवार", "శుక్రవారం"],
  ["saturday", "शनिवार", "శనివారం"],
];
const periods = [
  [9, ["morning", "सुबह", "ఉదయం"]],
  [13, ["afternoon", "दोपहर", "మధ్యాహ్నం"]],
  [18, ["evening", "शाम", "సాయంత్రం"]],
];
export function spokenTime(transcript, now = new Date()) {
  const value = transcript.normalize("NFC").toLowerCase();
  const period = periods.find(([, words]) =>
    words.some((w) => value.includes(w)),
  );
  if (!period) return null;
  let offset;
  if (["tomorrow", "कल", "రేపు"].some((w) => value.includes(w))) offset = 1;
  else if (["today", "आज", "ఈ రోజు", "ఈరోజు"].some((w) => value.includes(w)))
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
