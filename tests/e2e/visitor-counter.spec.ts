import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const LOCAL_STORE_PATH = path.resolve(process.cwd(), ".local-db", "visitors.json");

function readLocalVisitorRecord(visitorId: string) {
  if (!fs.existsSync(LOCAL_STORE_PATH)) return null;
  const raw = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
  return raw?.[visitorId.toLowerCase()] || null;
}

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:5173";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

if (!process.env.CI) {
  test.use({ channel: process.env.PW_CHANNEL || "chrome" });
}

async function getDisplayedCount(page: import("@playwright/test").Page) {
  const widget = page.getByTestId("visitor-counter-widget");
  await expect(widget).toBeVisible({ timeout: 30000 });
  await expect(widget).toHaveAttribute("data-count", /^\d+$/, { timeout: 20000 });
  const raw = await widget.getAttribute("data-count");
  return Number(raw);
}

function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

test.describe("Persistent Dual-OS Unique Visitor Counter", () => {
  test("validates API atomic deduplication, error codes, and persistence", async ({
    request,
  }) => {
    const beforeRes = await request.get(`${BASE_URL}/api/visitors/count`);
    expect(beforeRes.status()).toBe(200);
    const beforeData = await beforeRes.json();
    expect(typeof beforeData.count).toBe("number");

    const invalidRes = await request.post(`${BASE_URL}/api/visitors/register`, {
      data: { visitorId: "not-a-uuid" },
    });
    expect(invalidRes.status()).toBe(400);

    const wrongMethodRes = await request.get(`${BASE_URL}/api/visitors/register`);
    expect(wrongMethodRes.status()).toBe(405);

    const concurrentUuid = crypto.randomUUID();
    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        request.post(`${BASE_URL}/api/visitors/register`, {
          data: { visitorId: concurrentUuid },
        }),
      ),
    );
    for (const res of responses) {
      expect(res.status()).toBe(200);
    }

    const afterRes = await request.get(`${BASE_URL}/api/visitors/count`);
    expect(afterRes.status()).toBe(200);
    const afterData = await afterRes.json();
    expect(afterData.count).toBe(beforeData.count + 1);
  });

  test("enforces unique visitor tracking across refresh, reopen, multi-tab, OS switch, and new visitor", async ({
    browser,
    request,
  }) => {
    test.setTimeout(90000);
    const initialApi = await request.get(`${BASE_URL}/api/visitors/count`);
    const { count: startingCount } = await initialApi.json();

    const context1 = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page1 = await context1.newPage();
    await page1.goto(`${BASE_URL}/windows95`);

    const countAfterFirstVisit = await getDisplayedCount(page1);
    expect(countAfterFirstVisit).toBe(startingCount + 1);

    const widget1 = page1.getByTestId("visitor-counter-widget");
    await expect(widget1).toContainText("TOTAL VISITORS");
    const digitPanels = await page1.getByTestId("visitor-digit-panel").count();
    expect(digitPanels).toBeGreaterThanOrEqual(4);

    await expect
      .poll(
        () => page1.evaluate(() => window.localStorage.getItem("pruthvios_visitor_id")),
        { timeout: 5000 },
      )
      .toMatch(UUID_REGEX);
    const visitorIdFromLs = await page1.evaluate(() =>
      window.localStorage.getItem("pruthvios_visitor_id"),
    );
    expect(visitorIdFromLs).toMatch(UUID_REGEX);

    const cookies = await context1.cookies(BASE_URL);
    const visitorCookie = cookies.find((c) => c.name === "pruthvios_visitor_id");
    expect(visitorCookie?.value).toBe(visitorIdFromLs);

    await page1.reload();
    expect(await getDisplayedCount(page1)).toBe(countAfterFirstVisit);

    const page2 = await context1.newPage();
    await page2.goto(`${BASE_URL}/windows95`);
    expect(await getDisplayedCount(page2)).toBe(countAfterFirstVisit);
    const tab2VisitorId = await page2.evaluate(() =>
      window.localStorage.getItem("pruthvios_visitor_id"),
    );
    expect(tab2VisitorId).toBe(visitorIdFromLs);
    await page2.close();

    await page1.goto(`${BASE_URL}/macos`);
    expect(await getDisplayedCount(page1)).toBe(countAfterFirstVisit);
    expect(
      await page1.evaluate(() => window.localStorage.getItem("pruthvios_visitor_id")),
    ).toBe(visitorIdFromLs);

    await page1.locator('button[aria-label="Windows 95"], button[title="Windows 95"]').first().click();
    await page1.getByRole("button", { name: "Restart" }).click();
    expect(await getDisplayedCount(page1)).toBe(countAfterFirstVisit);

    const savedState = await context1.storageState();
    await context1.close();

    const reopenedContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      storageState: savedState,
    });
    const reopenedPage = await reopenedContext.newPage();
    await reopenedPage.goto(`${BASE_URL}/windows95`);
    expect(await getDisplayedCount(reopenedPage)).toBe(countAfterFirstVisit);

    await reopenedPage.evaluate(() => window.localStorage.removeItem("pruthvios_visitor_id"));
    await reopenedPage.reload();
    expect(await getDisplayedCount(reopenedPage)).toBe(countAfterFirstVisit);
    await expect
      .poll(
        () => reopenedPage.evaluate(() => window.localStorage.getItem("pruthvios_visitor_id")),
        { timeout: 5000 },
      )
      .toBe(visitorIdFromLs);

    await reopenedContext.clearCookies();
    await reopenedPage.reload();
    expect(await getDisplayedCount(reopenedPage)).toBe(countAfterFirstVisit);
    const healedCookies = await reopenedContext.cookies(BASE_URL);
    expect(healedCookies.find((c) => c.name === "pruthvios_visitor_id")?.value).toBe(
      visitorIdFromLs,
    );

    const newVisitorContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const newVisitorPage = await newVisitorContext.newPage();
    await newVisitorPage.goto(`${BASE_URL}/macos`);
    const countAfterSecondVisitor = await getDisplayedCount(newVisitorPage);
    expect(countAfterSecondVisitor).toBe(countAfterFirstVisit + 1);

    const newVisitorId = await newVisitorPage.evaluate(() =>
      window.localStorage.getItem("pruthvios_visitor_id"),
    );
    expect(newVisitorId).toMatch(UUID_REGEX);
    expect(newVisitorId).not.toBe(visitorIdFromLs);

    await newVisitorPage.route("**/api/visitors/count", (route) => route.abort());
    await newVisitorPage.evaluate(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await newVisitorPage.waitForTimeout(500);
    expect(await getDisplayedCount(newVisitorPage)).toBe(countAfterSecondVisitor);

    await reopenedContext.close();
    await newVisitorContext.close();
  });

  test("positions widget cleanly on right side without overlapping UI on desktop and mobile", async ({
    browser,
  }) => {
    test.setTimeout(90000);
    for (const vp of [
      { width: 1280, height: 720 },
      { width: 390, height: 844 },
    ]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();

      await page.goto(`${BASE_URL}/windows95`);
      const winWidget = page.getByTestId("visitor-counter-widget");
      await expect(winWidget).toBeVisible({ timeout: 30000 });
      const winBox = (await winWidget.boundingBox())!;
      const footerBox = (await page.locator(".footer").boundingBox())!;
      expect(winBox).not.toBeNull();
      expect(footerBox).not.toBeNull();
      expect(winBox.x + winBox.width).toBeGreaterThan(vp.width * 0.5);
      expect(winBox.y + winBox.height).toBeLessThanOrEqual(footerBox.y + 1);

      if (vp.width >= 768) {
        const iconBoxes = await page.locator(".drag_drop .icon").evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, width: r.width, height: r.height };
          }),
        );
        for (const iconBox of iconBoxes) {
          expect(boxesOverlap(winBox, iconBox)).toBe(false);
        }
      }

      await page.goto(`${BASE_URL}/macos`);
      const macWidget = page.getByTestId("visitor-counter-widget");
      await expect(macWidget).toBeVisible({ timeout: 30000 });
      const macBox = (await macWidget.boundingBox())!;
      expect(macBox).not.toBeNull();
      expect(macBox.x + macBox.width).toBeGreaterThan(vp.width * 0.5);
      expect(macBox.y).toBeGreaterThanOrEqual(36);

      await ctx.close();
    }
  });

  test("supports macOS hover elevation and drag-and-drop repositioning in both OSes", async ({
    browser,
  }) => {
    test.setTimeout(90000);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();

    await page.goto(`${BASE_URL}/windows95`);
    const winWidget = page.getByTestId("visitor-counter-widget");
    await expect(winWidget).toBeVisible({ timeout: 30000 });
    const winBefore = (await winWidget.boundingBox())!;
    await page.mouse.move(winBefore.x + winBefore.width / 2, winBefore.y + winBefore.height / 2);
    await page.mouse.down();
    await page.mouse.move(winBefore.x + winBefore.width / 2 - 220, winBefore.y + winBefore.height / 2 + 160, {
      steps: 10,
    });
    await page.mouse.up();
    const winAfter = (await winWidget.boundingBox())!;
    expect(Math.abs(winAfter.x - (winBefore.x - 220))).toBeLessThan(20);
    expect(Math.abs(winAfter.y - (winBefore.y + 160))).toBeLessThan(20);

    await page.goto(`${BASE_URL}/macos`);
    const macWidget = page.getByTestId("visitor-counter-widget");
    await expect(macWidget).toBeVisible({ timeout: 30000 });
    await page.waitForTimeout(800);
    const dismissToast = page.getByRole("button", { name: "Dismiss notification" });
    if (await dismissToast.isVisible().catch(() => false)) {
      await dismissToast.click();
      await page.waitForTimeout(250);
    }
    await macWidget.hover();
    await page.waitForTimeout(220);
    const hoverTransform = await macWidget.evaluate((el) => getComputedStyle(el).transform);
    expect(hoverTransform).not.toBe("none");

    const macBefore = (await macWidget.boundingBox())!;
    await page.mouse.move(macBefore.x + macBefore.width / 2, macBefore.y + macBefore.height / 2);
    await page.mouse.down();
    await page.mouse.move(macBefore.x + macBefore.width / 2 - 260, macBefore.y + macBefore.height / 2 + 140, {
      steps: 10,
    });
    await page.mouse.up();
    const macAfter = (await macWidget.boundingBox())!;
    expect(macAfter.x).toBeLessThan(macBefore.x - 150);
    expect(macAfter.y).toBeGreaterThan(macBefore.y + 80);

    await ctx.close();
  });

  test("validates telemetry API validation, no GPS/raw-IP storage, and opt-out scrubbing", async ({
    request,
  }) => {
    const getTelemetry = await request.get(`${BASE_URL}/api/visitors/telemetry`);
    expect(getTelemetry.status()).toBe(405);

    const invalidUuidRes = await request.post(`${BASE_URL}/api/visitors/telemetry`, {
      data: { visitorId: "bad-id", consent: true },
    });
    expect(invalidUuidRes.status()).toBe(400);

    const missingConsentBool = await request.post(`${BASE_URL}/api/visitors/telemetry`, {
      data: { visitorId: crypto.randomUUID(), consent: "yes" },
    });
    expect(missingConsentBool.status()).toBe(400);

    const visitorId = crypto.randomUUID();
    const regRes = await request.post(`${BASE_URL}/api/visitors/register`, {
      data: { visitorId, isNewSession: true },
    });
    expect(regRes.status()).toBe(200);
    const regJson = await regRes.json();
    expect(regJson.telemetryConsent).toBe(false);

    const telemetryRes = await request.post(`${BASE_URL}/api/visitors/telemetry`, {
      headers: {
        "x-forwarded-for": "203.0.113.42",
        "x-vercel-ip-country": "IN",
        "x-vercel-ip-city": "Bengaluru",
        "x-vercel-ip-timezone": "Asia/Kolkata",
      },
      data: {
        visitorId,
        consent: true,
        timeZone: "Asia/Kolkata",
        browserLanguage: "en-US",
        themeUsed: "Windows 95",
        activeTimeDeltaSeconds: 12,
        resumeDownloaded: false,
        latitude: 12.9716,
        longitude: 77.5946,
        accuracy: 10,
        ipAddress: "203.0.113.42",
      },
    });
    expect(telemetryRes.status()).toBe(200);

    const storedAfterOptIn = readLocalVisitorRecord(visitorId);
    expect(storedAfterOptIn).toBeTruthy();
    expect(storedAfterOptIn.telemetry_consent).toBe(true);
    expect(storedAfterOptIn.approx_country).toBe("IN");
    expect(storedAfterOptIn.approx_city).toBe("Bengaluru");
    expect(storedAfterOptIn.time_zone).toBe("Asia/Kolkata");
    expect(storedAfterOptIn.theme_used).toBe("Windows 95");
    expect(storedAfterOptIn.active_time_seconds).toBe(12);
    expect(storedAfterOptIn.latitude).toBeUndefined();
    expect(storedAfterOptIn.longitude).toBeUndefined();
    expect(storedAfterOptIn.accuracy).toBeUndefined();
    expect(storedAfterOptIn.ip_address).toBeUndefined();
    expect(storedAfterOptIn.ipAddress).toBeUndefined();

    const optOutRes = await request.post(`${BASE_URL}/api/visitors/telemetry`, {
      data: { visitorId, consent: false },
    });
    expect(optOutRes.status()).toBe(200);
    const storedAfterOptOut = readLocalVisitorRecord(visitorId);
    expect(storedAfterOptOut.visitor_id).toBe(visitorId.toLowerCase());
    expect(storedAfterOptOut.telemetry_consent).toBe(false);
    expect(storedAfterOptOut.active_time_seconds).toBe(0);
    expect(storedAfterOptOut.theme_used).toBeNull();
    expect(storedAfterOptOut.approx_country).toBeNull();
  });

  test("enforces opt-in telemetry inside existing About/Contact views without extra banners", async ({
    browser,
    request,
  }) => {
    test.setTimeout(90000);
    const initialApi = await request.get(`${BASE_URL}/api/visitors/count`);
    const { count: startingCount } = await initialApi.json();

    const context1 = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context1.newPage();

    let telemetryPostsWhileOptedOut = 0;
    page.on("request", (req) => {
      if (req.url().includes("/api/visitors/telemetry") && req.method() === "POST") {
        telemetryPostsWhileOptedOut += 1;
      }
    });

    await page.goto(`${BASE_URL}/windows95`);
    const countAfterFirstVisit = await getDisplayedCount(page);
    expect(countAfterFirstVisit).toBe(startingCount + 1);

    const optInCheckbox = page.getByTestId("telemetry-consent-checkbox").first();
    await optInCheckbox.scrollIntoViewIfNeeded();
    await expect(optInCheckbox).toBeVisible({ timeout: 15000 });
    await expect(optInCheckbox).not.toBeChecked();
    expect(telemetryPostsWhileOptedOut).toBe(0);

    const visitorId = await page.evaluate(() =>
      window.localStorage.getItem("pruthvios_visitor_id"),
    );
    expect(visitorId).toMatch(UUID_REGEX);

    const telemetryOptInPromise = page.waitForResponse(
      (res) => res.url().includes("/api/visitors/telemetry") && res.status() === 200,
    );
    await optInCheckbox.check();
    await telemetryOptInPromise;
    await expect(optInCheckbox).toBeChecked();

    await page.waitForTimeout(2200);

    await page.goto(`${BASE_URL}/macos`);
    expect(await getDisplayedCount(page)).toBe(countAfterFirstVisit);

    const resumeDockBtn = page.getByRole("button", { name: "Resume" });
    await resumeDockBtn.click();
    const downloadResumeBtn = page.getByRole("button", { name: "Download PDF" });
    await expect(downloadResumeBtn).toBeVisible({ timeout: 15000 });
    const telemetryResumePromise = page.waitForResponse(
      (res) => res.url().includes("/api/visitors/telemetry") && res.status() === 200,
    );
    await downloadResumeBtn.click();
    await telemetryResumePromise;

    await page.waitForTimeout(1200);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "hidden",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(500);

    const storedBeforeRevisit = readLocalVisitorRecord(visitorId!);
    expect(storedBeforeRevisit).toBeTruthy();
    expect(storedBeforeRevisit.telemetry_consent).toBe(true);
    expect(storedBeforeRevisit.theme_used).toBe("Both");
    expect(storedBeforeRevisit.resume_downloaded).toBe(true);
    expect(storedBeforeRevisit.revisit_count).toBe(0);
    expect(storedBeforeRevisit.active_time_seconds).toBeGreaterThanOrEqual(1);
    expect(storedBeforeRevisit.browser_name).toBeTruthy();
    expect(storedBeforeRevisit.operating_system).toBeTruthy();
    expect(storedBeforeRevisit.device_type).toBe("Desktop");

    const savedState = await context1.storageState();
    await context1.close();

    // New browser session with saved profile -> revisit_count increments cleanly without counting new visitor
    const context2 = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      storageState: savedState,
    });
    const page2 = await context2.newPage();
    await page2.goto(`${BASE_URL}/macos`);
    expect(await getDisplayedCount(page2)).toBe(countAfterFirstVisit);

    const storedAfterRevisit = readLocalVisitorRecord(visitorId!);
    expect(storedAfterRevisit.revisit_count).toBe(1);

    const contactDockBtn = page2.getByLabel("Contact", { exact: true });
    await contactDockBtn.click();
    const macCheckbox = page2.getByTestId("telemetry-consent-checkbox").first();
    await macCheckbox.scrollIntoViewIfNeeded();
    await expect(macCheckbox).toBeChecked();

    const optOutPromise = page2.waitForResponse(
      (res) => res.url().includes("/api/visitors/telemetry") && res.status() === 200,
    );
    await macCheckbox.uncheck();
    await optOutPromise;
    await expect(macCheckbox).not.toBeChecked();

    const storedAfterOptOut = readLocalVisitorRecord(visitorId!);
    expect(storedAfterOptOut.telemetry_consent).toBe(false);
    expect(storedAfterOptOut.revisit_count).toBe(0);
    expect(storedAfterOptOut.resume_downloaded).toBe(false);
    expect(storedAfterOptOut.theme_used).toBeNull();

    await context2.close();
  });
});
