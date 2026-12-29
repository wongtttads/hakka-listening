import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 880 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(process.argv[2] || "http://localhost:4188/");
    page.setDefaultTimeout(8000);
    const click = (t) => page.getByText(t, { exact: true }).first().click();
    const playing = () =>
      page.waitForFunction(
        () => document.querySelector("audio").currentTime > 0,
      );
    await page.locator(".play").click();
    await playing();
    const duration = await page.locator("audio").evaluate((a) => a.duration);
    assert.ok(duration > 0);
    await page.keyboard.press("s");
    await page.keyboard.press("Enter");
    await click("听懂了");
    await page.reload();
    await page.waitForSelector(".stats");
    assert.equal(await page.locator(".stats strong").nth(1).innerText(), "1");
    await click("日常场景");
    await click("时间与安排");
    await click("对话 A → B 连播");
    await page.waitForFunction(() =>
      document.querySelector("audio").src.endsWith("s09_01.mp3"),
    );
    await click("听音测验");
    await click("开始测验");
    await playing();
    await page.locator(".grid button").first().click();
    await click("下一题");
    await click("磨耳朵");
    await click("播放");
    await playing();
    await click("暂停");
    await click("下一句");
    await click("入耳指南");
    await page.locator("article button").first().click();
    await playing();
    assert.deepEqual(errors, []);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log(
      "PASS Chrome",
      width,
      "5 tabs, saved rating, pair, quiz, soak, primer, audio",
      duration,
      "s, 0 errors",
    );
    await page.close();
  }
} finally {
  await browser.close();
}
