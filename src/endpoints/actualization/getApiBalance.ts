import { RequestPost, ResponseGetter, UserApi } from "../../shared/interfaces";
import { getBalanceByRevIdAsync } from "../helpers/getBalance";

export async function getApiBalance(req: RequestPost, res: ResponseGetter) {
  const { apiId } = req.body;
  if (apiId == null) {
    res.send({ status: false, data: null });
    return;
  }
  const balance = await getBalanceByRevIdAsync(apiId, "USDT", "");
  res.send({ status: true, data: balance });
}
