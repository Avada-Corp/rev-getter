import mongoose from "mongoose";
import { BotSettings } from "../../models/bot";
import { BotIdSchema } from "../../models/botId";
import { User } from "../../models/user";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { updateBotAsync } from "./helpers/updateBot";
import { addBotRefTags, getBotTagsAsync } from "../helpers/botRefTags";
import { sendMessage } from "../../telegram";
import { getUserNameByEmail } from "../../shared/getUserNameByEmail";

export async function updateBots(req: RequestPost, res: ResponseGetter) {
  const { apiId, botsHaveToBe, balance } = req.body;
  const curBots =
    (await User.findOne({ api: { $elemMatch: { rev_id: apiId } } }))?.api?.find((a) => a.rev_id === apiId)?.botIds ||
    [];
  const user = await User.findOne({ "api.rev_id": apiId });
  const api = user?.api?.find((a) => a.rev_id === apiId);
  const strategyId = api?.strategyId || "s2";
  const market = api?.market || "";
  const apiName = api?.name || "";
  const email = user?.email || "";
  let data: any[] = [];
  for (const btHave of botsHaveToBe) {
    const curBotToUpdate = curBots.find((b) => btHave.id === b.bot_id);
    const oId = new mongoose.Types.ObjectId(btHave.id);
    const botNewSetting = await BotSettings.findOne({ id: oId }).lean();
    if (botNewSetting == null) {
      console.error("botNewSetting is null in updateBots", curBotToUpdate?.bot_id, oId);
      continue;
    }
    if (curBotToUpdate != null) {
      const updateSettings = {
        bot: { ...botNewSetting, botRefsTags: curBotToUpdate.tags || [] },
        revId: curBotToUpdate.rev_id || "",
        balance,
        market,
        email,
        apiId: apiId || "",
        apiName,
        strategyId,
      };
      await updateBotAsync(updateSettings);

      const obfTags: any[] = await getBotTagsAsync(email, btHave.tags || []);
      await sendMessage([
        `newRefTags for ${apiName} `,
        `rev_id: ${curBotToUpdate.rev_id}`,
        "tags: " + obfTags.join(", ") || "No tags",
      ]);
      await addBotRefTags(obfTags, curBotToUpdate.rev_id || "");
      data.push(curBotToUpdate);
    } else {
      // Получаем настройки бота, который должен быть
      const btHaveSettings = await BotSettings.findOne({ id: oId }).lean();
      if (btHaveSettings == null) {
        console.error("btHaveSettings is null in updateBots else branch", btHave.id, oId);
        continue;
      }

      // Перебираем текущие боты и ищем совпадение по паре, алго, но с другой стратегией
      for (const curBot of curBots) {
        const curBotOId = new mongoose.Types.ObjectId(curBot.bot_id);
        const curBotSettings = await BotSettings.findOne({ id: curBotOId }).lean();

        if (curBotSettings == null) {
          continue;
        }

        // Сравниваем: пара и алго совпадают, но стратегии не совпадают
        if (
          curBotSettings.pair === btHaveSettings.pair &&
          curBotSettings.algo === btHaveSettings.algo &&
          curBotSettings.strategyId !== btHaveSettings.strategyId
        ) {
          // Обновляем bot_id в базе данных для этого бота
          const updatedBot = await User.findOneAndUpdate(
            { email, "api.rev_id": apiId, "api.botIds.rev_id": curBot.rev_id },
            {
              $set: {
                "api.$[api].botIds.$[bot].bot_id": oId.toString(),
                "api.$[api].botIds.$[bot].strategyId": btHaveSettings.strategyId,
              },
            },
            {
              arrayFilters: [{ "api.rev_id": apiId }, { "bot.rev_id": curBot.rev_id }],
              new: true,
            },
          );
          const updatedApi = updatedBot?.api.find((a) => a.rev_id === apiId);
          const updatedBotEntry = updatedApi?.botIds.find((b) => b.rev_id === curBot.rev_id);

          console.log("Обновлённый bot:", curBotOId, apiId, curBot.rev_id, updatedBotEntry);

          // Нашли подходящего бота, обновляем его настройки
          const updateSettings = {
            bot: { ...btHaveSettings, botRefsTags: curBot.tags || [] },
            revId: curBot.rev_id || "",
            balance,
            market,
            email,
            apiId: apiId || "",
            apiName,
            strategyId,
          };
          await updateBotAsync(updateSettings);

          const obfTags: any[] = await getBotTagsAsync(email, btHave.tags || []);
          await sendMessage([
            `Updated bot with different strategy for ${apiName}`,
            `rev_id: ${curBot.rev_id}`,
            `old strategy: ${curBotSettings.strategyId} -> new strategy: ${strategyId}`,
            "tags: " + obfTags.join(", ") || "No tags",
          ]);
          await addBotRefTags(obfTags, curBot.rev_id || "");
          if (updatedBotEntry) {
            data.push(updatedBotEntry.toObject ? updatedBotEntry.toObject() : { ...updatedBotEntry });
          }
          break; // Нашли и обновили, выходим из цикла
        }
      }
    }
  }
  res.send({ status: true, data });
}
