import { BotStrategy } from "../../models/botStrategy";
import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";

export async function getBotStrategies(req: RequestPost, res: ResponseGetter): Promise<void> {
  // const isValid = await guardRequestAsync(req);
  // if (!isValid) {
  //   res.send({ status: false, errors: ["Not valid request"] });
  //   return;
  // }

  try {
    const strategies = await BotStrategy.find({}).sort({ name: 1 });
    res.send({
      status: true,
      data: strategies,
    });
  } catch (error) {
    console.error("Error getting bot strategies:", error);
    res.send({
      status: false,
      errors: ["Failed to get bot strategies"],
    });
  }
}
