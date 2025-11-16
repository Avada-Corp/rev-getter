import { BUILD_TIMESTAMP } from "../../all-env";
import { queue } from "./queue";

export interface BotsByApi {
  id: string;
  pair: string;
  algo: string;
  state: number;
  status: number;
  name: string;
}

export async function getBotsByApiAsync(apiId: string, userEmail: string): Promise<BotsByApi[]> {
  const res = await queue.addQueueAsync({
    settings: {
      extra: {},
      action: "bots.get",
      lang: "ru",
      version: "1.0.0",
      data: {
        pager: {
          query: "",
          filters: {
            tags: [-1],
            states: [-1],
            exchanges: [-1],
            apikeys: [apiId],
            wallets: [-1],
            presets: [-1],
            matrix: [-1],
            algos: [-1],
            statuses: [-1],
          },
          total: 1,
          sort_column: "",
          sort_dir: "asc",
          page: 2,
          perPage: "*",
        },
      },
      build_timestamp: BUILD_TIMESTAMP,
    },
    textRes: "При получении ботов по апи ключу",
    userEmail,
    isImportantMessage: false,
    isShowServerMessage: true,
  });
  // !!!! TODO проверить, что name это то, что нужно
  const bots: BotsByApi[] =
    res?.data?.records?.map((r) => ({
      id: r.id,
      pair: r.pair,
      algo: r.algo,
      state: r.state,
      status: r.status,
      name: r.name,
    })) || [];
  return bots;
}
