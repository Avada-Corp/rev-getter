import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { saveBotsForStopCheckingAsync } from "../helpers/saveBotsForStopChecking";
import { stopBotsAsync } from "../stopBot";

export async function stopBots(req: RequestPost, res: ResponseGetter) {
  const { apiId, botsHaveToStop } = req.body;
  const { status, data } = await stopBotsAsync(botsHaveToStop, "");
  if (status) {
    await saveBotsForStopCheckingAsync(apiId || "", data);
  }
  res.send({ status: true, data: data });
}
