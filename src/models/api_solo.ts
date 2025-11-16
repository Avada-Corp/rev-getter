import mongoose, { InferSchemaType } from "mongoose";
import { botIdSchema } from "./botId";

export const apiSoloSchema = new mongoose.Schema({
  user: String,
  key: String,
  secret: String,
  name: String,
  market: String,
  rev_id: String,
  isCreating: Boolean,
  botIds: [botIdSchema],
});

export type ApiSoloSchema = InferSchemaType<typeof apiSoloSchema>;

export const ApiSoloKey = mongoose.model("api_solo", apiSoloSchema);
