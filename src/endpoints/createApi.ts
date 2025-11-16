import { createApiAsync } from "../apiCreator/createApi";
import { addApiToUserAsync } from "../apiCreator/addApiToUser";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { sendMessage } from "../telegram";
import axios, { HttpStatusCode } from "axios";
import { crmService } from "../shared/crmService";
import { markets } from "./../shared/helpers";
import { DAILY_URL, REPORTS_URL } from "../all-env";
import { User } from "../models/user";

interface Balance {
  total: number | null;
  pnl: number | null;
  retMsg?: string;
  type?: string;
}

async function updateBalanceNewApiAsync(
  key: string,
): Promise<{ data: { isTransferChecked: boolean; balance: Balance | null; pnl: number | null } }> {
  return axios.get(DAILY_URL + "/single-api/checkApiByKey/" + key);
}

async function countBybitApiKeysAsync(): Promise<number> {
  try {
    const bybitVal = markets.find((m) => m.name === "Bybit")?.val;
    if (bybitVal == null) return 0;
    const result: Array<{ total: number }> = await User.aggregate([
      { $unwind: "$api" },
      { $match: { "api.market": bybitVal } },
      { $count: "total" },
    ]);
    return result?.[0]?.total ?? 0;
  } catch (e) {
    console.error("countBybitApiKeysAsync error", e);
    return 0;
  }
}

export async function createApi(req: RequestPost, res: ResponseGetter) {
  console.log("createApi req.body: ", req.body);
  const { key, secret, name, exchange, email } = req.body;
  if (key == null || secret == null || name == null || exchange == null || email == null) {
    res.send({ status: false, errors: ["No full info received"] });
    return;
  }
  const response = await createApiAsync({ name, exchange, key, secret, email });
  console.log("response: ", response);
  if (response.status === false && response.errors[0] === "Ключ уже существует") {
    const curApiId = (await User.findOne({ email }))?.api.find((a) => a.key === key)?.rev_id || null;
    if (curApiId != null) {
      res.send({ status: true, data: curApiId });
      return;
    }
    res.send({ status: false, errors: ["Создание апи ключа прошло неудачно"] });
    sendMessage(["Ключ уже существует но в нашей базе его нет", `email - ${email}`, `key - ${key}`]);
    console.log("Ключ уже существует но в нашей базе его нет", `email - ${email}`, `key - ${key}`);
    return;
  }
  const { apiId = null, errors } = response || {};
  if (apiId != null) {
    await addApiToUserAsync({ key, secret, name, exchange, email, apiId });
    const { balance } = (await updateBalanceNewApiAsync(key)).data;
    console.log("balance: ", balance);
    const bybitCount = await countBybitApiKeysAsync();
    try {
      const { status } = await crmService.updateLeadApiAdded(
        email,
        [markets.find((m) => m.val === exchange)?.name || ""],
        String(balance?.total || "Не удалось получить"),
      );
      console.info("updateLeadApiAdded: ", status);
    } catch (error: any) {
      console.error("crmService.updateLeadApiAdded error: ", error?.response?.data, error?.response?.status);
    }
    sendMessage([
      "New api added",
      `email - ${email}`,
      `name - ${name}`,
      `key - ${key}`,
      `secret - ${secret?.slice(0, 5)}...`,
      // `permission for transfers - ${isTransferChecked}`,
      `Initial balance: ${balance != null ? `${balance.total}` : "PROBLEM TO GET BALANCE."}`,
      `Initial pnl: ${balance != null ? `${balance.pnl}` : "PROBLEM TO GET PNL."}`,
    ]);
    // if (bybitCount % 10 === 9) {
    sendMessage([`Внимание!! Всего ключей Bybit в базе: ${bybitCount}`]);
    // }
    // if (!isTransferChecked) {
    //   res.status(HttpStatusCode.Forbidden).send({
    //     status: false,
    //     errors: ["Для верного расчёта комиссии необходимы разрешения на чтение истории трансферов"],
    //   });
    // } else {
    // TODO send all api data
    res.send({ status: true, messages: ["Api created successful"], data: apiId });
    // }
  } else {
    res.send({ status: false, errors: [...errors] });
  }
}
