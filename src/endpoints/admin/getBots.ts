import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { getSortedBotsAsync } from "./getSorted";

export async function getAdminBots(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getAdminBots is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const bots = await getSortedBotsAsync();
  res.send({
    status: true,
    data: bots,
  });
}
