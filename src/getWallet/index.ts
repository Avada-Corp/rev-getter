import { Wallet, WalletSchema } from "./models/wallet";
import { getRequest } from "./newWalletRequest";
import { WalletCreate } from "../shared/interfaces";
import { queue } from "../endpoints/helpers/queue";
import { getExistingWalletIdAsync } from "./getExistingWallet";
import { WalletNew } from "./models/walletNew";

async function createNewWalletAsync({
  email,
  apiId,
  market,
  percent,
  abs_depo,
  name,
  isShort,
  coinName,
}: WalletCreate): Promise<string | null> {
  const request = getRequest({ email, market, apiId, percent, abs_depo, name, isShort, coinName });
  const res = await queue.addQueueAsync({
    settings: request,
    textRes: `При создании кошелька - ${name}`,
    reqTimeoutSec: 7,
    userEmail: email,
    isImportantMessage: false,
  });
  console.log("[createNewWalletAsync] res.data: ", res.data);
  const status = res.data?.status;
  const info = res.data?.records?.[0];
  if (status) {
    const newWallet = await new WalletNew({
      amount: info.amount,
      currency: info.currency,
      type: info.type,
      exchange: info.exchange,
      api_key: info.api_key,
      name: info.name,
      id: info.id,
    }).save();
    return newWallet.id || null;
  }
  return null;
}

export async function getWalletAsync({
  email,
  apiId,
  market,
  percent,
  abs_depo,
  name,
  isShort,
  coinName,
}: WalletCreate): Promise<string | null> {
  console.log("getWalletAsync: ", email, apiId, market, percent, abs_depo, name, isShort, coinName);
  const amount = percent != null ? String(percent) : String(abs_depo);
  console.log("[getWalletAsync] amount: ", amount);
  let walletId: string | null = await getExistingWalletIdAsync({
    amount,
    currency: coinName,
    type: percent != null ? 2 : 1,
    exchange: Number(market),
    apiId: String(apiId),
  });
  console.log("[getWalletAsync] getExistingWalletIdAsync: ", walletId);
  if (walletId == null) {
    walletId = await createNewWalletAsync({ email, apiId, market, percent, abs_depo, name, isShort, coinName });
    console.log("[getWalletAsync - createNewWalletAsync] wallet: ", walletId);
  }
  return walletId || null;
}
