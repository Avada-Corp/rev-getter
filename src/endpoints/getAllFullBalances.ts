import { RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { guardRequestAsync } from "../shared/guard";
import axios from "axios";
import { PAYMENT_URL } from "../all-env";

export async function getAllFullBalances(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("getAllFullBalances is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const url = PAYMENT_URL + "/payment/allFullBalances";
  const result = await axios.get(url).then((d) => d.data);
  res.send({
    status: result?.data != null,
    data: result?.data || [],
  });
}
