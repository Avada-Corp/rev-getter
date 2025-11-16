import { ResponseGetter } from "../shared/interfaces";

import { PAYMENT_URL } from "../all-env";
import { RequestPost } from "../shared/interfaces";
import axios from "axios";

export async function getLastCommissions(req: RequestPost, res: ResponseGetter) {
  const url = PAYMENT_URL + "/payment/all-last-commissions/";
  const data = await axios.get(url).then((d) => d.data);
  res.send({
    status: true,
    data: data.data,
  });
}

export async function getLastUserCommission(req: RequestPost, res: ResponseGetter) {
  const { email } = req.params;
  const url = PAYMENT_URL + "/payment/last-user-commissions/" + email;
  const data = await axios.get(url).then((d) => d.data);
  const result = {
    status: data.status,
    data: data.data,
  };
  console.log("result: ", result);
  res.send(result);
}
