import { BotStrategy } from "../../models/botStrategy";
import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";

interface UpdateStrategyMoneyPolicyBody {
  strategyId: string;
  minDeposit?: number;
  actualLeverage?: number;
}

export async function updateStrategyMoneyPolicy(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const { strategyId, minDeposit, actualLeverage } =
    req.body as unknown as UpdateStrategyMoneyPolicyBody;

  if (!strategyId) {
    res.send({ status: false, errors: ["strategyId обязателен"] });
    return;
  }

  try {
    const updateData: Partial<UpdateStrategyMoneyPolicyBody> = {};
    if (minDeposit !== undefined) updateData.minDeposit = minDeposit;
    if (actualLeverage !== undefined) updateData.actualLeverage = actualLeverage;

    if (Object.keys(updateData).length === 0) {
      res.send({ status: false, errors: ["Не передано ни одного поля для обновления"] });
      return;
    }

    const updated = await BotStrategy.findOneAndUpdate({ strategyId }, updateData, { new: true });

    if (!updated) {
      res.send({ status: false, errors: ["Стратегия не найдена"] });
      return;
    }

    res.send({ status: true, data: updated });
  } catch (error) {
    console.log("updateStrategyMoneyPolicy error: ", error);
    res.send({ status: false, errors: ["Ошибка обновления money policy"] });
  }
}
