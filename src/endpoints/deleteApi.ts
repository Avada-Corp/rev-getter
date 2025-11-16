import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { queue } from "./helpers/queue";
import { BUILD_TIMESTAMP } from "../all-env";

async function deleteApiAsync(id: string, userEmail: string) {
  const settings = {
    extra: {},
    action: "apikeys.delete",
    lang: "ru",
    version: "1.0.0",
    data: { ids: [id] },
    build_timestamp: BUILD_TIMESTAMP,
  };

  const res = await queue.addQueueAsync({
    settings,
    textRes: "При удалении апи ключей",
    userEmail,
    isImportantMessage: true,
  });
  const status = res.postMessages[0].success;
  if (status) {
    return {
      status,
      id,
    };
  } else {
    return {
      status,
      errors: ["Can not remove this api key"],
    };
  }
}

async function removeApiAsync(email: string, apiId: string): Promise<void> {
  await User.updateOne(
    { email },
    {
      $pull: {
        api: { rev_id: apiId },
      },
    },
  );
}

export async function deleteApi(req: RequestPost, res: ResponseGetter) {
  const { email, apiId } = req.body;
  if (apiId == null || email == null) {
    res.send({ status: false, errors: ["No api or email received"] });
    return;
  }
  const response = await deleteApiAsync(apiId, email);
  const { status, id = null, errors } = response || {};
  if (status) {
    await removeApiAsync(email, apiId);
    res.send({ status, messages: ["Api removed successful"], data: apiId });
  } else {
    res.send({ status, errors: [...(errors || [])] });
  }
}
