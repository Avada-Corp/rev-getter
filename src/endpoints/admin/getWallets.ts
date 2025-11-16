import axios from "axios";
import { RequestPost, ResponseGetter } from "./../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { PAYMENT_URL } from "../../all-env";

export async function getWallets(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  console.log("getWallets isValid: ", true);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const url = `${PAYMENT_URL}/payment/all-balances`;
  const data = await axios.get(url).then((d) => d.data);
  const result = {
    status: true,
    data: data.data
      .filter((a) => a.transactions.length > 0)
      .map((a) => ({
        ...a,
        transactions: [],
      })),
  };
  console.log("result getWallets length: ", Buffer.byteLength(JSON.stringify(result)));
  res.status(200).send(result);
}
