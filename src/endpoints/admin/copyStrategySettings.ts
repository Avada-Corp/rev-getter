import { BotSettings, BotSchema } from "../../models/bot";
import { guardRequestSuperUserAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";

interface CopyStrategySettingsBody {
  fromStrategyId: string;
  toStrategyId: string;
}

export async function copyStrategySettings(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const { fromStrategyId, toStrategyId } = req.body as unknown as CopyStrategySettingsBody;

  if (!fromStrategyId || !toStrategyId) {
    res.send({ status: false, errors: ["fromStrategyId и toStrategyId обязательны"] });
    return;
  }

  if (fromStrategyId === toStrategyId) {
    res.send({ status: false, errors: ["fromStrategyId и toStrategyId не могут быть одинаковыми"] });
    return;
  }

  try {
    // Получаем всех ботов с исходной стратегией
    const sourceBots = await BotSettings.find({ strategyId: fromStrategyId });

    if (sourceBots.length === 0) {
      res.send({
        status: false,
        errors: [`Не найдено ботов со стратегией ${fromStrategyId}`],
      });
      return;
    }

    // Копируем каждого бота, меняя strategyId
    const copiedBots: typeof sourceBots = [];
    for (const bot of sourceBots) {
      const botObj = bot.toObject() as any;
      delete botObj._id; // Удаляем _id чтобы создать новый документ
      botObj.strategyId = toStrategyId; // Меняем strategyId

      const newBot = new BotSettings(botObj);
      await newBot.save();

      // Обновляем поле id новым _id
      newBot.id = newBot._id.toString();
      await newBot.save();

      copiedBots.push(newBot);
    }

    res.send({
      status: true,
      data: {
        message: `Скопировано ${copiedBots.length} ботов из ${fromStrategyId} в ${toStrategyId}`,
        copiedCount: copiedBots.length,
        bots: copiedBots,
      },
    });
  } catch (error) {
    console.error("Error copying strategy settings:", error);
    res.send({
      status: false,
      errors: ["Ошибка при копировании настроек стратегии"],
    });
  }
}
