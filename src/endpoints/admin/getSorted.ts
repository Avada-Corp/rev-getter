import { BotSettings, BotSchema } from "../../models/bot";

export async function getSortedBotsAsync(): Promise<BotSchema[]> {
  return await BotSettings.find().sort({ orderIndex: 1 }).exec();
}
