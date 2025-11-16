import mongoose, { InferSchemaType } from "mongoose";

export const botRemoveSchema = new mongoose.Schema({
  api_id: String,
  rev_id: String,
});

export type BotRemoveSchema = InferSchemaType<typeof botRemoveSchema>;

export const BotRemove = mongoose.model("botRemove", botRemoveSchema);
