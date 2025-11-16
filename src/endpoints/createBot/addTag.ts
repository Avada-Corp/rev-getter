import { BUILD_TIMESTAMP } from "../../all-env";
import { queue } from "../helpers/queue";

const request = {
  extra: {},
  action: "bots.updateTags",
  lang: "ru",
  version: "1.0.0",
  data: {},
  build_timestamp: BUILD_TIMESTAMP,
};

export async function addTagAsync({
  rev_id,
  curTags,
  userEmail,
}: {
  rev_id: string;
  curTags: any[];
  userEmail: string;
}): Promise<void> {
  const data = {
    id: rev_id,
    tags: curTags,
  };
  const tagRequest = { ...request, data };
  const res = await queue.addQueueAsync({
    settings: tagRequest,
    textRes: "При добавлении тега",
    reqTimeoutSec: 7,
    userEmail,
    isImportantMessage: false,
  });
}
