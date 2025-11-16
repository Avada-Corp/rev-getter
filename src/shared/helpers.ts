function getRandomTimeout(seconds: number = 1) {
  return Math.random() * seconds * 1000;
}

export function timeout(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getRand(len: number): string {
  return Math.random().toFixed(len).split(".")[1];
}

export async function timeoutRand(from: number = 1, to = 3) {
  const randVal = getRandomTimeout(to - from) + 1000 * from;
  await timeout(randVal);
}

export async function setInputAsync(page: any, selector: string, val: string): Promise<void> {
  await page.focus(selector);
  await page.keyboard.type(val);
}

export const markets = [
  { name: "Binance", val: "29" },
  { name: "Bitget", val: "37" },
  { name: "Bybit", val: "42" },
  { name: "Huobi", val: "43" },
  { name: "OKX", val: "33" },
];

export function getNumber(val: string | undefined): number | undefined {
  return val ? Number(val) : undefined;
}

export function getQueryString(queryInfo: Record<string, unknown>): string {
  return Object.entries(queryInfo)
    .filter(([_, val]) => Boolean(val))
    .map(([key, val]) => `${key}=${val}`)
    .join("&");
}
