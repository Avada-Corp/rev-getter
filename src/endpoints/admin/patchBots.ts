import mongoose from "mongoose";
import { BotSettings } from "../../models/bot";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { getSortedBotsAsync } from "./getSorted";
import { guardRequestAsync } from "../../shared/guard";

export async function patchAdminBots(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("patchAdminBots is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { email, botSettings } = req.body;
  let id = req.params.id;
  if (email == null || botSettings == null) {
    res.send({ status: false, errors: ["No email or bot settings received"] });
    return;
  }
  if (id === "-1") {
    const newBot = await new BotSettings(botSettings).save();
    await BotSettings.findByIdAndUpdate(newBot._id, { id: newBot._id });
  } else {
    const oId = new mongoose.Types.ObjectId(id);
    console.log("oId: ", oId);
    const updatedBot = await BotSettings.findOneAndUpdate({ id: oId }, botSettings);
    console.log("updatedBot: ", updatedBot);
    if (updatedBot == null) {
      res.send({ status: false, errors: ["Bot not found"] });
      return;
    }
  }
  const bots = await getSortedBotsAsync();
  // TODO пофиксить статусы у всех
  res.send({
    status: true,
    data: bots,
  });
}
