import mongoose, { InferSchemaType } from "mongoose";

export const botIdSchema = new mongoose.Schema({
  bot_id: String,
  rev_id: String,
  algo: String,
  tags: [String],
  strategyId: String,
});

export type BotIdSchema = InferSchemaType<typeof botIdSchema>;

export const BotId = mongoose.model("botId", botIdSchema);
