import { Page } from "puppeteer";
import { solveAsync } from "./captcha-solver";
import { timeout } from "../shared/helpers";

declare const document: any;

export async function fillCaptchaAsync(page: Page): Promise<void> {
  const request = await solveAsync();
  await page.evaluate(
    ({ request }) => {
      document.getElementById("g-recaptcha-response").value = request;
    },
    { request },
  );
  await timeout(1000);

  await page.evaluate(() => {
    [...document.querySelectorAll("button")].find((b) => b.textContent === "Login").click();
  });
  await timeout(2000);
}
