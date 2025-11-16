import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { saveBotsForStopCheckingAsync } from "./helpers/saveBotsForStopChecking";
import { queue } from "./helpers/queue";
import { checkBotStopped } from "../shared/removeBotsChecker";
import { BUILD_TIMESTAMP } from "../all-env";

const stopBotConfig = {
  extra: {},
  action: "bots.action",
  lang: "ru",
  version: "1.0.0",
  build_timestamp: BUILD_TIMESTAMP,
};

const stopBotsConfig = {
  extra: {},
  action: "bots.groupAction",
  lang: "ru",
  version: "1.0.0",
  build_timestamp: BUILD_TIMESTAMP,
};

export async function stopBotsAsync(botIds: string[], userEmail: string) {
  const botsForStop = (
    await Promise.all(botIds.map((id) => checkBotStopped(id).then((isStopped) => (!isStopped ? id : null))))
  ).filter((id): id is string => id != null);
  const botSettings = { data: { ids: botsForStop.map((id) => Number(id) || ""), action: "stop" }, ...stopBotsConfig };
  const res = await queue.addQueueAsync({
    settings: botSettings,
    textRes: "При остановке ботов",
    reqTimeoutSec: 7,
    userEmail,
    isImportantMessage: true,
  });
  const status = res.data?.status;
  return { status, data: botIds };
}

export async function stopBot(req: RequestPost, res: ResponseGetter) {
  const { email, apiId } = req.body;
  if (email == null || apiId == null) {
    res.send({ status: false, errors: ["No email or apiId"] });
    return;
  }
  const curIds: string[] | null =
    (await User.findOne({ email, "api.rev_id": apiId }, { "api.$": 1 }))?.api[0].botIds
      .map((id) => id.rev_id)
      .filter((v): v is string => Boolean(v)) || null;
  if (curIds == null) {
    res.send({ status: false, errors: ["No id received"] });
    return;
  }

  res.send({ status: true, messages: ["Процессы поставлены на остановку. Ждем завершения циклов."] });

  const result = await stopBotsAsync(curIds, email);
  if (result.status) {
    await saveBotsForStopCheckingAsync(apiId, curIds);
  }
}
