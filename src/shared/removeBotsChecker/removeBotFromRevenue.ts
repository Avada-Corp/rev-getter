import { BUILD_TIMESTAMP } from "../../all-env";
import { queue } from "../../endpoints/helpers/queue";

const request = {
  extra: {},
  action: "bots.groupAction",
  lang: "ru",
  version: "1.0.0",
  build_timestamp: BUILD_TIMESTAMP,
};

export async function removeBotFromRevenue(bot: string | null, userEmail: string): Promise<boolean> {
  if (bot == null) {
    return false;
  }
  const data = { action: "delete", ids: [Number(bot)] };
  const req = { data, ...request };
  const res = await queue.addQueueAsync({
    settings: req,
    textRes: "При удалении бота с сервера",
    userEmail,
    isImportantMessage: true,
  });
  return res.data?.status;
}
