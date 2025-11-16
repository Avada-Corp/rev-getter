import { Request, Response } from "express";
import { BotSchema } from "../models/bot";
import { BotIdSchema } from "../models/botId";
import { WantedBots } from "../endpoints/actualization/helpers/getBotsByBalance";
import { PrivateCommissionSchema } from "../models/privateCommissions";

export interface WalletCreate {
  email: string;
  apiId: string;
  market: string | number;
  name: string;
  percent: string | null;
  abs_depo: string | null;
  isShort: boolean;
  coinName: string;
}

export enum BotStatus {
  Started = "Started",
  WaitStop = "WaitStop",
  WaitStart = "WaitStart",
  Stopped = "Stopped",
  // NeedCreate = "NeedCreate",
  // Creating = "Creating",
  NotFind = "NotFind",
  Unknown = "Unknown",
}

export interface UserApi {
  key: string | undefined;
  secret: string;
  name: string | undefined;
  market: string | undefined;
  id: string | undefined;
  status: null | BotStatus;
  startedBotLongCount: string;
  startedBotShortCount: string;
  botIds: BotIdSchema[];
}

export interface Query {
  key: string | null;
  secret: string | null;
  name: string | null;
  exchange: string | null;
  email: string | null;
  id: string | null;
}

interface Payment {
  readonly email: string;
  readonly status: boolean;
  readonly amount: number;
  readonly amountReserved: number;
  readonly refPaid: Array<{ email: string; amount: number }>;
}
export interface FullPayment extends Payment {
  readonly tgAccount: string;
  readonly tgUserName: string;
}

export interface RefPaid {
  email: string;
  amount: number;
  explanation: string;
}

interface ExplanationData {
  startBalance: number;
  endBalance: number;
  startPnl: number;
  endPnl: number;
  realizedPnl: number;
}
interface SceneData {
  sceneId: string;
  welcomeText: string;
  welcomeButtons: {
    text: string;
    targetSceneId: string;
    action?: string;
  }[];
  reminders: {
    timer: number;
    text: string;
    buttons: { text: string; action: string; url?: string }[];
  }[];
}

export interface PostApi {
  minDeposit: number;
  scenes: SceneData[];
  actualLeverage: number;
  explanationData: ExplanationData;
  commissionSum: number;
  freezePeriod: number;
  totalBalance: number;
  partnerType: "internal" | "external";
  totalCommissions: number;
  totalBalances: number;
  partnerUserEmail: string;
  commissionPercent?: number;
  selectedUserEmails?: string[];
  fixedPayment?: number;
  disableReferralProgram?: boolean;
  isRussian: boolean | null;
  isLong: boolean | null;
  transferStatus: boolean | null;
  key: string | null;
  message: string | null;
  orderId: string | null;
  filePath: string | null;
  isSilent: boolean | null;
  secret: string | null;
  name: string | null;
  exchange: string | null;
  email: string | null;
  chatId: string | null;
  apiId: string | null;
  apiIdArray?: string[] | null;
  apiKey: string | null;
  username: string | null;
  apiName: string | null;
  role: string | null;
  apiKeys: string[];
  market: string | null;
  percent: number | null;
  refPercent1: number | null;
  refPercent2: number | null;
  refPercent3: number | null;
  absolute: number | null;
  text: string[] | null;
  emailArray: Array<{ email: string; apiName: string; age: number }> | null;
  users?: string[];
  orders: any[];
  language: string | null;
  apiRevId: string | null;
  symbol: string | null;
  balance: number;
  commission: number;
  from: number;
  start: number;
  to: number;
  end: number;
  botSettings: BotSchema | null;
  botArray: BotSchema[];
  botsHaveToBe: WantedBots[];
  botsHaveToStop: string[];
  botsHaveToAdd: WantedBots[];
  createdBots: BotIdSchema[];
  refId: string | null;
  refInfo: { id: string | null; supportId: string | null };
  payment: Payment;
  amount: number;
  tgAccount?: string;
  tgUserName?: string;
  explanation: string;
  currency: string;
  coinName: string;
  network: string;
  newParentRef: string;
  refPaid: (RefPaid | null)[];
  commissionType: "monthly" | "weekly";
  page?: number;
  limit?: number;
  price?: number | string;
  side?: Side;
  leverage?: number | string;
  bots?: BulkStartBotsRequest[];
  canWorkOnCredit?: boolean;
  strategyId?: string;
  description?: string;
  nameEn?: string;
  descriptionEn?: string;
}

export type Side = "buy" | "sell";

export type RequestGetter = Request<{}, {}, {}, Query>;
export type RequestPost = Omit<Request, "body"> & { body: PostApi };
export type ResponseGetter = Response<ResponseInterface, Record<string, any>>;

export interface ResponseInterface {
  errors?: string[];
  messages?: string[];
  status: boolean;
  data?: string[] | string | null | any;
}

export interface DataResponse<T> {
  status: boolean;
  error?: string[];
  data?: T;
  message?: string[];
}
export interface Balance {
  total: number | null;
  pnl: number | null;
  retMsg?: string;
  type?: string;
  balanceResponse?: any | undefined;
}

