import mongoose, { InferSchemaType } from "mongoose";

export const tokenSchema = new mongoose.Schema({
  token: String,
  cookie: String,
  email: String,
});

export type TokenSchema = InferSchemaType<typeof tokenSchema>;

export const Token = mongoose.model("tokens", tokenSchema);
