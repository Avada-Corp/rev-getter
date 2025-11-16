import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { BotsByApi, getBotsByApiAsync } from "../helpers/getBotsByApi";
import { User } from "../../models/user";
import { BotIdSchema } from "../../models/botId";
import { getSortedBotsAsync } from "./getSorted";
import { guardRequestAsync } from "../../shared/guard";
import mongoose from "mongoose";

export async function synchronizeRevAndLocalAsync(email: string, apiId: string): Promise<number> {
  const bots: BotsByApi[] = await getBotsByApiAsync(apiId, email);
  console.log("updateBotsByApiAsync: ", email, apiId, bots);
  const user = await User.findOne({ email, "api.rev_id": apiId }, { "api.$": 1 });
  const strategyId = user?.api[0].strategyId || "s2";
  const savedBotSettings = await getSortedBotsAsync();
  const curBots = user?.api[0].botIds;
  const updatedBots: BotIdSchema[] = [];
  bots.forEach((b) => {
    const match = b.name.match(/_s(\d+)_/);
    const botStrategyId = match ? `s${match[1]}` : "";

    // Сначала ищем с учетом стратегий
    let bot_id = savedBotSettings.find(
      (bot) =>
        bot.pair?.toLowerCase() === b.pair?.toLowerCase() && bot.algo === b.algo && bot.strategyId === botStrategyId,
    )?.id;

    // Если не нашли - ищем без стратегий (только пара и алго)
    if (!bot_id) {
      console.log(
        `getBotsByApi: не нашли бота по стратегии. Имя бота: ${b.name}. Искали: pair=${b.pair?.toLowerCase()}, algo=${
          b.algo
        }, strategyId=${botStrategyId}`,
      );
      bot_id = savedBotSettings.find(
        (bot) => bot.pair?.toLowerCase() === b.pair?.toLowerCase() && bot.algo === b.algo,
      )?.id;
      if (bot_id) {
        console.log(
          `getBotsByApi: нашли бота без стратегии. bot_id=${bot_id}, pair=${b.pair?.toLowerCase()}, algo=${b.algo}`,
        );
      }
    }

    // Если и это не нашли - генерируем новый ObjectId
    if (!bot_id) {
      bot_id = new mongoose.Types.ObjectId().toString();
      console.log(
        `getBotsByApi: не нашли бота даже без стратегии. Сгенерирован новый ObjectId: ${bot_id}, pair=${b.pair?.toLowerCase()}, algo=${
          b.algo
        }`,
      );
    }
    updatedBots.push({
      bot_id,
      rev_id: b.id,
      tags: [],
      strategyId: botStrategyId,
    });
  });
  await User.findOneAndUpdate(
    { email, "api.rev_id": apiId },
    {
      $set: {
        "api.$.botIds": updatedBots,
      },
    },
  );
  return updatedBots.length - (curBots?.length || 0);
}

export async function updateBotsDbByApiAsync(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("updateBotsDbByApiAsync is valid request: ", isValid);
  // if (!isValid) {
  //   res.send({ status: false, errors: ["Not valid request"] });
  //   return;
  // }
  const { email, apiId } = req.body;
  if (email == null || apiId == null) {
    res.send({ status: false, errors: ["No email or apiId received"] });
    return;
  }
  const data = await synchronizeRevAndLocalAsync(email, apiId);
  res.send({ status: true, data });
}
