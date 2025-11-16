import axios from "axios";
import { Balance, DataResponse, RequestPost, ResponseGetter, Side } from "../../shared/interfaces";
import { REPORTS_URL, PAYMENT_URL } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";

export async function cancelOrder(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("cancelOrder is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { apiRevId, symbol, price, side, amount, leverage, orderId } = req.body;
  const data = await axios.post(REPORTS_URL + "/cancelOrder/", {
    apiRevId,
    symbol,
    price,
    side,
    amount,
    leverage,
    orderId,
  });
  console.log("data: ", data.data);
  const status = data.data.status;
  const message = data.data.message;
  console.log("{ status, messages: [message] }: ", { status, messages: [message] });
  res.send({ status, messages: [message] });
}
