import mongoose, { InferSchemaType } from "mongoose";

export const botStrategySchema = new mongoose.Schema({
  strategyId: String,
  name: String,
  description: String,
  nameEn: String,
  descriptionEn: String,
  minDeposit: Number,
  actualLeverage: Number,
});

export type BotStrategySchema = InferSchemaType<typeof botStrategySchema>;

export const BotStrategy = mongoose.model("botStrategy", botStrategySchema);
