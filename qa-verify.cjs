
const path = require("path");
let playwright;
for (const c of [
  "/workspace/farm-template-tools/node_modules/playwright-core",
  "/workspace/farm-template-tools/node_modules/playwright",
  "/workspace/meadowlay-tools/node_modules/playwright-core",
  "/workspace/meadowlay-tools/node_modules/playwright",
  "playwright-core",
  "playwright",
]) {
  try {
    playwright = require(c);
    console.log("Loaded playwright from:", c);
    break;
  } catch {}
}
if (!playwright) {
  console.error("Playwright not found");
  process.exit(2);
}

const BASE = "https://corporate-sme-template.vercel.app";
const OUT = "/workspace/corporate-sme-template/qa-screenshots";

(async () => {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const browser = await playwright.chromium.launch({
    headless: true,
    executablePath: "/usr/bin/google-chrome",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
    ],
  });

  const attachListeners = (page, label) => {
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(`[${label}] ${msg.text()}`);
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(`[${label}] ${err.message}`);
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("favicon")) {
        failedRequests.push(`[${label}] ${res.status()} ${res.url()}`);
      }
    });
  };

  // 1. Desktop 1024x540
  const desktopCtx = await browser.newContext({
    viewport: { width: 1024, height: 540 },
    deviceScaleFactor: 2,
  });
  const dPage = await desktopCtx.newPage();
  attachListeners(dPage, "desktop-home");
  await dPage.goto(BASE, { waitUntil: "networkidle", timeout: 45000 });
  await dPage.waitForTimeout(2000);

  const dOverflow = await dPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  const hasCanvas = await dPage.evaluate(() => !!document.querySelector("canvas"));
  await dPage.screenshot({ path: path.join(OUT, "desktop-home-top.png") });

  // Capture 3D hero sculpture container
  const hero3d = dPage.locator("canvas").first();
  if (await hero3d.count()) {
    const parentBox = await hero3d
      .locator("xpath=ancestor::div[contains(@class,'bg-[#111827]')]")
      .first()
      .boundingBox();
    if (parentBox) {
      await dPage.screenshot({
        path: path.join(OUT, "desktop-3d-hero.png"),
        clip: parentBox,
      });
    } else {
      await dPage.screenshot({ path: path.join(OUT, "desktop-3d-hero.png") });
    }
  } else {
    await dPage.screenshot({ path: path.join(OUT, "desktop-3d-hero.png") });
  }

  await dPage.screenshot({
    path: path.join(OUT, "desktop-home-full.png"),
    fullPage: true,
  });

  // 2. Desktop /portal with MEA-2026-001
  const pPage = await desktopCtx.newPage();
  attachListeners(pPage, "desktop-portal");
  await pPage.goto(`${BASE}/portal?code=MEA-2026-001`, {
    waitUntil: "networkidle",
    timeout: 45000,
  });
  await pPage.waitForSelector("text=Rift Valley Agro-Processing", { timeout: 15000 });
  await pPage.waitForTimeout(600);
  const portalOverflow = await pPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  await pPage.screenshot({
    path: path.join(OUT, "desktop-portal.png"),
    fullPage: true,
  });

  // 3. Desktop /admin
  const aPage = await desktopCtx.newPage();
  attachListeners(aPage, "desktop-admin");
  await aPage.goto(`${BASE}/admin`, {
    waitUntil: "networkidle",
    timeout: 45000,
  });
  await aPage.waitForSelector("text=Savannah Precision Packaging Ltd", { timeout: 15000 });
  await aPage.waitForTimeout(600);
  const adminOverflow = await aPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  await aPage.screenshot({
    path: path.join(OUT, "desktop-admin.png"),
    fullPage: true,
  });

  await desktopCtx.close();

  // 4. Mobile 390x844
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const mPage = await mobileCtx.newPage();
  attachListeners(mPage, "mobile-home");
  await mPage.goto(BASE, { waitUntil: "networkidle", timeout: 45000 });
  await mPage.waitForTimeout(1800);

  const mOverflow = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  await mPage.screenshot({ path: path.join(OUT, "mobile-home-top.png") });
  await mPage.screenshot({
    path: path.join(OUT, "mobile-home-full.png"),
    fullPage: true,
  });
  await mobileCtx.close();
  await browser.close();

  // 5. End-to-end live API / DB test
  const createRes = await fetch(`${BASE}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      company_name: "QA Verification Nairobi Ltd",
      contact_name: "QA Test Partner",
      email: "qa@meridianeastafrica.co.ke",
      phone: "+254 700 000 000",
      practice_area: "Digital & AI Workflow Transformation",
      company_size: "10–50",
      budget_tier: "KSh 450,000 – 750,000",
      preferred_date: "2027-01-12",
      preferred_slot: "11:00 AM EAT",
      brief: "Automated QA verification lead — cleaned up immediately.",
    }),
  });
  const created = await createRes.json();
  const listRes = await fetch(`${BASE}/api/leads`);
  const listed = await listRes.json();
  const foundInAdmin = (listed.leads || []).some((l) => l.id === created?.lead?.id);

  const advisorRes = await fetch(`${BASE}/api/advisor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "What are your KRA eTIMS audit fees?" }),
  });
  const advisorData = await advisorRes.json();

  let cleanedUp = false;
  if (created?.lead?.id) {
    const delRes = await fetch(`${BASE}/api/leads/${created.lead.id}`, {
      method: "DELETE",
    });
    cleanedUp = delRes.ok;
  }

  console.log(
    JSON.stringify(
      {
        url: BASE,
        hasWebGLCanvas: hasCanvas,
        overflow: {
          desktopHome: dOverflow,
          desktopPortal: portalOverflow,
          desktopAdmin: adminOverflow,
          mobileHome: mOverflow,
        },
        consoleErrors,
        pageErrors,
        failedRequests,
        e2e: {
          postStatus: createRes.status,
          refCode: created?.ref_code,
          foundInAdmin,
          advisorOk: advisorRes.ok && !!advisorData?.reply,
          cleanedUp,
        },
      },
      null,
      2
    )
  );
})();
