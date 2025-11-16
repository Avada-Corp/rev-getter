import { BUILD_TIMESTAMP } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseGetter, ResponseInterface } from "../../shared/interfaces";
import { queue } from "./queue";

export async function getSettingsAsync(userEmail: string): Promise<ResponseInterface> {
  const response: ResponseInterface = { status: false };
  const res = await queue.addQueueAsync({
    settings: {
      extra: {},
      action: "bots.getRefs",
      lang: "ru",
      version: "1.0.0",
      data: {},
      build_timestamp: BUILD_TIMESTAMP,
    },
    textRes: "При получении матриц и тегов",
    userEmail,
    isImportantMessage: false,
  });
  const matrixes = res.data?.orders_matrix?.map((m) => ({ id: m.id, title: m.title })) || [];
  const tags = res.data?.tags || [];
  if (matrixes.length > 0) {
    response.status = true;
    response.data = { matrixes, tags };
  } else {
    response.messages = ["Can't get matrixes"];
  }
  return response;
}

export async function getBotSettingsInfo(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getBotSettingsInfo is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const settings: ResponseInterface = await getSettingsAsync("");
  res.send(settings);
}
