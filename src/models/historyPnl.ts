import mongoose, { InferSchemaType } from "mongoose";

export const historyPnlSchema = new mongoose.Schema({
  start: Number,
  to: Number,
  snapshotTime: Number,
  pnl: Number,
  keyId: String,
  pnlDaily: Number,
  balanceResponse: String,
  totalBalance: Number,
});

export type HistoryPnlSchema = InferSchemaType<typeof historyPnlSchema>;

export const HistoryPnl = mongoose.model("pnlHistory", historyPnlSchema);
