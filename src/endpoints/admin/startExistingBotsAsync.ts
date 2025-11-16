import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { guardRequestAsync } from "../../shared/guard";
import { startBotsFromIdsAsync } from "../helpers/startBotsFromIds";
import { BotSettings } from "../../models/bot";

export async function startBotsByApiAsync(email: string, apiId: string): Promise<string[]> {
  // Получаем пользователя и его API с botIds из MongoDB
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Пользователь не найден");
  }

  const api = user.api.find((a) => a.rev_id === apiId);
  console.log("[startBotsByApiAsync] api: ", api);
  if (!api) {
    throw new Error("API не найден");
  }

  const strategyId = api.strategyId;
  const botIds = api.botIds || [];
  console.log("email: ", email, "apiId: ", apiId, "botIds: ", botIds, "strategyId: ", strategyId);
  if (botIds.length === 0 || !strategyId) {
    return [];
  }

  // Получаем все боты из коллекции BotSettings
  const allBots = await BotSettings.find({});

  // Фильтруем botIds, оставляя только ботов с соответствующей стратегией
  const filteredBotIds = botIds.filter((bot) => {
    const botSettings = allBots.find((b) => b.id === bot.bot_id);
    if (!botSettings) {
      return false; // Если бот не найден, пропускаем его
    }
    // Проверяем соответствие стратегии (если у бота нет стратегии, считаем что это s2)
    return botSettings.strategyId === strategyId;
  });

  console.log(`Отфильтровано ботов: ${filteredBotIds.length} из ${botIds.length} по стратегии ${strategyId}`);

  if (filteredBotIds.length === 0) {
    return [];
  }

  const botsWithPairs = filteredBotIds
    .map((bot) => bot.bot_id)
    .map((id) => allBots.find((bot) => bot.id === id)?.name || "Unknown");

  // Запускаем ботов
  const result = await startBotsFromIdsAsync(filteredBotIds, email);

  if (result.status) {
    return botsWithPairs; // Возвращаем количество запущенных ботов
  } else {
    throw new Error("Ошибка при запуске ботов");
  }
}

export async function startExistingBotsAsync(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("startExistingBotsAsync is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { email, apiId } = req.body;
  if (email == null || apiId == null) {
    res.send({ status: false, errors: ["No email or apiId received"] });
    return;
  }
  const data = await startBotsByApiAsync(email, apiId);
  res.send({ status: true, data });
}
