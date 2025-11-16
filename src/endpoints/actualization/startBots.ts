import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { updateStatusesByApiIdAsync } from "../getAllBots";
import { startBotsFromIdsAsync } from "../helpers/startBotsFromIds";

export async function startBots(req: RequestPost, res: ResponseGetter) {
  const { email, createdBots, apiId } = req.body;
  const result: {
    status: boolean;
    errors: string[];
  } = await startBotsFromIdsAsync(createdBots, email || "");
  await updateStatusesByApiIdAsync(apiId || "");
  res.send({ status: true, data: result });
}
