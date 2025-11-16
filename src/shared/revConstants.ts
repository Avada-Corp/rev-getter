const revBotStatuses = [
  { status: 0, text: "Выключен" },
  { status: 1, text: "Запущен" },
];
const revBotStates = [
  { state: 0, text: "Нормальное ()" },
  { state: 1, text: "Ожидает выключения ()" },
  { state: 2, text: "Ожидает запуска ()" },
];

export enum RevBotStatuses {
  Stopped = 0,
  Started = 1,
}

export enum RevBotStates {
  Normal = 0,
  WaitForStop = 1,
  WaitForStart = 2,
}
// const markets = {
//   Binance: "5",
//   "Binance Futures USDT-M": "29",
// };
export const markets = {
  29: "Binance",
  37: "Bitget",
  42: "Bybit",
  43: "Huobi",
  33: "OKX",
};
