import { BotRemove } from "../../models/botRemove";

export async function saveBotsForStopCheckingAsync(apiId: string, curIds: string[]): Promise<void> {
  for (const botId of curIds) {
    await BotRemove.findOneAndUpdate({ rev_id: botId }, { api_id: apiId, rev_id: botId }, { upsert: true });
  }
}
