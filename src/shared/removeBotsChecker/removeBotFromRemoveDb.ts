import { BotRemove, BotRemoveSchema } from "../../models/botRemove";

export async function removeBotFromRemoveDb(bot: BotRemoveSchema): Promise<void> {
  await BotRemove.findOneAndRemove({ rev_id: bot.rev_id });
}
