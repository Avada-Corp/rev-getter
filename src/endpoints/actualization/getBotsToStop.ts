import { User } from "../../models/user";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";

export async function getBotsToStop(req: RequestPost, res: ResponseGetter) {
  const { apiId, botsHaveToBe } = req.body;
  console.log("getBotsToStop apiId: ", apiId, botsHaveToBe);
  const curBots =
    (await User.findOne({ api: { $elemMatch: { rev_id: apiId } } }))?.api.find((a) => a.rev_id === apiId)?.botIds || [];
  console.log("curBots: ", curBots);
  const botsToStop: string[] = [];
  curBots.forEach(({ bot_id, rev_id }) => {
    if (botsHaveToBe.find((b) => b.id === bot_id) == null) {
      botsToStop.push(rev_id || "");
    }
  });
  res.send({ status: true, data: botsToStop });
}
