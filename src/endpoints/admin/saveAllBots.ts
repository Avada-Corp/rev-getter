import mongoose from "mongoose";
import { BotSettings } from "../../models/bot";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { getSortedBotsAsync } from "./getSorted";
import { guardRequestAsync } from "../../shared/guard";

export async function saveAllBots(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("saveAllBots is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { email, botArray } = req.body;
  let id = req.params.id;
  if (email == null || botArray == null) {
    res.send({ status: false, errors: ["No email or bots received"] });
    return;
  }
  for (const bot of botArray) {
    const index = botArray.indexOf(bot);
    const oId = new mongoose.Types.ObjectId(bot.id);
    // @ts-ignore
    delete bot._id;
    const updatedBot = await BotSettings.findOneAndUpdate({ id: oId }, { ...bot, orderIndex: index });
  }
  const bots = await getSortedBotsAsync();
  // TODO пофиксить статусы у всех
  res.send({
    status: true,
    data: bots,
  });
}
