import mongoose, { InferSchemaType } from "mongoose";

// Базовые типы для разных вариантов кошелька
type WalletWithNumberCurrency = {
  type: 1;
  currency: number;
  amount: string;
  name: string;
  exchange: number;
  id: number;
  api_key: string;
};

type WalletWithStringCurrency = {
  type: 2;
  currency: string;
  amount: string;
  name: string;
  exchange: number;
  id: number;
  api_key: string;
};

// Union тип для всех возможных вариантов
export type WalletNewSchema = WalletWithNumberCurrency | WalletWithStringCurrency;

// Mongoose схема остается той же для совместимости с БД
export const walletNewSchema = new mongoose.Schema({
  currency: mongoose.Schema.Types.Mixed, // Mixed для поддержки разных типов
  amount: String,
  type: Number,
  name: String,
  exchange: Number,
  id: Number,
  api_key: String,
});

export const WalletNew = mongoose.model("walletNew", walletNewSchema);
