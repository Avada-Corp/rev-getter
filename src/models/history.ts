import mongoose, { InferSchemaType } from "mongoose";

export const historySchema = new mongoose.Schema({
  start: Number,
  to: Number,
  transfers: Object,
  totalBalance: Number,
  pnl: Number,
  keyId: String,
  report: String,
});

export type HistorySchema = InferSchemaType<typeof historySchema>;

export const History = mongoose.model("history", historySchema);
