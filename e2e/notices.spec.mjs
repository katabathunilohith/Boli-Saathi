import { test, expect } from "@playwright/test";

test("a guest on an account-enabled server can use a reminder until reload", async ({
  page,
}) => {
  await page.route("**/api/session", (route) => route.fulfill({ json: { user: null } }));
  await page.goto("/#/tool/notice");
  const reminders = page.locator(".notice-reminders");
  await reminders.locator("summary").click();
  await reminders
    .getByLabel("What do you need to do?")
    .fill("Return the signed slip");
  await reminders.getByRole("button", { name: "Tomorrow at 9 AM" }).click();
  await reminders.getByRole("button", { name: "Save reminder" }).click();
  await expect(reminders.getByRole("listitem")).toContainText(
    "Return the signed slip",
  );
  await page.reload();
  await reminders.locator("summary").click();
  await expect(reminders.getByRole("listitem")).toHaveCount(0);
});
