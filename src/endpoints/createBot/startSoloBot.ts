import { MAIN_PREFIX } from "../../all-env";
import { getWalletAsync } from "../../getWallet";
import { getWalletInfoAsync } from "../../getWallet/getExistingWallet";
import { BotSchema } from "../../models/bot";
import { getErrors } from "../../revApi";
import { getUserNameByEmail, getUserNamesAsync, UserName } from "../../shared/getUserNameByEmail";
import { markets } from "../../shared/helpers";
import { sendMessage } from "../../telegram";
import { getStrategyInfoById } from "../admin/getBotStrategyInfo";
import { addBotRefTags, getBotTagsAsync } from "../helpers/botRefTags";
import { countWalletSize } from "../helpers/countWalletSize";
import { getObfString } from "../helpers/getNewBotName";
import { getBotAxiosRequest } from "./getBotAxiosRequest";

export function getWalletNameOld(bot: BotSchema, email: string, marketName?: string): string {
  const mainNamePart = `${MAIN_PREFIX}_${getObfString(email.split("@")[0])}_${marketName?.slice(0, 3)}`;
  const rand = (Math.random() * 100_000).toFixed().padStart(5, "0");
  return (
    bot.algo === "long" ? `${mainNamePart}_L_${rand}` : `${mainNamePart}_${bot.pair?.split("/")[0]}_S_${rand}`
  ).slice(0, 58);
}

export function getWalletName({
  bot,
  username,
  marketName,
  strategyId,
}: {
  bot: BotSchema;
  username: string;
  marketName?: string;
  strategyId: string;
}): string {
  const mainNamePart = `${MAIN_PREFIX}_${strategyId}_${getObfString(username)}_${marketName?.slice(0, 3)}`;
  const rand = (Math.random() * 1_000).toFixed().padStart(5, "0");
  return (
    bot.algo === "long" ? `${mainNamePart}_L_${rand}` : `${mainNamePart}_${bot.pair?.split("/")[0]}_S_${rand}`
  ).slice(0, 58);
}

export async function createSoloBotAsync({
  bot,
  balance,
  email,
  apiId,
  market,
  apiName,
  strategyId,
}: {
  bot: BotSchema;
  balance: string | number;
  email: string;
  apiId: string;
  market: string;
  apiName: string;
  strategyId: string;
}): Promise<any> {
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
  console.log("[createSoloBotAsync] wallet: ", wallet);
  const marketName = markets.find((m) => m.val === market)?.name;
  const usernames: UserName[] = await getUserNamesAsync();
  const { username } = usernames.find((u) => u.email === email) || {};
  const obfWalletName = getWalletName({ bot, username: username || email, marketName, strategyId });
  console.log("[createSoloBotAsync] obfWalletName: ", obfWalletName);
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
  if (walletId == null) {
    sendMessage([email, "can't create wallet"]);
  }
  bot.pair = bot.pair?.toLowerCase();
  console.log("bot.pair: ", bot.pair);
  const walletInfo = await getWalletInfoAsync(Number(walletId));
  console.log("[createSoloBotAsync] before create bot,walletInfo: ", walletInfo);
  const createdBot = await getBotAxiosRequest({
    bot,
    walletId: walletId || "",
    apiKey: apiId,
    apiName,
    marketName: marketName || "",
    userEmail: email,
    strategyId,
  });
  const rev_id: string | null = createdBot?.data?.records?.[0]?.id || null;
  console.log("[createSoloBotAsync] createdBot.data: ", createdBot.data.status, createdBot.data.records[0]);
  if (createdBot.data.status && rev_id) {
    const obfTags: any[] = await getBotTagsAsync(email, bot.botRefsTags || []);
    await addBotRefTags(obfTags, rev_id);
  }
  // Бот успешно создан пишет тут второй раз лог
  const errorsRev = getErrors(createdBot, bot.pair);
  if (errorsRev.length > 0) {
    sendMessage([email, ...errorsRev]);
  }
  const errors = ["Создание бота прошло неудачно"];
  return {
    status: createdBot.data.status,
    errors: errorsRev.length > 0 ? errors : [],
    botId: {
      bot_id: bot.id,
      rev_id,
      algo: bot.algo,
    },
  };
}
