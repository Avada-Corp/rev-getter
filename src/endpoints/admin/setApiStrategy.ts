import { guardRequestSuperUserAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { startActualizationAsync } from "../startBot";
import { getBalanceByRevIdAsync } from "../helpers/getBalance";
import { getStrategyInfoById } from "./getBotStrategyInfo";

interface SetApiStrategyBody {
  isRussian: boolean;
  email: string;
  apiName: string;
  strategyId: string;
}

export async function setApiStrategy(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestSuperUserAsync(req);
  // if (!isValid) {
  //   res.send({ status: false, errors: ["Not valid request"] });
  //   return;
  // }

  console.log("setApiStrategy body: ", req.body);
  const { email, apiName, isRussian = true, strategyId } = req.body as unknown as SetApiStrategyBody;

  if (!email || !apiName || !strategyId) {
    res.send({ status: false, errors: ["email, apiName и newStrategy обязательны"] });
    return;
  }

  try {
    // Сначала получаем старое значение стратегии
    const user = await User.findOne({ email, "api.name": apiName }, { "api.$": 1 });
    console.log("user: ", user);

    if (!user || !user.api || user.api.length === 0) {
      res.send({
        status: false,
        errors: [`API ключ с именем ${apiName} не найден у пользователя ${email}`],
      });
      return;
    }

    const oldStrategy = user.api[0].strategyId;

    // Проверяем, отличается ли новая стратегия от старой
    if (oldStrategy === strategyId) {
      res.send({
        status: false,
        errors: [`Стратегия ${strategyId} уже установлена для API ключа ${apiName}`],
      });
      return;
    }

    // Обновляем strategyId через findOneAndUpdate
    const updatedUser = await User.findOneAndUpdate(
      { email, "api.name": apiName },
      { $set: { "api.$.strategyId": strategyId } },
      { new: true },
    );
    console.log("updatedUser: ", updatedUser);

    if (!updatedUser) {
      res.send({
        status: false,
        errors: [`Не удалось обновить стратегию для API ключа ${apiName}`],
      });
      return;
    }

    const usdtBalance = (await getBalanceByRevIdAsync(updatedUser.api[0].rev_id || "", "USDT", email)) || 0;

    // Проверка баланса относительно минимального депозита стратегии (100%)
    const strategyInfo = await getStrategyInfoById(strategyId);
    console.log("strategyInfo: ", strategyInfo);
    const minDeposit = strategyInfo?.strategy?.minDeposit || null;
    if (minDeposit != null) {
      const required = minDeposit;
      if (usdtBalance < required) {
        res.send({
          status: false,
          errors: [
            isRussian
              ? `Недостаточно средств! Проверьте, чтобы средства находились на фьючерсном/торговом счете в USDT\n\nБаланс: ${usdtBalance.toFixed(
                  0,
                )} USDT, минимум: ${Math.ceil(required).toFixed(0)} USDT`
              : `Insufficient funds! Make sure the funds are on the futures/trading account in USDT\n\nBalance: ${usdtBalance.toFixed(
                  0,
                )} USDT, minimum: ${Math.ceil(required).toFixed(0)} USDT`,
          ],
        });
        return;
      }
    }
    // Получаем rev_id для запуска актуализации
    const api = updatedUser.api.find((a) => a.name === apiName);
    const apiId = api?.rev_id;

    if (!apiId) {
      res.send({
        status: false,
        errors: [`Не удалось найти rev_id для API ключа ${apiName}`],
      });
      return;
    }

    // Запускаем актуализацию
    try {
      await startActualizationAsync(String(apiId), email);
      console.log(`Актуализация запущена для API ${apiName} (${apiId})`);
    } catch (error) {
      console.error("Ошибка при запуске актуализации:", error);
      // Не возвращаем ошибку, так как стратегия уже обновлена
    }

    res.send({
      status: true,
      data: {
        message: `Стратегия для API ключа ${apiName} пользователя ${email} обновлена, актуализация запущена`,
        email,
        apiName,
        oldStrategy: oldStrategy || "не установлена",
        strategyId,
        actualizationStarted: true,
      },
    });
  } catch (error) {
    console.error("Error setting API strategy:", error);
    res.send({
      status: false,
      errors: ["Ошибка при установке стратегии для API ключа"],
    });
  }
}
