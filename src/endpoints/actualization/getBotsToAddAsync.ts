import { User } from "../../models/user";
import { RequestPost, ResponseGetter, WalletSize } from "../../shared/interfaces";
import { WantedBots } from "./helpers/getBotsByBalance";

export async function getBotsToAdd(req: RequestPost, res: ResponseGetter) {
  const { apiId, botsHaveToBe } = req.body;
  const curBots =
    (await User.findOne({ api: { $elemMatch: { rev_id: apiId } } }))?.api.find((a) => a.rev_id === apiId)?.botIds || [];
  console.log("getBotsToAdd curBots: ", apiId, curBots);
  const botsToAdd: WantedBots[] = [];
  botsHaveToBe.forEach((bot) => {
    if (curBots.find((b) => b.bot_id === bot.id) == null) {
      console.log("botsToAdd.push bot: ", bot);
      botsToAdd.push(bot);
    }
  });
  res.send({ status: true, data: botsToAdd });
}
