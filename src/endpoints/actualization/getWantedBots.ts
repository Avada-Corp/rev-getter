import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { WantedBots, getBotsByBalanceAsync } from "./helpers/getBotsByBalance";

export async function getWantedBots(req: RequestPost, res: ResponseGetter) {
  const { balance, apiId } = req.body;
  const bots: WantedBots[] = await getBotsByBalanceAsync(balance, apiId || "");
  res.send({ status: true, data: bots });
}
