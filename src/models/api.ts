import mongoose, { InferSchemaType } from "mongoose";
import { botIdSchema } from "./botId";
import { privateCommissionSchema } from "./privateCommissions";

export const apiSchema = new mongoose.Schema({
  key: String,
  secret: String,
  name: String,
  market: String,
  rev_id: String,
  isCreating: Boolean,
  isCreatingUntil: Date,
  botIds: [botIdSchema],
  privateCommission: privateCommissionSchema,
  isTransferHistoryAvailable: Boolean,
  updatedAt: Date,
  strategyId: String,
});

export type ApiSchema = InferSchemaType<typeof apiSchema>;

export const ApiKey = mongoose.model("api", apiSchema);
