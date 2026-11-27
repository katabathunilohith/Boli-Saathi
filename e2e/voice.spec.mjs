import {test, expect} from '@playwright/test';

// Capture the real app's language choice, prompts and feedback, while supplying
// deterministic final transcripts at the browser's speech recognition boundary.
async function installSpeech(page) {
  await page.addInitScript(() => {
    window.speechEvents = {spoken:[],heard:[],next:null};
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {
      constructor(text){ this.text=text; }
    }});
    Object.defineProperty(window,'speechSynthesis',{value:{
      cancel(){}, getVoices(){return [];},
      speak(utterance) {window.speechEvents.spoken.push({text:utterance.text,lang:utterance.lang});}
    }});
    Object.defineProperty(window,'SpeechRecognition',{value:class {
      start(){
        const fixture=window.speechEvents;
        fixture.heard.push(this.lang);
        const event=fixture.next;
        fixture.next=null;
        queueMicrotask(()=>{
          if (event?.text) this.onresult?.({results:[[{transcript:event.text}]]});
          if (event?.error) this.onerror?.({error:event.error});
          this.onend?.();
        });
      }
      abort(){}
    }});
  });
}
async function say(page,selector,text) {
  await page.evaluate(value=>{window.speechEvents.next={text:value};},text);
  await page.locator(selector).click();
}

test('a Hindi-speaking learner can choose their language, hear the options, and finish a practical exercise by voice', async({page})=>{
  await installSpeech(page);
  await page.goto('/');
  await say(page,'#voice-home','Hindi');
  await expect(page.locator('html')).toHaveAttribute('lang','hi');
  await say(page,'#voice-home','चरण');
  await expect(page).toHaveURL(/tool\/practical$/);
  await page.locator('#practice-start').click();
  const spoken = await page.evaluate(()=>window.speechEvents.spoken.at(-1));
  expect(spoken.lang).toBe('hi-IN');
  // A user who cannot read the screen needs all three options spoken, not just the question.
  for (const option of await page.locator('[data-choice]').allTextContents()) expect(spoken.text).toContain(option);
  await say(page,'#practice-mic','पता नहीं');
  await expect(page.locator('#practice-submit')).toBeDisabled();
  await expect(page.locator('#practice-next')).toHaveCount(0);
  for (const answer of ['दो','तीन','एक']) {
    await say(page,'#practice-mic',answer);
    await expect(page.locator('#practice-next')).toBeVisible();
    await say(page,'#practice-mic','आगे');
  }
  await expect(page.locator('#practice h3')).toHaveText('3 / 3');
  const events = await page.evaluate(()=>window.speechEvents);
  expect(events.heard[0]).toBe('en-IN');
  expect(events.heard.slice(1).every(lang=>lang==='hi-IN')).toBe(true);
  expect(events.spoken.at(-1).text).toContain('3 / 3');
});

test('an empty capture or microphone denial keeps the Telugu question available to replay and answer',async({page})=>{
  await installSpeech(page);
  await page.goto('/#/tool/reading');
  await page.locator('#language').selectOption('te');
  await page.locator('#practice-start').click();
  const firstQuestion = await page.locator('#practice h3').innerText();
  const mic = page.locator('#practice-mic');
  await mic.click(); // Browser ends without producing a transcript.
  await expect(page.locator('#toast')).toContainText('మళ్లీ');
  await expect(mic).not.toHaveAttribute('data-recording','true');
  await page.evaluate(()=>{window.speechEvents.next={error:'not-allowed'};});
  await mic.click();
  await expect(page.locator('#toast')).toContainText('అనుమతి');
  await page.locator('#practice-read').click();
  const replay = await page.evaluate(()=>window.speechEvents.spoken.at(-1));
  expect(replay.lang).toBe('te-IN');
  expect(replay.text).toContain(firstQuestion);
  await page.locator('[data-choice="1"]').click();
  await page.locator('#practice-submit').click();
  await expect(page.locator('#practice-next')).toBeVisible();
});
