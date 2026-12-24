const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { spawn } = require("child_process");
(async () => {
  const servers = [
    spawn("python3", ["-m", "http.server", "8422", "--bind", "127.0.0.1"]),
  ];
  let b;
  try {
    b = await chromium.launch({ channel: "chrome" });
    for (let width of [320, 390, 768, 1280]) {
      let p = await b.newPage({ viewport: { width, height: 860 } });
      p.setDefaultTimeout(4500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const check = async (name) => {
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name,
        );
        if (process.env.UPDATE_PREVIEWS && width === 1280) {
          await p.waitForTimeout(600);
          await p.screenshot({ path: "preview.png" });
        }
        console.log(name, width, "fit");
      };
      await p.goto("http://127.0.0.1:8422");
      await check("Sidequest");
      for (let i = 0; i < 2; i++) {
        await p.locator("#map button").nth(i).click();
        await p.fill("#crew", "A, B");
        await p.fill("#note", "Golden sky");
        await p.click("#finish");
      }
      await p.reload();
      assert.equal(await p.locator("#map button").count(), 6);
      await p.click("#journal");
      assert.match(await p.innerText("#entries"), /Golden sky/);
      p.once("dialog", (d) => d.accept());
      await p.getByText("Remove stamp").first().click();
      await p.reload();
      assert.equal(await p.locator("#map button").count(), 5);
      await p.evaluate(() => localStorage.setItem("field.v1", "{broken"));
      await p.reload();
      assert.match(await p.innerText("#status"), /Journal unavailable/);
      await p.fill("#crew", "A, B");
      await p.fill("#note", "New entry");
      await p.click("#finish");
      assert.equal(await p.evaluate(() => localStorage.getItem("field.v1")), "{broken");
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    servers.forEach((s) => s.kill());
    await b?.close();
  }
})();
