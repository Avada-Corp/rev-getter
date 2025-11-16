import { getWalletAsync } from "../../../getWallet";
import { getWalletInfoAsync } from "../../../getWallet/getExistingWallet";
import { BotSchema } from "../../../models/bot";
import { getUserNamesAsync } from "../../../shared/getUserNameByEmail";
import { UserName } from "../../../shared/getUserNameByEmail";
import { markets } from "../../../shared/helpers";
import { sendMessage } from "../../../telegram";
import { getStrategyInfoById } from "../../admin/getBotStrategyInfo";
import { getWalletName } from "../../createBot/startSoloBot";
import { countWalletSize } from "../../helpers/countWalletSize";
import { getBotAxiosUpdateAsync } from "./getBotAxiosUpdate";

export async function updateBotAsync({
  bot,
  revId,
  balance,
  market,
  email,
  apiId,
  apiName,
  strategyId,
}: {
  bot: BotSchema | null;
  revId: string;
  balance: number;
  market: string;
  email: string;
  apiId: string;
  apiName: string;
  strategyId: string;
}): Promise<any> {
  if (bot == null) {
    return { status: false };
  }
  const strategyInfo = await getStrategyInfoById(strategyId);
  if (strategyInfo == null) {
    console.error("strategyInfo is null in updateBotAsync", strategyId);
    sendMessage([email, "strategyInfo is null in updateBotAsync", strategyId]);
    return { status: false };
  }
  const wallet = bot.isAutoDepoCount
    ? countWalletSize(balance, bot.algo === "long", strategyInfo)
    : {
        percent: bot.depo_percent || null,
        abs_depo: bot.depo_abs || null,
      };
  const marketName = markets.find((m) => m.val === market)?.name;
  const usernames: UserName[] = await getUserNamesAsync();
  const { username } = usernames.find((u) => u.email === email) || {};
  const obfWalletName = getWalletName({ bot, username: username || email, marketName, strategyId });
  const isShort = bot.algo === "short";
  const coinName = "usdt";
  const walletId = await getWalletAsync({
    email,
    apiId,
    market,
    ...wallet,
    name: obfWalletName,
    isShort,
    coinName,
  });
  bot.pair = bot.pair?.toLowerCase();
  console.log("[updateBotAsync] bot.pair: ", bot.pair);

  const walletInfo = await getWalletInfoAsync(Number(walletId));
  console.log("[updateBotAsync] before create bot,walletInfo: ", walletInfo);
  const res = await getBotAxiosUpdateAsync({
    bot,
    walletId,
    apiKey: apiId,
    apiName,
    marketName,
    revId,
    userEmail: email,
    strategyId,
  });
  return res;
}
