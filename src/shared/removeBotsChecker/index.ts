import { getBotStatusAsync } from "../../endpoints/helpers/getBotStatus";
import { getAllBotsStatusesAsync } from "../../endpoints/getAllBots";
import { StatusSchema } from "../../models/statuses";
import { BotRemove, BotRemoveSchema } from "../../models/botRemove";
import { timeout } from "../helpers";
import { RevBotStates, RevBotStatuses } from "../revConstants";
import { removeBotFromDb } from "./removeBotFromDb";
import { removeBotFromRemoveDb } from "./removeBotFromRemoveDb";
import { removeBotFromRevenue } from "./removeBotFromRevenue";

export async function checkBotStopped(bot: string | null, allStatuses?: StatusSchema[]): Promise<boolean> {
  if (bot == null) {
    return false;
  }
  const { status, state } = await getBotStatusAsync(bot, "", allStatuses);
  if ((status === RevBotStatuses.Stopped && state === RevBotStates.Normal) || (status === null && state == null)) {
    return true;
  }
  return false;
}

export async function checkBotsForRemove(): Promise<void> {
  const bots = await BotRemove.find().lean();
  if (!bots || bots.length === 0) {
    return;
  }
  const allStatuses: StatusSchema[] = await getAllBotsStatusesAsync("");
  for (const bot of bots) {
    const isBotStopped = await checkBotStopped(bot.rev_id || null, allStatuses);
    if (isBotStopped) {
      console.log("Bot removed: ", bot.rev_id);
      const removeStatus = await removeBotFromRevenue(bot.rev_id || null, bot.rev_id || "");
      if (removeStatus) {
        await removeBotFromDb(bot);
        await removeBotFromRemoveDb(bot);
      }
    }
  }
  console.log("checkForRemoveAsync end");
}
