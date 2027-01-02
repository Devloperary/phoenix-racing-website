// A quick look at every page in a real browser, on a computer and a phone size. Fails on script errors, missing files,
// broken links, a loading screen that never lifts, sideways scrolling, and words like "NaN" or "undefined".
// It runs by itself on GitHub after every push (.github/workflows/check.yml). To run it here:
//   npm install --no-save playwright   (it uses your own Google Chrome; without one, also run: npx playwright install chrome)
//   npm run build, then npm start in one window and `npm test` in another
import { chromium } from "playwright";

const SITE = process.env.SITE ?? "http://localhost:3000";
const SIZES = [
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
];
const problems = [];
const links = new Set();

const map = await (await fetch(`${SITE}/sitemap.xml`)).text();
const pages = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (pages.length < 9) problems.push(`the sitemap lists only ${pages.length} pages`);

const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
for (const viewport of SIZES) {
  for (const path of pages) {
    const at = `${path} at ${viewport.width}px`;
    const context = await browser.newContext({ viewport }); // a new visitor every time
    const page = await context.newPage();
    page.on("pageerror", (e) => problems.push(`${at}: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && problems.push(`${at}: ${m.text()}`));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${at}: ${r.status()} ${r.url()}`));
    try {
      await page.goto(SITE + path);
      // the loading screen, or the front page's opening, has to lift by itself
      await page.waitForFunction(() => ["is-loaded", "intro-seen"].every((c) => document.documentElement.classList.contains(c)), null, { timeout: 60_000 });
      const seen = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth - innerWidth,
        odd: document.body.innerText.match(/\b(?:NaN|undefined|null)\b|\[object Object\]/)?.[0],
        titles: document.querySelectorAll("h1").length,
        locked: document.body.style.overflow === "hidden",
        links: [...document.querySelectorAll("a[href]")].map((a) => a.href),
      }));
      if (seen.wide > 0) problems.push(`${at}: scrolls sideways by ${seen.wide}px`);
      if (seen.odd) problems.push(`${at}: shows the word "${seen.odd}"`);
      if (seen.titles !== 1) problems.push(`${at}: has ${seen.titles} h1 titles`);
      if (seen.locked) problems.push(`${at}: can't be scrolled`);
      for (const l of seen.links) if (l.startsWith(SITE)) links.add(l.split("#")[0]);
    } catch (e) {
      problems.push(`${at}: ${e.message.split("\n")[0]}`);
    }
    await context.close();
    console.log("looked at", at);
  }
}
await browser.close();

for (const link of links) {
  const { status } = await fetch(link);
  if (status >= 400) problems.push(`broken link: ${link} (${status})`);
}

console.log(problems.length ? `\n${problems.length} problems:\n- ${problems.join("\n- ")}` : `\nAll ${pages.length} pages and ${links.size} links are fine.`);
process.exit(problems.length ? 1 : 0);
