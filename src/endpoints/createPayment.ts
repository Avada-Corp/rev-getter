import { FullPayment, RequestPost, ResponseGetter } from "../shared/interfaces";
import { guardRequestAsync } from "../shared/guard";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import axios from "axios";
import { PAYMENT_URL } from "../all-env";

export async function createPayment(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("createPayment is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const { payment } = req.body;
    const usernames: UserName[] = await getUserNamesAsync();
    const { tgAccount, username } = usernames.find((u) => u.email === payment.email) || {};
    const fullPayment: FullPayment = { ...payment, tgAccount: tgAccount || "", tgUserName: username || "" };
    const url = PAYMENT_URL + "/payment/transaction";
    try {
      const result = await axios.post(url, fullPayment).then((d) => d.data);
      // TODO send correct statuses
    } catch (error) {
      // @ts-ignore
      console.error("error: ", error.response.data.errors);
    }
    res.send({ status: false });
    // res.send({ status: result.status });
  }
}
