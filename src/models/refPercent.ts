import mongoose, { InferSchemaType } from "mongoose";

export const refPercentSchema = new mongoose.Schema({
  refPercent1: Number,
  refPercent2: Number,
  refPercent3: Number,
});

export type RefPercentSchema = InferSchemaType<typeof refPercentSchema>;

export const RefPercent = mongoose.model("refPercent", refPercentSchema);
