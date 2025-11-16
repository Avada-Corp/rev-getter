import mongoose, { InferSchemaType } from "mongoose";

export const statusSchema = new mongoose.Schema({
  status: Number,
  state: Number,
  botId: String,
  exit_error: String,
});

// Создаем индекс для ускорения поиска и обновлений по botId
statusSchema.index({ botId: 1 }, { unique: true });

export type StatusSchema = InferSchemaType<typeof statusSchema>;

export const Status = mongoose.model("status", statusSchema);
