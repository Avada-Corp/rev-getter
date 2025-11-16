import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { countWalletSize } from "./countWalletSize";
import { getStrategyInfoById } from "../admin/getBotStrategyInfo";

/**
 * Эндпоинт для получения размера кошелька на основе стратегии, типа позиции и баланса
 * Принимает: strategyId, isLong, balance
 * Возвращает: результат countWalletSize (percent или abs_depo)
 */
export async function getCountWalletSize(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  //   if (!isValid) {
  //     res.send({ status: false, errors: ["Not valid request"] });
  //     return;
  //   }

  const { strategyId, isLong, balance } = req.body;

  // Валидация обязательных полей
  if (!strategyId) {
    res.send({ status: false, errors: ["strategyId обязателен"] });
    return;
  }

  if (isLong === undefined || isLong === null) {
    res.send({ status: false, errors: ["isLong обязателен"] });
    return;
  }

  if (balance === undefined || balance === null) {
    res.send({ status: false, errors: ["balance обязателен"] });
    return;
  }

  try {
    // Получаем информацию о стратегии
    const strategyInfo = await getStrategyInfoById(strategyId);

    if (!strategyInfo) {
      res.send({ status: false, errors: ["Стратегия не найдена"] });
      return;
    }

    // Рассчитываем размер кошелька
    const walletSize = countWalletSize(balance, isLong, strategyInfo);

    res.send({
      status: true,
      data: { walletSize, strategyInfo },
    });
  } catch (error) {
    console.log("getCountWalletSize error: ", error);
    res.send({ status: false, errors: ["Ошибка расчета размера кошелька"] });
  }
}
