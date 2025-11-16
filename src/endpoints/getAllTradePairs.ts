import { BotSettings } from "../models/bot";
import { guardRequestAsync } from "../shared/guard";
import { RequestPost, ResponseGetter } from "../shared/interfaces";

export async function getAllTradePairs(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    return;
  }
  const botsArray: any[] = await BotSettings.find().lean();
  res.send({
    status: true,
    data: Array.from(new Set(botsArray.map((b) => b.pair))),
  });
}
