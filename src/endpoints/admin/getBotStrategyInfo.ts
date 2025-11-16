import { BotStrategy } from "../../models/botStrategy";
import { BotSettings } from "../../models/bot";
import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";

export interface StrategyInfo {
  strategy: {
    strategyId: string;
    minDeposit: number;
    actualLeverage: number;
  };
  botsCount: number;
  firstBotLeverage: string;
}

/**
 * Получает информацию о стратегии по strategyId (внутренняя функция)
 * @param strategyId - ID стратегии
 * @returns Информация о стратегии или null если не найдена
 */
export async function getStrategyInfoById(strategyId: string): Promise<StrategyInfo | null> {
  try {
    // Получаем настройки стратегии
    const strategy = await BotStrategy.findOne({ strategyId });

    if (!strategy) {
      return null;
    }

    // Получаем всех ботов с этой стратегией
    const bots = await BotSettings.find({ strategyId, algo: "long" });

    // Количество ботов
    const botsCount = bots.length;

    // Leverage первого бота (если есть боты)
    const firstBotLeverage = (bots.length > 0 ? bots[0].leverage : "200") || "200";

    return {
      strategy: {
        strategyId: strategy.strategyId || "",
        minDeposit: strategy.minDeposit || 10_000_000_000,
        actualLeverage: strategy.actualLeverage || 1,
      },
      botsCount,
      firstBotLeverage,
    };
  } catch (error) {
    console.log("getStrategyInfoById error: ", error);
    throw error;
  }
}

/**
 * Получает информацию о стратегии по strategyId (endpoint):
 * - настройки стратегии
 * - количество ботов с этой стратегией
 * - leverage первого бота в списке
 */
export async function getBotStrategyInfo(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const { strategyId } = req.body;

  if (!strategyId) {
    res.send({ status: false, errors: ["strategyId обязателен"] });
    return;
  }

  try {
    const data = await getStrategyInfoById(strategyId);

    if (!data) {
      res.send({ status: false, errors: ["Стратегия не найдена"] });
      return;
    }

    res.send({
      status: true,
      data,
    });
  } catch (error) {
    console.log("getBotStrategyInfo error: ", error);
    res.send({ status: false, errors: ["Ошибка получения информации о стратегии"] });
  }
}

export async function getBotCountByStrategyId(strategyId: string, balance: number): Promise<number> {
  const strategyInfo = await getStrategyInfoById(strategyId);
  const minDeposit = strategyInfo?.strategy?.minDeposit || 10_000_000_000;
  const botsCount = strategyInfo?.botsCount || 1;
  const botCount = Math.min(Math.round(Number(balance) / minDeposit), botsCount) || 1;
  return botCount;
}
