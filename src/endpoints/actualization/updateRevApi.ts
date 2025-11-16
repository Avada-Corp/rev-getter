import { User } from "../../models/user";
import { timeout } from "../../shared/helpers";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { sendFiles, sendMessage } from "../../telegram";
import { getBotsByApiAsync } from "../helpers/getBotsByApi";

export async function updateRevApi(req: RequestPost, res: ResponseGetter) {
  const apiArray: {
    name: string;
    id: string;
  }[] = await User.aggregate([
    { $unwind: "$api" },
    {
      $project: {
        name: "$api.name",
        id: "$api.rev_id",
        _id: 0,
      },
    },
  ]);

  for (const api of apiArray) {
    const index = apiArray.indexOf(api);
    const allBots = await getBotsByApiAsync(api.id, "");
    const botsInfo = allBots.map((b) => `id: ${b.id}, pair: ${b.pair}, algo: ${b.algo}`).join("; ");
    sendMessage([
      "Проверка количества ботов на апи ключе",
      api.name,
      api.id,
      `Количество - ${allBots.length} - ${botsInfo}`,
    ]);
    sendMessage([`Осталось проверить ${apiArray.length - 1 - index} api`]);
    await timeout(2 * 60 * 1000);
  }
  res.send({ status: true });
}
