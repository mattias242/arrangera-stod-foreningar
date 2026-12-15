// Webbläsartest av gränssnittet. Hoppas över om Playwright inte finns installerat.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { startServer } from "../server/node.js";

let chromium = null;
try { chromium = createRequire(import.meta.url)("playwright").chromium; } catch { /* inte installerat */ }

test("Nytt arrangemang skapas trots synk i bakgrunden", { skip: !chromium && "Playwright saknas" }, async () => {
  const server = await startServer({ port: 0, dbFile: ":memory:", quiet: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.click("text=Skapa klubbrum");
    await page.click("text=Nytt arrangemang");
    await page.fill("input[name=name]", "Vårtävlingen");
    await page.fill("input[name=date]", "2027-04-18");
    await page.focus("input[name=place]");
    await page.keyboard.type("Skatås");
    // Bakgrundssynk medan fältet har fokus.
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await page.waitForTimeout(800);
    // Som en människa: en stund mellan att trycka ner och släppa.
    await page.click("button:text('Skapa')", { delay: 150 });
    await page.waitForSelector("text=Roller i arrangemanget", { timeout: 3000 });
    assert.equal(await page.textContent("h1"), "Vårtävlingen");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});
