import mongoose from "mongoose";
import { BotSettings } from "../../models/bot";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { getSortedBotsAsync } from "./getSorted";
import { guardRequestAsync } from "../../shared/guard";

export async function deleteAdminBots(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  console.info("deleteAdminBots is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  let id = req.params.id;
  const oId = new mongoose.Types.ObjectId(id);
  console.log("oId: ", oId);
  const deletedBot = await BotSettings.findOneAndDelete({ id: oId }, { new: true });
  console.log("deletedBot: ", deletedBot);
  const bots = await getSortedBotsAsync();
  res.send({
    status: true,
    data: bots,
  });
}
