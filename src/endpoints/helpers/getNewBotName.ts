import { MAIN_PREFIX } from "../../all-env";
import { getUserNameByEmail } from "../../shared/getUserNameByEmail";

export function getObfString(nameOrEmail: string): string {
  const clearName = nameOrEmail.startsWith("@") ? nameOrEmail.replace("@", "") : nameOrEmail.split("@")[0];
  return clearName.slice(0, 3) + "*" + clearName.slice(-2);
}

export async function getNewBotName({
  email,
  marketName,
  pair,
  algo,
  apiName,
  strategyId,
}: {
  email: string;
  marketName: string;
  pair: string;
  algo: string;
  apiName: string;
  strategyId: string;
}): Promise<string> {
  const userName = await getUserNameByEmail(email);
  const obfUsername = getObfString(userName);
  const market = marketName.slice(0, 3);
  const pairCoin = pair.split("/")[0];
  const algoName = algo.slice(0, 1).toUpperCase();
  return `${MAIN_PREFIX}_${strategyId}_${obfUsername}_${apiName}_${market}_${pairCoin}_${algoName}`.slice(0, 58);
}
