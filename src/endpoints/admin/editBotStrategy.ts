import { BotStrategy } from "../../models/botStrategy";
import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";

export async function editBotStrategy(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  console.log("editBotStrategy isValid: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const { strategyId, name, description, nameEn, descriptionEn, minDeposit, actualLeverage } = req.body;
  console.log("editBotStrategy req.body: ", req.body);

  if (!strategyId) {
    res.send({ status: false, errors: ["strategyId обязателен"] });
    return;
  }

  try {
    const updated = await BotStrategy.findOneAndUpdate(
      { strategyId },
      {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(nameEn !== undefined && { nameEn }),
        ...(descriptionEn !== undefined && { descriptionEn }),
        ...(minDeposit !== undefined && { minDeposit }),
        ...(actualLeverage !== undefined && { actualLeverage }),
      },
      { new: true },
    );
    if (!updated) {
      res.send({ status: false, errors: ["Стратегия не найдена"] });
      return;
    }
    res.send({ status: true, data: updated });
  } catch (error) {
    console.log("EditBotStrategy error: ", error);
    res.send({ status: false, errors: ["Ошибка обновления стратегии"] });
  }
}
