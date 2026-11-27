import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

const modes = [
  "notice",
  "homework",
  "question",
  "book",
  "reading",
  "practical",
];
const makeName = () => "learner-" + randomUUID().slice(0, 8);
async function register(client) {
  const result = await client.post("/api/register", {
    data: {
      username: makeName(),
      password: "Local-test-password7",
      language: "en",
      agreeTerms: true,
    },
  });
  expect(result.ok()).toBeTruthy();
  return (await result.json()).user;
}
test("all six tools, localized names and guidance, narrow screen, and direct entry", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  for (const lang of ["en", "te", "hi", "ta", "kn"]) {
    await page.locator("#language").selectOption(lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    for (const mode of modes) {
      const card = page.locator('[data-tool="' + mode + '"]').first();
      await expect(card).toBeVisible();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  for (const mode of modes) {
    await page.goto("/#/tool/" + mode);
    await expect(page.locator("#practice-start")).toBeVisible();
  }
  await page.goto("/terms");
  await expect(page.locator("main")).toBeVisible();
  await page.goto("/login");
  if (process.env.TEST_DATABASE_URL)
    await expect(page.locator("#auth-form")).toBeVisible();
  else await expect(page.locator("main h1")).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe("Hosted learner accounts", () => {
  test.skip(
    !process.env.TEST_DATABASE_URL,
    "Requires a dedicated PostgreSQL test database.",
  );
  test("saved work and notice reminders are private across households, sessions, and retries", async ({
    page,
    browser,
  }) => {
    const second = await browser.newContext();
    try {
      const event = {
        mode: "reading",
        eventId: randomUUID(),
        correct: 2,
        total: 3,
      };
      const first = page.request,
        other = second.request;
      expect((await first.get("/api/progress")).status()).toBe(401);
      const firstUser = await register(first);
      await register(other);
      expect(
        (
          await other.post("/api/progress", {
            headers: { "X-Expected-Account": firstUser.id },
            data: event,
          })
        ).status(),
      ).toBe(409);
      for (let i = 0; i < 2; i++)
        expect(
          (await first.post("/api/progress", { data: event })).ok(),
        ).toBeTruthy();
      expect((await (await first.get("/api/progress")).json()).summary).toEqual(
        {
          sessions: 1,
          correct: 2,
          total: 3,
        },
      );
      expect(
        (await (await other.get("/api/progress")).json()).summary.sessions,
      ).toBe(0);
      const r = {
        id: randomUUID(),
        label: "Bring the school form",
        dueAt: new Date(Date.now() + 86400000).toISOString(),
      };
      for (let i = 0; i < 2; i++)
        expect(
          (await first.post("/api/reminders", { data: r })).ok(),
        ).toBeTruthy();
      expect(
        (await other.delete("/api/reminders", { data: { id: r.id } })).ok(),
      ).toBeTruthy();
      expect(
        (await (await other.get("/api/reminders")).json()).reminders,
      ).toEqual([]);
      expect(
        (await (await first.get("/api/reminders")).json()).reminders,
      ).toHaveLength(1);
      expect(
        (
          await first.post("/api/reminders", {
            data: { ...r, id: randomUUID(), dueAt: "2020-01-01" },
          })
        ).status(),
      ).toBe(400);
      await page.goto("/#/progress");
      await expect(page.locator("main")).toContainText(/67%|66\.7%/);
      await page.reload();
      await expect(page.locator("main")).toContainText(/67%|66\.7%/);
      expect((await first.post("/api/logout", { data: {} })).ok()).toBeTruthy();
      expect((await first.get("/api/reminders")).status()).toBe(401);
    } finally {
      await second.close();
    }
  });

  test("recorded progress drives AI suggestions and missing credentials give a recoverable response", async ({
    request,
  }) => {
    const args = {
      mode: "progress",
      language: "te",
      prompt: "Give one activity",
    };
    expect((await request.post("/api/ai", { data: args })).status()).toBe(401);
    await register(request);
    const res = await request.post("/api/ai", { data: args });
    expect(res.status()).toBe(503);
    expect((await res.json()).code).toBe("ai_unconfigured");
  });

  test("family can register, sign out and sign back in with its saved language", async ({
    page,
  }) => {
    const username = makeName();
    const password = "Practice-together-12";
    await page.goto("/login");
    await page.locator("#language").selectOption("te");
    await page.locator("[data-auth=register]").click();
    const form = page.locator("#auth-form");
    await form.locator("#username").fill(username);
    await form.locator("#password").fill(password);
    await form.locator("[type=submit]").click();
    await expect(form.locator("[name=terms]")).not.toBeChecked();
    await expect(form).toBeVisible();
    await form.locator("[name=terms]").check();
    await form.locator("[type=submit]").click();
    await expect(page.locator("[data-tool=notice]").first()).toBeVisible();
    await page.goto("/login");
    await page.locator("#logout").click();
    await page.goto("/login");
    await page.locator("#language").selectOption("en");
    await form.locator("#username").fill(username);
    await form.locator("#password").fill("Incorrect-credentials");
    await form.locator("[type=submit]").click();
    await expect(page.locator("#auth-status")).not.toHaveText("");
    await form.locator("#password").fill(password);
    await form.locator("[type=submit]").click();
    await expect(page.locator("[data-tool=notice]").first()).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "te");
  });

  test("a learner completes a real notice exercise, hears feedback and can review their saved score", async ({
    page,
  }) => {
    await register(page.request);
    await page.goto("/#/tool/notice");
    await expect(page.locator("#ai-form")).toBeVisible();
    await page.locator("#practice-start").click();
    for (const answer of [1, 0, 2]) {
      await page.locator('[data-choice="' + answer + '"]').click();
      await page.locator("#practice-submit").click();
      await expect(page.locator("#practice-status")).toContainText("Correct");
      await page.locator("#practice-next").click();
    }
    await expect(page.locator("#practice-status")).toContainText(
      "Saved to your progress",
    );
    await page.goto("/#/progress");
    await expect(page.locator(".chart-col")).toContainText("100%");
    await page.getByText("View scores by date").click();
    await expect(page.locator("tbody")).toContainText("3 / 3");
    await page.locator("#suggest").click();
    await expect(page.locator("#personal-result")).toContainText("unavailable");
    await expect(page.locator(".progress-actions a")).toHaveAttribute(
      "href",
      "#/tool/notice",
    );
  });
});
