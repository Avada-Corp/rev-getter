import { BUILD_TIMESTAMP } from "../all-env";
import { WalletCreate } from "../shared/interfaces";

export function getRequest({ market, apiId, percent, abs_depo, name, isShort, coinName }: WalletCreate) {
  console.log("[getRequest] getWalletRequest: ", market, apiId, percent, abs_depo, name, isShort, coinName);
  const walletType = percent != null ? 2 : 1;
  console.log("[getRequest] walletType: ", walletType);
  const amount = percent != null ? percent.toString() : abs_depo?.toString();
  console.log("[getRequest] amount: ", amount);
  const records = {
    id: null,
    name,
    comment: "",
    currency: isShort ? coinName : "usdt",
    exchange: market,
    type: walletType,
    amount,
    api_key: apiId,
    _formPath: "wallets.addNew",
  };
  console.log("[getRequest] records: ", records);
  const newRequest = request;
  newRequest.data.records.push(records);
  return newRequest;
}

const request: any = {
  extra: {},
  action: "wallets.addNew",
  lang: "ru",
  version: "1.0.0",
  data: {
    records: [],
    pager: {
      total: 1,
      page: 1,
      sort_column: "",
      perPage: 10,
      filters: { statuses: [-1], exchanges: [-1], currencies: [-1], pairs: [-1], types: [-1], apikeys: [-1] },
      query: "",
      sort_dir: "asc",
    },
  },
  build_timestamp: BUILD_TIMESTAMP,
};
