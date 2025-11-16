import { BUILD_TIMESTAMP } from "../all-env";
import { queue } from "../endpoints/helpers/queue";
import { WalletNew } from "./models/walletNew";

export async function getAllRevWalletsAsync() {
  try {
    const request: any = {
      extra: {},
      action: "wallets.get",
      lang: "ru",
      version: "1.0.0",
      data: {
        records: [],
        pager: {
          total: 1,
          page: 1,
          sort_column: "",
          perPage: "*",
          filters: {
            statuses: [-1],
            exchanges: [-1],
            currencies: [-1],
            pairs: [-1],
            types: [-1],
            apikeys: [-1],
          },
          query: "",
          sort_dir: "asc",
        },
      },
      build_timestamp: BUILD_TIMESTAMP,
    };
    console.time("updateWallets");
    const res = await queue.addQueueAsync({
      settings: request,
      textRes: `При получении кошельков`,
      userEmail: "test222@test.com",
      isImportantMessage: false,
    });
    const wallets = res.data?.records;
    console.log("wallets: ", wallets?.length);
    return wallets || [];
  } catch (error) {
    console.error("getAllRevWalletsAsync error: ", error);
    return [];
  }
}

export async function getWalletInfoAsync(walletId: number): Promise<any> {
  const request: any = {
    extra: {},
    action: "wallets.getFullInfo",
    lang: "ru",
    version: "1.0.0",
    data: { id: walletId },
  };
  const res = await queue.addQueueAsync({
    settings: request,
    textRes: `При получении подробной информации кошелька`,
    userEmail: "test222@test.com",
    isImportantMessage: false,
  });
  return res.data;
}

export async function getExistingWalletIdAsync({
  amount,
  currency,
  type,
  exchange,
  apiId,
}: {
  amount: string;
  currency: string;
  type: number;
  exchange: number;
  apiId: string;
}): Promise<string | null> {
  const walletRequest = {
    api_key: apiId,
    currency,
    amount,
    type,
    exchange,
  };
  console.log("[getExistingWalletIdAsync] walletRequest: ", walletRequest);
  const existingWallet = await WalletNew.findOne(walletRequest);
  console.log("[getExistingWalletIdAsync] existingWallet: ", existingWallet);
  return existingWallet?.id || null;
}
