import axios from "axios";
import { queue } from "./queue";
import { Balance, DataResponse, RequestPost, ResponseGetter } from "../../shared/interfaces";
import { REPORTS_URL } from "../../all-env";

// export async function getAllBalancesAsync(apiId: string, userEmail: string): Promise<Record<string, string>> {
//   const res = await queue.addQueueAsync({
//     settings: {
//       extra: {},
//       action: "wallets.getBalances",
//       lang: "ru",
//       version: "1.0.0",
//       data: { record: { apikey: apiId } },
//       build_timestamp: BUILD_TIMESTAMP,
//     },
//     textRes: "При получении всех балансов",
//     userEmail,
//   });
//   const balances = res.data?.balances || {};
//   return balances;
// }

export async function getBalanceByRevIdAsync(apiId: string, coin: string, userEmail: string): Promise<number | null> {
  try {
    const balance = (await axios.get<DataResponse<Balance>>(REPORTS_URL + "/checkBalance/" + apiId)).data;
    console.log("getBalanceByRevIdAsync balance: ", apiId, balance);
    const total = balance.data?.total ?? null;
    const pnl = balance.data?.pnl ?? null;
    const avalBalance = total != null && pnl != null ? Number(total) + Number(pnl) : null;
    return avalBalance;
  } catch (error) {
    console.error("getBalanceAsync Error: ", error);
    return null;
  }
}

export async function getComplexBalanceInfoByRevIdAsync(req: RequestPost, res: ResponseGetter): Promise<void> {
  const { apiId } = req.body;
  if (apiId == null) {
    res.send({ status: false, data: null });
    return;
  }
  try {
    const balance = (await axios.get<DataResponse<Balance>>(REPORTS_URL + "/checkBalance/" + apiId)).data;
    console.log("getComplexBalanceInfoByRevIdAsync balance: ", apiId, balance);
    const totalBalance = balance.data?.total ?? null;
    const pnl = balance.data?.pnl ?? null;
    const avalBalance = totalBalance != null && pnl != null ? Number(totalBalance) + Number(pnl) : null;
    res.send({ status: true, data: { avalBalance, totalBalance, pnl } });
  } catch (error) {
    console.error("getBalanceAsync Error: ", error);
    res.send({ status: false, data: null });
  }
}
