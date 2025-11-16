import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { getErrors } from "../revApi";
import { sendMessage } from "../telegram";
import { queue } from "./helpers/queue";
import { saveBotsForStopCheckingAsync } from "./helpers/saveBotsForStopChecking";
import { BUILD_TIMESTAMP } from "../all-env";

const stopBotConfig = {
  extra: {},
  action: "stats.mng.cancelOrders",
  lang: "ru",
  version: "1.0.0",
  build_timestamp: BUILD_TIMESTAMP,
};

async function fullStopBotAsync(botId: string, userEmail: string) {
  const botSettings = { data: { id: botId, stop_bot_after_operation: true }, ...stopBotConfig };
  const res = await queue.addQueueAsync({
    settings: botSettings,
    textRes: "При немедленной остановке",
    reqTimeoutSec: 7,
    userEmail,
    isImportantMessage: true,
  });
  const status = res.data?.status;
  return { status, postMessages: res.postMessages };
}

export async function fullStopBot(req: RequestPost, res: ResponseGetter) {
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

  res.send({ status: true, messages: ["В скором времени все процессы будут остановлены."] });

  const promises = curIds.map((id) => fullStopBotAsync(id, email));
  const result = await Promise.all(promises);
  await saveBotsForStopCheckingAsync(apiId || "", curIds);
  // const isAllCreated = result.every((r) => r.status);
  const errors: string[] = result.map((r) => getErrors(r)).flat();
  if (errors.length > 0) {
    sendMessage([email, ...errors]);
  }
  // if (isAllCreated) {
  //   res.send({ status: true, messages: ["Command for start processes received"] });
  // } else {
  //   res.send({ status: false, errors: ["Processes can't stopped"] });
  // }
}
