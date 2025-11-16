import { BUILD_TIMESTAMP } from "../../all-env";

export interface StartFilter {
  id_op: string;
  value: string;
  pair: string;
  data: string;
}

export interface UserBotRecord {
  name: string;
  exchange: string;
  api_key: string;
  pair: string;
  wallet: string;
  leverage: number;
  algo: string;
  start_filters_enabled: boolean;
  start_filters: any[];
  tags: any[];
}
export interface UserBotSettings {
  rate_cover: string;
  first_order_indent: string;
  profit: string;
  cycle_up: string;
  rate_mode: string;
  order_matrix: number;
  sleep_before_cancel: string;
  sleep_before_up: string;
  sleep_after_done: string;
  positionmode: string;
  part_orders_enabled: boolean;
  part_orders_value: number;
  logarithmic_scale: boolean;
  logarithmic_factor: string;
  autorestart: string;
}

export const botSettings = {
  revenue_to_depo: false,
  revenue_to_depo_factor: 4,
  cost_limit_enabled: false,
  scalping: false,
  cost_limit: 0.0001,
  fix_first_partial_order: true,
  fix_first_partial_order_value: "0.8",
  restruct_cycle: false,
  restruct_order_matrix: -1,
  part_orders_unstopable: false,
  restruct_cycle_enabled: false,
  restruct_cycle_i: "-1",
  restruct_cycle_rate_cover: "-1",
  tradingview_enabled: false,
  tradingview_hook_url: "",
  tradingview_msg: "",
  trailingstop_enabled: false,
  trailingstop_rate: "-1",
  simulate: false,
  profit_coin: "usdt",
  number_of_executed_orders: -1,
  positionmode_oneposition: true,
  positionmode_reduce: true,
};

export const botRecord = {
  name: "test",
  exchange: "29",
  api_key: "80536",
  pair: "eth/usdt",
  wallet: "379123",
  leverage: 1,
  algo: "long",
  reloaded_message: null,
  comm_type: "standard",
  settings: {},
  use_custom_notifications: false,
  notifications: [
    {
      name: "fix_completed",
      title: "Исполнен фиксирующий ордер",
      values: [],
      items: [
        { id: "web", title: "WEB" },
        { id: "email", title: "e-mail" },
        { title: "Telegram", id: "tg" },
      ],
    },
    {
      name: "last_order_completed",
      values: [],
      items: [
        { id: "web", title: "WEB" },
        { id: "email", title: "e-mail" },
        { title: "Telegram", id: "tg" },
      ],
      title: "Исполнена вся сетка ордеров",
    },
    {
      name: "stop_loss",
      title: "Исполнен Стоп-Лосс",
      values: [],
      items: [
        { id: "web", title: "WEB" },
        { id: "email", title: "e-mail" },
        { id: "tg", title: "Telegram" },
      ],
    },
    {
      name: "errors",
      title: "Ошибка",
      items: [
        { title: "WEB", id: "web" },
        { title: "e-mail", id: "email" },
        { id: "tg", title: "Telegram" },
      ],
      values: [],
    },
    {
      items: [
        { title: "WEB", id: "web" },
        { title: "e-mail", id: "email" },
        { title: "Telegram", id: "tg" },
      ],
      values: [],
      title: "Низкий баланс токена",
      name: "token_to_pay_for_fees",
    },
    {
      title: "Бот запустился",
      values: [],
      items: [
        { title: "WEB", id: "web" },
        { title: "e-mail", id: "email" },
        { id: "tg", title: "Telegram" },
      ],
      name: "bot_started",
    },
    {
      name: "bot_stopped",
      items: [
        { id: "web", title: "WEB" },
        { id: "email", title: "e-mail" },
        { id: "tg", title: "Telegram" },
      ],
      values: [],
      title: "Бот остановился",
    },
  ],
  notifications_contacts: { email: [], sms: [] },
  algo_autoinversion_enabled: false,
  algo_autoinversion_bot_id: -1,
  switch_tp: {
    enabled: false,
    type: "-1",
    switch_check_running: false,
    switch_check_running_type: false,
    search_new_pair_for_order_matrix: false,
    user_list: [],
    use_sl_from_signal: false,
    use_profit_from_signal: false,
    signals: [],
    id: null,
    market: -1,
    use_bw_list: false,
    bw_list: [],
    shared_coin_list: -1,
    is_white_list: true,
    coin_list_strategy: "local",
    period_value: "",
    period_unit: -1,
    interval_value: "",
    interval_unit: -1,
    rate_change: "",
    min_rate_changes_count: "",
    min_trade_volume: "",
    min_price: "0",
    pd_filters: [{ _formPath: "pd_fitler_0", pd_period: 24, pd_rate_change: 10 }],
    title: "",
    description: "",
  },
  notes: "",
  _formPath: "bots.addNew",
};

const botData = {
  records: [],
  pager: {
    total: 0,
    page: 1,
    sort_dir: "asc",
    filters: {
      exchanges: [-1],
      statuses: [-1],
      states: [-1],
      presets: [-1],
      apikeys: [-1],
      algos: [-1],
      matrix: [-1],
      tags: [-1],
      wallets: [-1],
    },
    perPage: 10,
    sort_column: "",
    query: "",
  },
};

const botRequest = {
  extra: {},
  action: "bots.addNew",
  lang: "ru",
  version: "1.0.0",
  data: {},
  build_timestamp: BUILD_TIMESTAMP,
};

export function getBotSetting(record: Partial<UserBotRecord>, settings: Partial<UserBotSettings>) {
  const userSettings = {
    ...botSettings,
    ...settings,
  };
  const userRecord = {
    ...botRecord,
    settings: userSettings,
    ...record,
  };
  const userData = {
    ...botData,
    records: [userRecord],
  };
  const userRequest = {
    ...botRequest,
    data: userData,
  };
  return userRequest;
}
