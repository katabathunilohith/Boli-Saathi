import {test, expect} from '@playwright/test';

const user = {id:'test-user',username:'Learner',language:'en'};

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
