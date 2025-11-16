import { BUILD_TIMESTAMP } from "../../all-env";

export function getRequestWithApiId(botRequest: any, apiId: string, walletId: string) {
  const newRequest = { ...botRequest };
  newRequest.data.records[0].api_key = apiId;
  newRequest.data.records[0].wallet = walletId;
  return newRequest;
}

export const allBotsRequest = {
  extra: {},
  action: "bots.get",
  lang: "ru",
  version: "1.0.0",
  data: {
    pager: {
      page: 1,
      perPage: "*",
      total: 0,
      query: "",
      sort_dir: "asc",
      sort_column: "",
      filters: {
        statuses: [-1],
        states: [-1],
        exchanges: [-1],
        wallets: [-1],
        apikeys: [-1],
        algos: [-1],
        matrix: [-1],
        presets: [-1],
        tags: [-1],
      },
    },
  },
  build_timestamp: BUILD_TIMESTAMP,
};

export function get1000BotsRequest(page: number) {
  return {
    ...allBotsRequest,
    data: {
      ...allBotsRequest.data,
      pager: { ...allBotsRequest.data.pager, perPage: 1000, page },
    },
  };
}
