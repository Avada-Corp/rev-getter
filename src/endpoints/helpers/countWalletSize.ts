import { WalletSize } from "../../shared/interfaces";
import { StrategyInfo } from "../admin/getBotStrategyInfo";

/**
 * Рассчитывает размер кошелька (процент для лонга или абсолютный депозит для шорта)
 * на основе баланса и параметров стратегии
 * 
 * @param balance - Баланс пользователя
 * @param isLong - Флаг типа позиции (true = лонг, false = шорт)
 * @param strategyInfo - Информация о стратегии
 * @returns Объект с процентом (для лонга) или абсолютным депозитом (для шорта)
 */
export function countWalletSize(balance: string | number, isLong: boolean, strategyInfo: StrategyInfo): WalletSize {
  const bal = Number(balance);
  
  // Возвращаем пустой результат для невалидного баланса
  if (Number.isNaN(bal)) {
    return createEmptyWalletSize();
  }

  const { minDeposit, actualLeverage } = strategyInfo.strategy;
  const { botsCount, firstBotLeverage } = strategyInfo;
  const leverageNum = Number(firstBotLeverage);
  
  const minValue = minDeposit;
  const maxValue = minDeposit * botsCount;

  if (bal > minValue) {
    return calculateForHighBalance(bal, maxValue, isLong, actualLeverage, leverageNum, botsCount, minDeposit);
  } else {
    return calculateForLowBalance(bal, isLong, actualLeverage, leverageNum);
  }
}

/**
 * Создает пустой объект размера кошелька
 */
function createEmptyWalletSize(): WalletSize {
  return {
    percent: null,
    abs_depo: null,
  };
}

/**
 * Рассчитывает размер кошелька для баланса выше минимального депозита
 */
function calculateForHighBalance(
  balance: number,
  maxValue: number,
  isLong: boolean,
  actualLeverage: number,
  firstBotLeverage: number,
  botsCount: number,
  minDeposit: number
): WalletSize {
  // Процент для лонга при максимальном балансе (все боты запущены)
  const longPercentAtMax = (actualLeverage / (firstBotLeverage * botsCount)) * 100;

  if (isLong) {
    const percent = balance > maxValue
      ? longPercentAtMax
      : ((actualLeverage / firstBotLeverage) * 100 * minDeposit) / balance;
    
    return {
      percent: percent.toFixed(2),
      abs_depo: null,
    };
  } else {
    const absDepo = balance > maxValue
      ? (balance * longPercentAtMax) / 100
      : ((actualLeverage / firstBotLeverage) * 100 * minDeposit) / 100;
    
    return {
      percent: null,
      abs_depo: absDepo.toFixed(0),
    };
  }
}

/**
 * Рассчитывает размер кошелька для баланса ниже или равного минимальному депозиту
 */
function calculateForLowBalance(
  balance: number,
  isLong: boolean,
  actualLeverage: number,
  firstBotLeverage: number
): WalletSize {
  const leverageRatio = actualLeverage / firstBotLeverage;

  if (isLong) {
    return {
      percent: (leverageRatio * 100).toFixed(2),
      abs_depo: null,
    };
  } else {
    return {
      percent: null,
      abs_depo: (leverageRatio * balance).toFixed(0),
    };
  }
}
