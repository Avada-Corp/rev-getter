import { User } from "../../models/user";
import { BotSchema } from "../../models/bot";
import { BotIdSchema } from "../../models/botId";
import { getShortBotsByCount } from "./getShortBotsByCount";
import { createBotsFromConfigAsync } from "./createBotsFromConfig";
import { getSortedBotsAsync } from "../admin/getSorted";
import { getBotCountByStrategyId } from "../admin/getBotStrategyInfo";

export interface CreateBot {
  status: boolean;
  errors?: string[];
  newBotIds: BotIdSchema[];
}

export async function createBotFromStartAsync(
  email: string,
  apiId: string,
  balance: number,
  apiName: string,
  strategyId: string,
): Promise<CreateBot> {
  const user = await User.findOne({ email });
  const market = user?.api.find((a) => a.rev_id === apiId)?.market || null;
  if (email == null || apiId == null || market == null) {
    return { status: false, newBotIds: [] };
  }

  const bots = await getSortedBotsAsync();
  console.log("[createBotFromStartAsync] bots: ", bots.length);
  const botCount = await getBotCountByStrategyId(strategyId, balance);
  const longBots = bots.filter((b) => b.algo === "long").sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  const shortBots = bots.filter((b) => b.algo === "short").sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  const longBotsByDepo = longBots.slice(0, botCount);
  const shortBotsWithTag: BotSchema[] = await getShortBotsByCount(longBotsByDepo.length, shortBots);
  console.log("[createBotFromStartAsync] shortBotsWithTag: ", shortBotsWithTag.length);
  // TODO CHECK
  return await createBotsFromConfigAsync({
    bots: [...longBotsByDepo, ...shortBotsWithTag],
    balance,
    email,
    apiId,
    market,
    apiName,
    strategyId,
  });
}
