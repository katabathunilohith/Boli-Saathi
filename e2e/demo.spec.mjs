import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.route("**/api/session", (route) =>
    route.fulfill({ json: { user: null, demo: true } }),
  );
});

async function noticePractice(page) {
  await page.locator("#practice-start").click();
  for (const choice of [1, 0, 0]) {
    await page.locator('[data-choice="' + choice + '"]').click();
    await page.locator("#practice-submit").click();
    await page.locator("#practice-next").click();
  }
  await expect(page.locator("#practice-status")).toContainText("this tab");
}

test("demo visitors can ask about their own material and use tab-scoped progress", async ({
  page, context,
}) => {
  const submitted = [];
  const accountRequests = [];
  await page.route("**/api/progress", (route) => {
    accountRequests.push(route.request().method());
    return route.fulfill({ status: 401, json: { error: "unauthorized" } });
  });
  await page.route("**/api/ai", (route) => {
    const body = route.request().postDataJSON();
    submitted.push(body);
    return route.fulfill({
      json: { answer: body.mode === "progress" ? "Review deadlines." : "Bring the library book." },
    });
  });
  await page.goto("/login");
  await expect(page.locator("main")).toContainText("hosted version");
  await expect(page.locator("#auth-form")).toHaveCount(0);
  await page.goto("/#/tool/notice");
  await page.locator("#material").fill("Bring your library book.");
  await page.locator("#prompt").fill("What should I bring?");
  await page.locator("#ai-form [type=submit]").click();
  await expect(page.locator("#answer")).toContainText("Bring the library book.");
  expect(submitted[0].material).toBe("Bring your library book.");
  await noticePractice(page);
  await page.locator('#practice a[href="#/progress"]').click();
  await expect(page.locator(".chart-col")).toContainText("67%");
  await page.reload();
  await expect(page.locator(".progress-actions a")).toHaveAttribute("href", "#/tool/notice");
  await page.locator("#suggest").click();
  await expect(page.locator("#personal-result")).toHaveText(/Review deadlines/);
  const counts = { sessions: 1, correct: 2, total: 3 };
  expect(submitted[1].demoProgress).toEqual({
    summary: counts,
    modes: [{ mode: "notice", ...counts }],
    days: [{ date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), ...counts }],
  });
  expect(accountRequests).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain("library book");
  const newTab = await context.newPage();
  await newTab.goto("/progress");
  await expect(newTab.locator("main")).toContainText("Your first completed practice");
});

test("demo reminders persist on reload in the same tab and can be completed", async ({ page, context }) => {
  await page.goto("/#/tool/notice");
  const reminders = page.locator(".notice-reminders");
  await reminders.locator("summary").click();
  await expect(reminders).toContainText("this tab");
  await reminders.getByLabel("What do you need to do?").fill("Sign the form");
  await reminders.getByRole("button", { name: "Save reminder" }).click();
  await expect(reminders.getByRole("listitem")).toContainText("Sign the form");
  await page.reload();
  await reminders.locator("summary").click();
  await expect(reminders.getByRole("listitem")).toContainText("Sign the form");
  const newTab = await context.newPage();
  await newTab.goto("/#/tool/notice");
  await newTab.locator(".notice-reminders summary").click();
  await expect(newTab.locator(".notice-reminders li")).toHaveCount(0);
  await reminders.getByRole("button", { name: "Done", exact: true }).click();
  await page.reload();
  await reminders.locator("summary").click();
  await expect(reminders.getByRole("listitem")).toHaveCount(0);
});

test("demo practice works when storage is blocked and AI setup errors leave samples available", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", { get() { throw new Error("Disabled"); } });
  });
  await page.route("**/api/ai", (route) =>
    route.fulfill({ status: 503, json: { code: "ai_unconfigured" } }),
  );
  await page.goto("/#/tool/notice");
  await page.locator("#material").fill("Bring a notebook.");
  await page.locator("#prompt").fill("What do I need?");
  await page.locator("#ai-form [type=submit]").click();
  await expect(page.locator("#ai-status")).toContainText("Groq API key");
  await expect(page.locator("#ai-form [type=submit]")).toBeEnabled();
  await noticePractice(page);
  await page.locator('#practice a[href="#/progress"]').click();
  await expect(page.locator(".chart-col")).toContainText("67%");
  await page.locator("#suggest").click();
  await expect(page.locator("#personal-result")).toContainText("Groq API key");
  await expect(page.locator(".progress-actions a")).toHaveAttribute("href", "#/tool/notice");
});
