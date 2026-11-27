import { expect, test } from "@playwright/test";
test("recorded words choose a notice reminder time in Telugu and receive spoken confirmation", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", {
      value: class {
        start() {
          queueMicrotask(() => {
            this.onresult?.({ results: [[{ transcript: "రేపు ఉదయం" }]] });
            this.onend?.();
          });
        }
        abort() {}
      },
    });
    window.testSpoken = [];
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        cancel() {},
        getVoices() {
          return [];
        },
        speak(u) {
          window.testSpoken.push({ lang: u.lang, text: u.text });
        },
      },
    });
  });
  await page.goto("/#/tool/notice");
  await page.locator("#language").selectOption("te");
  const group = page.locator(".notice-reminders");
  await group.locator("summary").click();
  await group.locator("input[type=datetime-local]").fill("");
  await group.getByRole("button", { name: "సమయం చెప్పండి" }).click();
  await expect(group.locator("input[type=datetime-local]")).toHaveValue(
    /T09:00$/,
  );
  expect(await page.evaluate(() => window.testSpoken.at(-1).lang)).toBe(
    "te-IN",
  );
});

test('a family can enter an activity, answer a practice question and advance by voice',async({page})=>{
  await page.addInitScript(()=>{
    window.phrases=['notice','two','next'];
    Object.defineProperty(window,'SpeechRecognition',{value:class {
      start(){
        queueMicrotask(()=>{this.onresult?.({results:[[{transcript:window.phrases.shift()}]]});this.onend?.();});
      }
      abort(){}
    }});
  });
  await page.goto('/');
  await page.locator('#voice-home').click();
  await expect(page.locator('h1')).toHaveText('Chitthi Saathi');
  await page.locator('#practice-start').click();
  await page.locator('#practice-mic').click();
  await expect(page.locator('#practice-status')).toContainText('Correct');
  await page.locator('#practice-mic').click();
  await expect(page.locator('#practice h3')).toContainText('Water');
});

for(const availability of ['unavailable','denied']){
  test('spoken input '+availability+' leaves a working manual path',async({page})=>{
    await page.addInitScript(mode=>{
      Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined});
      Object.defineProperty(window,'SpeechRecognition',{value:mode==='unavailable'?undefined:class{
        start(){queueMicrotask(()=>{this.onerror({error:'not-allowed'});this.onend();});}
        abort(){}
      }});
    },availability);
    await page.goto('/');
    await page.locator('#voice-home').click();
    await expect(page.locator('#toast')).toContainText(availability==='denied'?'denied':'unavailable');
    await page.locator('[data-tool=practical]').click();
    await expect(page.locator('h1')).toHaveText('Practical Saathi');
    await page.locator('#practice-start').click();
    await expect(page.locator('[data-choice="0"]')).toBeEnabled();
  });
}
