import { ResponseGetter } from "../shared/interfaces";

import { RequestPost } from "../shared/interfaces";
import axios from "axios";
import { CRM_URL, PAYMENT_URL } from "../all-env";
import { sendMessageToUserFromMainBot } from "../telegram";
import { guardRequestAsync } from "../shared/guard";
import { Request } from "express";

export type PaymentStatus =
  | "confirm_check"
  | "paid"
  | "paid_over"
  | "fail"
  | "wrong_amount"
  | "cancel"
  | "system_fail"
  | "refund_process"
  | "refund_fail"
  | "refund_paid";

export interface ConvertInfo {
  to_currency: string; // Код валюты, в которую будет конвертирован платеж
  commission: number; // Комиссия за конвертацию
  rate: number; // Коэффициент конверсии
  amount: number; // Сумма конвертации в to_currency (merchant_amount * rate)
}

export interface HeleketPaymentWebhook {
  type: string; // кошелек / платеж
  uuid: string;
  order_id: string | number;
  amount: number;
  payment_amount: number;
  payment_amount_usd: number;
  merchant_amount: number;
  commission: number;
  is_final: boolean;
  status: PaymentStatus;
  from?: string; // может отсутствовать
  wallet_address_uuid: string;
  network: string;
  currency: string;
  payer_currency: string;
  additional_data?: string; // может отсутствовать
  convert?: ConvertInfo; // может отсутствовать если конвертация не включена
  txid?: string; // может отсутствовать при p2p платежах или ошибках
  sign: string;
}

// Webhook request - не проходит стандартную авторизацию через guardRequestAsync
export async function addWalletPayment(req: { body: HeleketPaymentWebhook } & Request, res: ResponseGetter) {
  // TODO: Добавить проверку подписи webhook'а через req.body.sign
  console.info("addWalletPayment webhook received");

  try {
    console.log("addWalletPayment req: ", req.body);
    const url = PAYMENT_URL + "/payment/transaction";
    try {
      const result = await axios.post(url, req.body).then((d) => d.data);
      res.send({
        status: result.status,
      });
    } catch (error) {
      // @ts-ignore
      console.error("error: ", error.response.data.errors);
    }
  } catch (error) {
    console.log("addWalletPayment error: ", error);
    res.status(200).send({
      status: true,
    });
  }
}
