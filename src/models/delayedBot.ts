import mongoose, { InferSchemaType } from "mongoose";

export const delayedBotSchema = new mongoose.Schema({
  orderIndex: Number,
  name: String,
  pair: String,
  algo: {
    type: String,
    enum: ["long", "short"],
    default: "long",
  },
  isAutoDepoCount: Boolean,
  depo_percent: String,
  depo_abs: String,
  positionmode: String,
  rate_cover: String,
  first_order_indent: String,
  rate_mode: String,
  order_matrix: Number,
  part_orders_enabled: Boolean,
  leverage: String,
  part_orders_value: String,
  profit: String,
  cycle_up: String,
  sleep_before_cancel: String,
  sleep_before_up: String,
  sleep_after_done: String,
  logarithmic_scale_for_orders: Boolean,
  logarithmic_factor: String,
  autorestart: String,
  startFilters: String,
  botRefsTags: [Object],
  isForStart: Boolean,
  start_filters_enabled: Boolean,
  // Новая структура фильтров
  filters: [
    {
      type: {
        type: String,
        enum: ["rsi", "bb_l", "bb_u"],
        required: true,
      },
      id: {
        type: String,
        required: true,
      },
      pair: {
        type: String,
        required: true,
      },
      // Для RSI
      value: Number,
      operation: {
        type: String,
        enum: ["<", "==", ">"],
      },
      data: String,
      // Для Bollinger Bands
      period: {
        type: String,
        enum: ["1d", "4h", "2h", "1h", "30m", "15m", "5m", "1m"],
      },
      length: {
        type: Number,
        min: 1,
        max: 144,
      },
    },
  ],
  // Старые поля (deprecated, для обратной совместимости)
  sf__id_op: String,
  sf__value: String,
  sf__data: String,
  sf__pair: String,
  id: String,
  // Дополнительные поля для отложенного создания
  email: String,
  apiId: String,
  balance: String,
  market: String,
  apiName: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  failedAttempts: {
    type: Number,
    default: 0,
  },
  lastError: {
    type: String,
    default: null,
  },
});

export type DelayedBotSchema = InferSchemaType<typeof delayedBotSchema>;
export const DelayedBot = mongoose.model("delayedBot", delayedBotSchema);
