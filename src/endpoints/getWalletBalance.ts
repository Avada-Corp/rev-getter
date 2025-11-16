import { RequestPost, ResponseGetter } from "../shared/interfaces";
import axios from "axios";
import { PAYMENT_URL } from "../all-env";
import { response } from "express";

export async function getWalletBalanceAsync(email: string) {
  const url = PAYMENT_URL + `/payment/balance/${email}`;
  const result = await axios.get(url).then((d) => d.data);
  return result;
}

export async function getWalletBalance(req: RequestPost, res: ResponseGetter) {
  const { email } = req.body;
  console.log("getWalletBalance email: ", email);
  if (email == null) {
    res.sendStatus(401);
    res.send({ status: false, errors: ["No email"] });
    return;
  }

  try {
    const result = await getWalletBalanceAsync(email);
    console.log("result: ", result);
    res.send({
      status: result.status,
      data: result.data,
      errors: result.errors,
    });
  } catch (error) {
    // @ts-ignore
    console.error("error: ", error.response.data.errors);
    res.send({
      status: false,
      errors: ["Error"],
    });
  }
}
