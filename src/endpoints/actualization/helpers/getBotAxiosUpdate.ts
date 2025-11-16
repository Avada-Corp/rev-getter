import axios from "axios";
import { getNumber } from "../../../shared/helpers";
import { StartFilter, UserBotRecord, UserBotSettings } from "../../botConfigs/getNewBotSettings";
import { getUpdateBotRequest } from "./getUpdateBotRequest";
import { queue } from "../../helpers/queue";
import { getNewBotName } from "../../helpers/getNewBotName";
import { getBotFilters } from "../../createBot/getBotAxiosRequest";
import { BotSchema } from "../../../models/bot";

export async function getBotAxiosUpdateAsync({
  bot,
  walletId,
  apiKey,
  apiName,
  marketName,
  revId,
  userEmail,
  strategyId,
}): Promise<void> {
  const settings: Partial<UserBotSettings> = {
    rate_cover: bot.rate_cover,
    first_order_indent: bot.first_order_indent,
    profit: bot.profit,
    cycle_up: bot.cycle_up,
    rate_mode: bot.rate_mode,
    order_matrix: bot.order_matrix,
    sleep_before_cancel: bot.sleep_before_cancel,
    sleep_before_up: bot.sleep_before_up,
    sleep_after_done: bot.sleep_after_done,
    positionmode: bot.positionmode,
    part_orders_enabled: bot.part_orders_enabled,
    part_orders_value: getNumber(bot.part_orders_value),
    logarithmic_scale: bot.logarithmic_scale_for_orders,
    logarithmic_factor: bot.logarithmic_factor,
    autorestart: bot.autorestart,
  };
  const pair = bot.pair ? bot.pair.toLowerCase() : undefined;
  const botName = await getNewBotName({
    email: userEmail,
    marketName,
    pair: bot.pair || "",
    algo: bot.algo || "",
    apiName,
    strategyId,
  });
  const record: Partial<UserBotRecord> = {
    name: botName,
    api_key: apiKey,
    pair,
    wallet: walletId,
    leverage: getNumber(bot.leverage),
    algo: bot.algo,
    start_filters_enabled: bot.start_filters_enabled,
    tags: bot.botRefsTags,
  };
  const filters = getBotFilters(bot.filters);

  // TODO Only can work with existing tags here
  const botUpdateSettings = getUpdateBotRequest(record, settings, filters, revId);
  return queue.addQueueAsync({
    settings: botUpdateSettings,
    textRes: "При обновлении бота",
    userEmail,
    isImportantMessage: false,
  });
}
