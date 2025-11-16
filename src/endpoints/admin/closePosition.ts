import axios from "axios";
import { Balance, DataResponse, RequestPost, ResponseGetter, ClosePositionRequest } from "../../shared/interfaces";
import { REPORTS_URL, PAYMENT_URL } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";

export async function closePosition(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  console.info("closePosition is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const positionData = req.body as unknown as ClosePositionRequest;
  console.log("positionData: ", positionData);
  const data = await axios.post(REPORTS_URL + "/closePosition/", positionData);
  console.log("data: ", data.data);
  const status = data.data.status;
  const message = data.data.message;
  console.log("{ status, messages: [message] }: ", { status, messages: [message] });
  res.send({ status, messages: [message] });
}
