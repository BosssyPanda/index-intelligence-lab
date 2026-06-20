import { expect, test } from "@playwright/test";

async function loginAsAdmin(page: import("@playwright/test").Page) {
  await page.getByLabel("Admin password").fill("codex-e2e-admin-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect
    .poll(async () =>
      (await page.context().cookies()).some(
        (cookie) => cookie.name === "index_intelligence_admin_session",
      ),
    )
    .toBe(true);
}

async function expectNoDocumentOverflow(
  page: import("@playwright/test").Page,
  label = page.url(),
) {
  const report = await page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const documentWidth = document.documentElement.scrollWidth;
    const offenders = Array.from(document.querySelectorAll("body *"))
      .map((element) => {
        const rect = element.getBoundingClientRect();

        return {
          tag: element.tagName.toLowerCase(),
          className: element.getAttribute("class") ?? "",
          text: (element.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 100),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
        };
      })
      .filter((item) => item.right > viewportWidth || item.left < 0)
      .sort((a, b) => b.right - a.right)
      .slice(0, 8);

    return {
      viewportWidth,
      documentWidth,
      hasHorizontalOverflow: documentWidth > viewportWidth,
      offenders,
    };
  });

  expect(
    report.hasHorizontalOverflow,
    `${label} overflow report: ${JSON.stringify(report, null, 2)}`,
  ).toBe(false);
}

const routes = [
  { path: "/", title: "Index Intelligence Lab" },
  { path: "/rules", title: "High-level methodology comparison shell" },
  { path: "/concentration", title: "Concentration Risk Dashboard" },
  { path: "/flows", title: "Passive Flow Shock Model" },
  { path: "/simulator", title: "Conservative placeholder" },
  { path: "/research", title: "Research Archive" },
  {
    path: "/research/is-the-sp-500-still-diversified",
    title: "Is the S&P 500 Still Diversified?",
  },
  {
    path: "/research/index-inclusion-effects-are-not-magic",
    title: "Index Inclusion Effects Are Not Magic",
  },
  { path: "/methodology", title: "Methodology and source transparency" },
  { path: "/about", title: "Admissions-ready explanation" },
];

for (const route of routes) {
  test(`${route.path} loads`, async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });

    await page.goto(route.path);
    await expect(page.getByRole("heading", { name: route.title })).toBeVisible();
    await expect(
      page.getByText("Educational market-structure research only."),
    ).toBeVisible();
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
}

test("/research filters expose draft archive state", async ({ page }) => {
  await page.goto("/research");

  await expect(
    page.getByRole("region", { name: "Research filters" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /^All$/ })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.getByRole("link", { name: "Published" }).click();

  await expect(page).toHaveURL(/\/research\?status=published$/);
  await expect(
    page.getByText("No research notes match the selected filters."),
  ).toBeVisible();
});

test("research post renders source discipline, limitations, and related tools", async ({
  page,
}) => {
  await page.goto("/research/is-the-sp-500-still-diversified");

  await expect(page.getByRole("heading", { name: "Source list" })).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "Open source: S&P U.S. Indices Methodology",
    }),
  ).toBeVisible();
  await expect(page.getByText("S&P Dow Jones Indices")).toBeVisible();
  await expect(page.getByText("official methodology")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Limitations" })).toBeVisible();
  await expect(page.getByText(/proxy snapshots only/i)).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Concentration Risk Dashboard/i }),
  ).toHaveAttribute("href", "/concentration");
  await expect(
    page.locator('article footer[aria-label="Research note disclaimer"]'),
  ).toBeVisible();
  await expect(
    page.getByText("Not investment advice", { exact: true }),
  ).toBeVisible();
});

test("research archive avoids narrow viewport horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/research");

  await expect(page.getByRole("heading", { name: "Research Archive" })).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test("research post remains readable on narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/research/index-inclusion-effects-are-not-magic");

  await expect(
    page.getByRole("heading", { name: "Index Inclusion Effects Are Not Magic" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Source list" })).toBeVisible();
  await expect(
    page.locator('article footer[aria-label="Research note disclaimer"]'),
  ).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test("flagship dashboards avoid narrow viewport document overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of ["/concentration", "/flows"]) {
    await page.goto(route);
    await expect(page.locator("h1")).toBeVisible();
    await expectNoDocumentOverflow(page, route);
  }
});

test("admin login protects dashboard and snapshot tools", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin$/);
  await expect(page.getByRole("heading", { name: "Admin login" })).toBeVisible();

  await page.getByLabel("Admin password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/login\?error=invalid/);
  await expect(page.getByText(/Login failed/i)).toBeVisible();

  await loginAsAdmin(page);
  await expect(page.getByRole("heading", { name: "Admin Control Room" })).toBeVisible();

  await page.goto("/admin/login?next=/admin/snapshots");
  await loginAsAdmin(page);
  await expect(
    page.getByRole("heading", { name: "CSV holdings snapshot importer" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin$/);
});

test("direct admin snapshot entry preserves login target", async ({ page }) => {
  await page.goto("/admin/snapshots");
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fsnapshots$/);
  await expect(page.getByRole("heading", { name: "Admin login" })).toBeVisible();

  await loginAsAdmin(page);
  await expect(
    page.getByRole("heading", { name: "CSV holdings snapshot importer" }),
  ).toBeVisible();
});

test("admin pages remain usable on narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { name: "Admin login" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  await expectNoDocumentOverflow(page);

  await loginAsAdmin(page);
  await expect(page.getByRole("heading", { name: "Admin Control Room" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Logout" })).toBeVisible();
  await expectNoDocumentOverflow(page);

  await page.goto("/admin/login?next=/admin/snapshots");
  await loginAsAdmin(page);
  await expect(
    page.getByRole("heading", { name: "CSV holdings snapshot importer" }),
  ).toBeVisible();
  await expect(page.getByLabel(/CSV holdings text/i)).toBeVisible();
  await expectNoDocumentOverflow(page);
});

test("admin API requires authentication", async ({ request }) => {
  const unauthenticated = await request.get("/api/admin/snapshots");
  expect(unauthenticated.status()).toBe(401);
  await expect(unauthenticated.json()).resolves.toEqual(
    expect.objectContaining({
      ok: false,
      error: "Unauthorized",
      errors: ["Unauthorized"],
      warnings: [],
    }),
  );

  const login = await request.post("/api/admin/auth/login", {
    form: { password: "codex-e2e-admin-password", next: "/admin" },
    maxRedirects: 0,
  });
  expect([303, 307]).toContain(login.status());
  const sessionCookie = login.headers()["set-cookie"];
  expect(sessionCookie).toContain("index_intelligence_admin_session=");

  const authenticated = await request.get("/api/admin/snapshots", {
    headers: { cookie: sessionCookie },
  });
  expect(authenticated.status()).toBe(200);
  await expect(authenticated.json()).resolves.toEqual(
    expect.objectContaining({ ok: true }),
  );
});