export interface BullResponse<T> {
  status: boolean;
  data: T | null;
}

export interface WalletSize {
  percent: string | null;
  abs_depo: string | null;
}

export interface BotConfig {
  bot: BotSchema;
  wallet: WalletSize;
}

export interface BaseBotInfo {
  name: string;
  exchange: string;
  api_key: string;
  pair: string;
  wallet: string;
  leverage: number;
  algo: string;
}

export interface BotRecord {
  status: number;
  total_rb_comm_amount_usdt_coin: string;
  matrix: null;
  error: boolean;
  _total_comm_amount_btc_symbol: string;
  total_rb_comm_amount_btc: string;
  total_profit_usdt_coin: string;
  total_comm_amount_usdt_coin: string;
  total_profit_wo_comm: number;
  _total_rb_comm_amount_usdt_symbol: string;
  _total_rb_comm_amount_btc_symbol: string;
  depo_coin: string;
  total_rb_comm_amount_usdt: string;
  depo_currency: string;
  exchange: number;
  total_profit: number;
  state_txt: string;
  total_rb_comm_amount_btc_coin: string;
  date_created: Date;
  _total_profit_wo_comm_symbol: string;
  cycles_finished: number;
  first_order_indent: number;
  date_stopped: string;
  tags: any[];
  date_restarted: string;
  profit_coin: string;
  name: string;
  _total_profit_usdt_symbol: string;
  total_profit_usdt_wo_comm: number;
  total_profit_coin: string;
  total_profit_usdt: number;
  rate_cover: number;
  cycles_canceled: number;
  exit_error: null;
  pair: string;
  depo: number | string;
  notes: string;
  total_comm_amount_btc: number | string;
  cycles_total: number;
  _total_profit_symbol: string;
  total_comm_amount_usdt: number | string;
  dates: string;
  order_matrix: string;
  profit: number;
  simulate: boolean;
  state: number;
  _total_profit_usdt_wo_comm_symbol: string;
  _total_comm_amount_usdt_symbol: string;
  id: number;
  algo: string;
  total_comm_amount_btc_coin: string;
  _depo_symbol: string;
  cycles: string;
  wallet: string;
  depo_id: number;
}

export interface ApiWithCommissions {
  apiKey: string;
  privateCommission: PrivateCommissionSchema | null;
  apiBalance: number;
  userBalance: number;
  balanceForCommissions: number;
  countedCommission: number;
  apiName: string;
}

export enum CrmStatus {
  New = "New Client",
  Closed = "Closed",
  Applied = "Applied",
  Stopped = "Stopped",
  ApiAdded = "Api Added",
  ClientConnected = "Client Connected",
}
export interface ResponseData<T = unknown> {
  status: boolean;
  data?: T;
}

export interface WalletBalance {
  balance: number;
  debt: number;
  refBalance: number | null;
  refPotentialBalance: number | null;
  tgAccount?: string | null;
  tgUserName?: string | null;
  email: string | null;
}

interface PrivateCommission {
  percent?: number | null;
  absolute?: number | null;
}

export interface CommissionType {
  apiKey: string | null;
  privateCommission: PrivateCommission;
  apiBalance: number | null;
  userBalance: number | null;
  balanceForCommissions: number | null;
  countedCommission: number | null;
  apiName: string | null;
}

export interface ItemsCommissions {
  apiName: string;
  apiKey: string;
  apiPrivateCommission?: PrivateCommission;
  userEmail: string;
  userPrivateCommission?: PrivateCommission;
  userBalance: number;
  commissionPercentByBalance: number;
  refLevel1Email?: string;
  refLevel1Percent?: number;
  refLevel2Email?: string;
  refLevel2Percent?: number;
  refLevel3Email?: string;
  refLevel3Percent?: number;
}

export interface BalanceReport {
  email: string;
  totalBalance: number;
  username: string;
  apiName: string;
}

export interface CommissionUser {
  email: string;
  privateCommission: PrivateCommissionSchema;
  userBalance: number;
  balanceForCommissions: number;
  countedCommission: number;
}

export interface CommissionApi {
  email: string;
  apiName: string;
  privateCommission: PrivateCommission;
  apiBalance: number;
}

export interface ClosePositionRequest {
  apiRevId: string;
  symbol: string;
  positionAmt: number;
  entryPrice: number;
  markPrice: number;
  unRealizedProfit: number;
  liquidationPrice: number;
  leverage: number;
  marginType: string;
  positionSide: string;
  updateTime: number;
}

export interface GetterResponseInterface<T> {
  errors: string[];
  messages: string[];
  status: boolean;
  data: T;
}

export interface BulkStartBotsRequest {
  email: string;
  apiId: string;
}

export interface BulkStartBotsResponse {
  processedCount: number;
  totalCount: number;
}

export interface ApisReportWithTotalBalanceStart {
  resultForPeriod: number;
}

export interface WalletReport {
  startDate: number;
  endDate: number;
  email: string;
  apis: ApisReportWithTotalBalanceStart[];
  totalCommission: number;
}
