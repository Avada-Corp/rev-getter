import { BotSchema } from "../../../models/bot";
import { User } from "../../../models/user";
import { getBotCountByStrategyId, getStrategyInfoById } from "../../admin/getBotStrategyInfo";
import { getSortedBotsAsync } from "../../admin/getSorted";
import { getShortBotsByCount } from "../../createBot/getShortBotsByCount";

export interface WantedBots {
  id: string;
  tags: any[]; // таги тут только про очередь
}

export async function getBotsByBalanceAsync(balance: number, apiId: string): Promise<WantedBots[]> {
  const bots = await getSortedBotsAsync();
  const api = (await User.findOne({ "api.rev_id": apiId }))?.api.find((a) => a.rev_id === apiId);
  if (api == null) {
    console.error("api is null in getBotsByBalanceAsync", apiId);
    return [];
  }
  const strategyId = api.strategyId || "s2";
  const botCount = await getBotCountByStrategyId(strategyId, balance);
  const longBots = bots.filter((b) => b.algo === "long" && b.strategyId === strategyId);
  const shortBots = bots.filter((b) => b.algo === "short" && b.strategyId === strategyId);
  const longBotsByDepo = longBots.slice(0, botCount);
  const shortBotsWithTag: BotSchema[] = await getShortBotsByCount(longBotsByDepo.length, shortBots);
  return [...longBotsByDepo, ...shortBotsWithTag].map((b) => ({ id: b.id || "", tags: b.botRefsTags }));
}
