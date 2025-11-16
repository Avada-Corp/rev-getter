import { CreateBot } from ".";
import { BotSchema } from "../../models/bot";
import { timeout } from "../../shared/helpers";
import { createSoloBotAsync } from "./startSoloBot";

export async function createBotsFromConfigAsync({
  bots,
  balance,
  email,
  apiId,
  market,
  apiName,
  strategyId,
}: {
  bots: BotSchema[];
  balance: string | number;
  email: string;
  apiId: string;
  market: string;
  apiName: string;
  strategyId: string;
}): Promise<CreateBot> {
  const res: any[] = [];
  for (const bot of bots) {
    const botConfig = { bot, balance, email, apiId, market, apiName, strategyId };
    const startAnswer = await createSoloBotAsync(botConfig);
    console.log("[createBotsFromConfigAsync] apiName: ", apiName);
    console.log("[createBotsFromConfigAsync] startAnswer: ", startAnswer);
    res.push(startAnswer);
  }

  console.log("createBotsFromConfigAsync: ", res);
  const isSomeCreated = res.some((r) => r?.status);
  const errors: string[] = res.map((r) => r?.errors).flat();
  if (isSomeCreated) {
    const newBotIds: Array<{
      bot_id: string;
      rev_id: string;
      algo: string;
      tags: [];
    }> = res.map((r) => r.botId);
    return { status: isSomeCreated, newBotIds };
  } else {
    return { status: isSomeCreated, errors, newBotIds: [] };
  }
}
