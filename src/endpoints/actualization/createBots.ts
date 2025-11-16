import { BotSettings, BotSchema } from "../../models/bot";
import { DelayedBot, DelayedBotSchema } from "../../models/delayedBot";
import { User } from "../../models/user";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { CreateBot } from "../createBot";
import { createBotsFromConfigAsync } from "../createBot/createBotsFromConfig";

export async function createBots(req: RequestPost, res: ResponseGetter) {
  const { email, apiId, botsHaveToAdd, balance } = req.body;
  const api = (await User.findOne({ "api.rev_id": apiId }))?.api.find((a) => a.rev_id === apiId);
  console.log("[createBots] api: ", api);
  const strategyId = api?.strategyId;
  const market = api?.market || null;

  if (email == null || apiId == null || market == null || strategyId == null) {
    res.send({ status: false, data: [] });
    return;
  }

  const botsToCreate: BotSchema[] = [];
  const apiName = api?.name || "";

  for (const bot of botsHaveToAdd) {
    const botSetting = await BotSettings.findOne({ id: bot.id }).lean();
    if (botSetting != null) {
      botsToCreate.push({ ...botSetting, botRefsTags: bot.tags });
    }
  }

  // Создаем все боты сразу
  let createdBots: CreateBot = { status: false, newBotIds: [] };
  if (botsToCreate.length > 0) {
    createdBots = await createBotsFromConfigAsync({
      bots: botsToCreate,
      balance,
      email,
      apiId,
      market,
      apiName,
      strategyId,
    });
  }

  res.send({
    status: true,
    data: createdBots,
  });
}
