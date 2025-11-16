import { BUILD_TIMESTAMP } from "../all-env";
import { queue } from "../endpoints/helpers/queue";

const botConfig = {
  extra: {},
  action: "apikeys.get",
  lang: "ru",
  version: "1.0.0",
  build_timestamp: BUILD_TIMESTAMP,
};

const pager = {
  total: 0,
  page: 1,
  perPage: 100,
  filters: { states: [-1], statuses: [-1], exchanges: [-1] },
  sort_column: "",
  query: "",
  sort_dir: "asc",
};

export async function findExistingApiAsync(
  key: string,
  userEmail: string,
): Promise<{
  status: boolean;
  apiId: number | null;
}> {
  const botSettings = {
    data: { pager },
    ...botConfig,
  };
  const res = await queue.addQueueAsync({
    settings: botSettings,
    textRes: "При поиске существующих апи ключей",
    userEmail,
    isImportantMessage: false,
  });
  const status = res.data?.status;
  const wantedApi = res.data?.records.find((a) => a.key === key) || null;
  return {
    status,
    apiId: wantedApi?.id || null,
  };
}
