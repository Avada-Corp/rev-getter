import { BotSchema } from "../../models/bot";
import { UserBotRecord, UserBotSettings, getBotSetting } from "../botConfigs/getNewBotSettings";
import { getNumber } from "../../shared/helpers";
import { queue } from "../helpers/queue";
import { getNewBotName } from "../helpers/getNewBotName";

export interface RevenueApiFilter {
  id: string;
  id_op: string | number;
  value: number;
  _formPath: string;
  data: number | string;
  hasFieldId: boolean;
  pair: string | null;
}

/**
 * Преобразует фильтры из формата БД в формат Revenue API
 */
export function getBotFilters(filters?: BotSchema["filters"]): RevenueApiFilter[] {
  if (!filters || filters.length === 0) {
    return [];
  }

  const result: RevenueApiFilter[] = [];

  filters.forEach((filter, index) => {
    const baseFilter: RevenueApiFilter = {
      id: filter.id || "",
      id_op: -1,
      value: 1,
      _formPath: `sf_${index}`,
      data: "",
      hasFieldId: true,
      pair: filter.pair || null,
    };

    // RSI фильтр
    if (filter.type === "rsi" && filter.operation != null) {
      result.push({
        ...baseFilter,
        id_op: filter.operation,
        value: filter.value || 0,
        data: filter.data || "",
      });
      return;
    }

    // Bollinger Bands фильтры (bb_l, bb_u)
    if (filter.type === "bb_l" || filter.type === "bb_u") {
      result.push({
        ...baseFilter,
        id_op: -1,
        value: 1,
        data: filter.length || -1,
      });
    }
  });

  console.log("Bot filters result: ", result);
  return result;
}

export async function getBotAxiosRequest({
  bot,
  walletId,
  apiKey,
  apiName,
  marketName,
  userEmail,
  strategyId,
}: {
  bot: BotSchema;
  walletId: string;
  apiKey: string;
  apiName: string;
  marketName: string;
  userEmail: string;
  strategyId: string;
}): Promise<any> {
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
    pair: bot.pair,
    wallet: walletId,
    leverage: getNumber(bot.leverage),
    algo: bot.algo,
    start_filters_enabled: bot.start_filters_enabled,
    start_filters: getBotFilters(bot.filters),
    tags: [],
  };
  const botSettings = getBotSetting(record, settings);
  return queue.addQueueAsync({
    settings: botSettings,
    textRes: "При создании бота",
    reqTimeoutSec: 7,
    isImportantMessage: true,
    userEmail,
  });
}
