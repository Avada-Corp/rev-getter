import { BUILD_TIMESTAMP } from "../../../all-env";
import {
  StartFilter,
  UserBotRecord,
  UserBotSettings,
  botRecord,
  botSettings,
} from "../../botConfigs/getNewBotSettings";
import { RevenueApiFilter } from "../../createBot/getBotAxiosRequest";

const notifications = [
  {
    values: [],
    title: "Исполнен фиксирующий ордер",
    items: [
      { title: "WEB", id: "web" },
      { id: "email", title: "e-mail" },
      { title: "Telegram", id: "tg" },
    ],
    name: "fix_completed",
  },
  {
    items: [
      { title: "WEB", id: "web" },
      { title: "e-mail", id: "email" },
      { title: "Telegram", id: "tg" },
    ],
    title: "Исполнена вся сетка ордеров",
    values: [],
    name: "last_order_completed",
  },
  {
    name: "stop_loss",
    items: [
      { id: "web", title: "WEB" },
      { id: "email", title: "e-mail" },
      { title: "Telegram", id: "tg" },
    ],
    values: [],
    title: "Исполнен Стоп-Лосс",
  },
  {
    name: "errors",
    items: [
      { id: "web", title: "WEB" },
      { title: "e-mail", id: "email" },
      { id: "tg", title: "Telegram" },
    ],
    title: "Ошибка",
    values: [],
  },
  {
    items: [
      { id: "web", title: "WEB" },
      { title: "e-mail", id: "email" },
      { id: "tg", title: "Telegram" },
    ],
    values: [],
    title: "Низкий баланс токена",
    name: "token_to_pay_for_fees",
  },
  {
    name: "bot_started",
    title: "Бот запустился",
    values: [],
    items: [
      { title: "WEB", id: "web" },
      { title: "e-mail", id: "email" },
      { title: "Telegram", id: "tg" },
    ],
  },
  {
    name: "bot_stopped",
    values: [],
    title: "Бот остановился",
    items: [
      { id: "web", title: "WEB" },
      { title: "e-mail", id: "email" },
      { id: "tg", title: "Telegram" },
    ],
  },
];

const settings = {
  first_order_indent: "0.2",
  convert_btc: false,
  simulate: false,
  order_matrix: "21048",
  restruct_cycle_enabled: false,
  tradingview_enabled: false,
  part_orders_value: 5,
  dualSidePosition: true,
  profit: "0.75",
  sleep_before_cancel: "0.5",
  fix_first_partial_order_value: "0.8",
  tradingview_msg:
    '{\n   "action" : "enter_cycle",\n   "bot_id" : 654270,\n   "ref_token" : "0fdc638e-5279-11eb-9ff2-9d93ed84f169"\n}\n',
  algo_autoinversion_enabled: false,
  restruct_cycle_i: "-1",
  part_orders_unstopable: false,
  autorestart: "global",
  part_orders_enabled: true,
  number_of_executed_orders: -1,
  restruct_order_matrix: -1,
  currency: "matic",
  new_rate: 1,
  positionmode: "2",
  leverage: 20,
  revenue_to_depo_factor: 100,
  sleep_before_up: "0.5",
  sleep_after_done: "0",
  cost_limit: "0.0001000000",
  positionmode_oneposition: true,
  restruct_cycle_rate_cover: "-1",
  trailingstop_enabled: false,
  positionmode_reduce: true,
  currency_to: "usdt",
  restruct_cycle: false,
  fix_first_partial_order: true,
  part_orders_type: "num",
  revenue_to_depo: true,
  tradingview_hook_url: "https://app.revenuebot.io/external/tv",
  profit_coin: "usdt",
  trade_type: "fiat",
  rate_mode: "sell",
  logarithmic_scale: true,
  trailingstop_rate: "-1",
  rate_cover: "40",
  cycle_up: "0.5",
  logarithmic_factor: "0.9",
  cost_limit_enabled: false,
  scalping: false,
};

const record = {
  algo_autoinversion_enabled: false,
  notifications,
  tags: [],
  use_custom_notifications: false,
  start_filters: [],
  start_filters_enabled: null,
  token_to_pay_for_fees_value: null,
  comm_type: "standard",
  leverage: 20,
  notes: "",
  tradingview_hook_url: "https://app.revenuebot.io/external/tv",
  name: "oskar test api_Binance_matic/usdt_long",
  notifications_contacts: { email: [], sms: [] },
};

const data = {
  record,
};

const req = {
  extra: {},
  action: "bots.update",
  lang: "ru",
  version: "1.0.0",
  data: {},
  build_timestamp: BUILD_TIMESTAMP,
};

export function getUpdateBotRequest(
  record: Partial<UserBotRecord>,
  settings: Partial<UserBotSettings>,
  filters: RevenueApiFilter[],
  revId: string,
): any {
  const userSettings = {
    ...botSettings,
    ...settings,
  };

  const userRecord = {
    ...botRecord,
    settings: userSettings,
    start_filters: filters,
    ...record,
    id: revId,
  };

  const userData = {
    record: {
      ...record,
      ...userRecord,
      _formPath: "bots.update",
    },
  };
  const userRequest = {
    ...req,
    data: userData,
  };
  return userRequest;
}
