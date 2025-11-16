import puppeteer from "puppeteer";
import { setInputAsync, timeout } from "../shared/helpers";
import { Token, TokenSchema } from "./models/token";
import path from "path";
import { fillCaptchaAsync } from "./fillCaptcha";
import { MAIN_EMAIL, MAIN_PASS } from "../all-env";

require("dotenv").config({ path: path.join(__dirname, "../" + ".env") });

export async function getNewTokenAsync(): Promise<TokenSchema | null> {
  return new Promise<TokenSchema>(async (resolve, reject) => {
    const browser = await puppeteer.launch({
      executablePath: "/usr/bin/chromium-browser",
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
      userDataDir: "/dev/null",
      headless: true,
    });
    const page = await browser.newPage();
    page.on("request", async (request) => {
      if (request.url().includes("private/api")) {
        try {
          const postData = JSON.parse(request.postData() || "");
          const { token } = postData;
          const cookie = (await page.cookies()).map((c) => `${c.name}=${c.value}`).join(";");
          if (token != null && token !== "") {
            await Token.findOneAndUpdate({ email: MAIN_EMAIL }, { token, cookie, email: MAIN_EMAIL }, { upsert: true });
            // await new Token({ token, cookie, email: MAIN_EMAIL }).save();
            browser.close().then(() => {
              resolve({ token, cookie });
            });
          }
        } catch (error) {
          console.error("postData error: ", error);
          browser.close().then(() => {
            reject(null);
          });
        }
      }
    });
    await page.goto(`https://revenuebot.io/login.html`);
    await page.content();
    await page.waitForSelector("#email");

    await setInputAsync(page, "#email", MAIN_EMAIL || "");
    await setInputAsync(page, "#password", MAIN_PASS || "");
    // await fillCaptchaAsync(page);
    await page.evaluate(() => {
      Array.from(document.querySelectorAll("button"))
        .find((b) => b.textContent === "Login")
        ?.click();
    });
    await timeout(40000);
    browser.close().then(() => {
      reject(null);
    });
  });
}
