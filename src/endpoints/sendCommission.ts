import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { guardRequestAsync } from "../shared/guard";
import { PAYMENT_URL } from "../all-env";
import axios from "axios";

export async function sendCommission(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getUserRefPercents is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const { email, amount, tgAccount, tgUserName, explanation, refPaid, start, to, explanationData } = req.body;
    console.log("sendCommission: ", req.body);
    const url = PAYMENT_URL + "/payment/commission";
    try {
      const result = await axios
        .post(url, { email, amount, tgAccount, tgUserName, explanation, refPaid, start, to, explanationData })
        .then((d) => d.data);
      console.log("sendCommission result: ", result);
      res.status(200).send({
        status: result.status,
      });
    } catch (error) {
      console.error("sendCommission request error: ", error);
      res.status(500).send({
        status: false,
        messages: ["sendCommission error"],
        errors: ["server_error"],
      });
    }
  }
}
