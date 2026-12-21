import { expect, test, type Page } from "@playwright/test";

const ME = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Ana",
  email: "ana@example.com",
  groups: [
    {
      id: "g1",
      name: "Boracay trip",
      member_count: 3,
      my_net_centavos: 150000,
      created_by: "u9",
      currency: "PHP",
    },
    {
      id: "g2",
      name: "Flat",
      member_count: 2,
      my_net_centavos: -2550,
      created_by: "u9",
      currency: "PHP",
    },
  ],
};

async function signIn(page: Page) {
  const session = {
    access_token: "e2e",
    refresh_token: "e2e",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: {
      id: ME.id,
      email: ME.email,
      aud: "authenticated",
      app_metadata: {},
      user_metadata: {},
    },
  };
  await page.addInitScript(
    (value) =>
      localStorage.setItem("sb-localhost-auth-token", JSON.stringify(value)),
    session,
  );
  await page.route("http://localhost:8999/api/v1/me", (route) =>
    route.fulfill({ json: ME }),
  );
  await page.route("**/api/v1/me/notifications/unread-count", (route) =>
    route.fulfill({ json: { unread_count: 0 } }),
  );
}

test("Groups page shows totals, what to settle and the groups", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/groups");

  await expect(
    page.getByRole("region", { name: "Balance summary" }),
  ).toContainText("You owe");
  await expect(page.getByText("Needs attention")).toBeVisible();
  await expect(page.getByRole("link", { name: "Settle up" })).toHaveAttribute(
    "href",
    "/groups/g2?modal=settle",
  );
  await expect(page.getByText("Boracay trip")).toBeVisible();
  await page.screenshot({
    path: `e2e/shots/groups-${test.info().project.name}.png`,
    fullPage: true,
  });
});

test("New group opens its dialog on the Groups page", async ({ page }) => {
  await signIn(page);
  await page.goto("/groups");

  await page.getByRole("button", { name: "New group" }).click();

  await expect(page).toHaveURL(/modal=new-group/);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("the sidebar shows on desktop only and keeps New group on the same page", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/groups/g1");
  const sidebar = page.getByRole("navigation", { name: "Your groups" });

  if (test.info().project.name === "mobile") {
    await expect(sidebar).toBeHidden();
    return;
  }
  await expect(sidebar.getByText("Flat")).toBeVisible();
  await sidebar.getByRole("button", { name: "New group" }).click();

  await expect(page).toHaveURL(/\/groups\/g1\?modal=new-group/);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("follows the dark system theme and the menu can override it", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await signIn(page);
  await page.goto("/groups");
  const html = page.locator("html");

  await expect(html).toHaveClass(/dark/);
  await page.screenshot({
    path: `e2e/shots/groups-dark-${test.info().project.name}.png`,
    fullPage: true,
  });

  await page.getByRole("button", { name: "Account menu" }).click();
  await page.screenshot({
    path: `e2e/shots/menu-dark-${test.info().project.name}.png`,
  });
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await expect(html).not.toHaveClass(/dark/);
});

test("the login page is readable in the dark theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/login");

  await expect(page.getByText("Split bills, skip the math.")).toHaveCSS(
    "color",
    "rgb(232, 236, 233)",
  );
  await page.screenshot({
    path: `e2e/shots/login-dark-${test.info().project.name}.png`,
  });
});
