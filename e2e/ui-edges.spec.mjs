import {test, expect} from '@playwright/test';

const user = {id:'test-user',username:'Learner',language:'en'};

test('reading text and active controls keep their contrast on the actual home surfaces', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.card-copy').first()).toBeVisible();
  const ratios = await page.evaluate(() => {
    function luminance(rgb) {
      const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map(Number)
        .map(channel => channel / 255)
        .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    return ['.hero h1', '.hero p', '#voice-home', '#hear-tools', '.tool-card h3', '.tool-name',
      '.tool-card p', '.listen-link', '.pill[aria-pressed="false"]'].map(selector => {
      const el = document.querySelector(selector);
      let surface = el;
      while (getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') surface = surface.parentElement;
      const ink = luminance(getComputedStyle(el).color);
      const paper = luminance(getComputedStyle(surface).backgroundColor);
      return [selector, (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05)];
    });
  });
  for (const [selector, ratio] of ratios) expect(ratio, selector).toBeGreaterThanOrEqual(4.5);
});

async function finishPractice(page){
  await page.locator('#practice-start').click();
  for(let i=0;i<3;i++){
    await expect(page.locator('#practice-submit')).toBeDisabled();
    await page.locator('[data-choice="0"]').click();
    await page.locator('#practice-submit').click();
    await expect(page.locator('[data-choice="0"]')).toBeDisabled();
    await page.locator('#practice-next').click();
  }
}

test('native language previews, filtering and localized tool tags work on a small screen',async({page})=>{
  await page.setViewportSize({width:320,height:650});
  await page.addInitScript(()=>{
    window.spoken=[];
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
    Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices(){return []},speak(s){window.spoken.push(s.lang)}}});
  });
  await page.goto('/');
  await page.locator('#language-audio').click();
  await page.locator('[data-preview=te]').click();
  await expect.poll(()=>page.evaluate(()=>window.spoken.at(-1))).toBe('te-IN');
  await page.locator('[data-pick=te]').click();
  await expect(page.locator('html')).toHaveAttribute('lang','te');
  await page.locator('[data-filter=education]').click();
  await expect(page.locator('[data-tool]')).toHaveCount(5);
  await page.locator('[data-filter=everyday]').click();
  await expect(page.locator('[data-tool]')).toHaveCount(1);
  await expect(page.locator('[data-tool=notice] p')).toContainText('నోటీసు');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.reload();
  await expect(page.locator('#language')).toHaveValue('te');
});

test('a beginner can hear one activity at a time, replay it, and open it by keyboard', async ({page}) => {
  await page.addInitScript(() => {
    window.readings = [];
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: class {
      constructor(text) { this.text = text; }
    }});
    Object.defineProperty(window, 'speechSynthesis', {value: {
      cancel() {}, getVoices() { return []; },
      speak(reading) { window.readings.push([reading.lang, reading.text]); }
    }});
  });
  await page.goto('/');
  await page.getByRole('button', {name: 'Hear my options'}).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Read a notice');
  await expect(dialog.getByRole('button', {name: 'Previous'})).toBeDisabled();
  await dialog.getByRole('button', {name: 'Next'}).press('Enter');
  await expect(dialog).toHaveAccessibleName('Help with homework');
  await dialog.getByRole('button', {name: 'Listen'}).press('Enter');
  const readings = await page.evaluate(() => window.readings);
  expect(readings).toHaveLength(3);
  expect(readings[1]).toEqual(['en-IN', expect.stringContaining('Help with homework')]);
  expect(readings[2]).toEqual(readings[1]);
  await dialog.getByRole('link', {name: 'Open activity'}).press('Enter');
  await expect(page).toHaveURL(/#\/tool\/homework$/);
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Ghar Ki Class');
});

test('filtered guide works without speech output and returns focus on dismissal', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', {value: undefined}));
  await page.goto('/');
  await page.locator('#language').selectOption('te');
  await page.locator('[data-filter=everyday]').click();
  const opener = page.locator('#hear-tools');
  await opener.click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('నోటీసు చదవండి');
  await expect(page.locator('#guide-status')).toHaveText('ఈ పరికరంలో చదివి వినిపించడం అందుబాటులో లేదు.');
  await expect(page.locator('#guide-prev')).toBeDisabled();
  await expect(page.locator('#guide-next')).toBeDisabled();
  await expect(page.locator('#guide-open')).toHaveAttribute('href', '#/tool/notice');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('a failed save retries the same practice exactly once and discards personal content at logout',async({page})=>{
  let active=true;
  await page.route('**/api/session',r=>r.fulfill({json:{user:active?user:null}}));
  await page.route('**/api/logout',r=>{active=false;return r.fulfill({json:{ok:true}})});
  const posts=[];
  await page.route('**/api/progress',r=>{
    posts.push(r.request().postDataJSON());
    return r.fulfill(posts.length===1?{status:503,json:{error:'unavailable'}}:{json:{saved:false}});
  });
  await page.goto('/#/tool/book');
  await expect(page.locator('#ai-form')).toBeVisible();
  await page.locator('#material').fill('Personal homework note');
  await finishPractice(page);
  await expect(page.locator('#retry-save')).toBeVisible();
  await page.locator('#retry-save').click();
  await expect(page.locator('#practice-status')).toHaveText('Saved to your progress.');
  expect(posts).toHaveLength(2);
  expect(posts[0]).toEqual(posts[1]);
  await page.locator('.signin').click();await page.locator('#logout').click();
  await page.locator('[data-tool=book]').click();
  await expect(page.locator('#ai-form')).toHaveCount(0);
  await finishPractice(page);
  await expect(page.locator('#practice-status')).toContainText('Guest practice');
  expect(posts).toHaveLength(2);
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('Personal homework note');
});

test('fresh materials exclude private text and keep valid citations next to the answer',async({page})=>{
  await page.route('**/api/session',r=>r.fulfill({json:{user}}));
  let payload;
  const url='https://ncert.nic.in/';
  await page.route('**/api/ai',r=>{
    payload=r.request().postDataJSON();
    return r.fulfill({json:{answer:'Read a textbook.',segments:[{text:'Read '},{text:'a textbook.',url,title:'NCERT'}],sources:[{title:'NCERT',url}]}});
  });
  await page.goto('/#/tool/book');await expect(page.locator('#ai-form')).toBeVisible();
  await page.locator('#material').fill('Sensitive private assignment');
  await page.locator('#fresh').check();await expect(page.locator('#attachment')).toBeHidden();
  await page.locator('#prompt').fill('Seed germination resources');
  await page.locator('#ai-form button[type=submit]').click();
  await expect(page.locator('.answer a')).toHaveAttribute('href',url);
  expect(payload).toEqual({mode:'book',language:'en',fresh:true,prompt:'Seed germination resources'});
});

test('Tamil and Kannada learners can replay a localised guide, open practice and keep their language', async ({page}) => {
  for (const [lang, script] of [['ta', /\p{Script=Tamil}/u], ['kn', /\p{Script=Kannada}/u]]) {
    await page.goto('/#/home');
    await page.locator('#language').selectOption(lang);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await page.locator('#hear-tools').click();
    await expect(page.locator('#guide-title')).toHaveText(script);
    await page.locator('#guide-open').click();
    await page.locator('#practice-start').click();
    await expect(page.locator('#practice h3')).toHaveText(script);
    await expect(page.locator('[data-choice="0"]')).toHaveText(script);
  }
});
