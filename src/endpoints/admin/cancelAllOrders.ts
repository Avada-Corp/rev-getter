import axios from "axios";
import { Balance, DataResponse, RequestPost, ResponseGetter } from "../../shared/interfaces";
import { REPORTS_URL, PAYMENT_URL } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";

export async function cancelAllOrders(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("cancelAllOrders is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { apiRevId, orders } = req.body;
  const data = await axios.post(REPORTS_URL + "/cancelAllOrders/", { apiRevId, orders });
  console.log("data: ", data.data);
  const status = data.data.status;
  const message = data.data.message;
  console.log("{ status, messages: [message] }: ", { status, messages: [message] });
  res.send({ status, messages: [message] });
}
