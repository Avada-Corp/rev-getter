import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { guardRequestAsync } from "../shared/guard";
import axios from "axios";
import { getRefAmount } from "./helpers/getRefAmount";
import { API_URL } from "../all-env";

export async function getReferrer(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getReferrer is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const { email, commission } = req.body;
    try {
      const { data } = await axios
        .post<{ data: [string, string, string] }>(API_URL + "/auth/getReferrer", { email })
        .then((d) => d.data);
      const result: {
        email: string;
        amount: number;
      }[] = [];
      for (const email of data) {
        const index = data.indexOf(email);
        if (email != null) {
          result.push({
            email: email,
            amount: await getRefAmount(email, commission, index),
          });
        }
      }
      res.send({ status: true, data: result });
    } catch (error) {
      console.error("get Referrer error: ", error);
      res.send({ status: false, data: error });
    }
  }
}

export async function getReferrersByEmail(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // const isValid = true;
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const { email } = req.body;
    try {
      const { data } = await axios
        .post<{ data: [string, string, string] }>(API_URL + "/auth/getReferrer", { email })
        .then((d) => d.data);
      res.send({ status: true, data });
    } catch (error) {
      console.error("get Referrer error: ", error);
      res.send({ status: false, data: error });
    }
  }
}

export async function getReferralsByEmail(req: RequestPost, res: ResponseGetter): Promise<void> {
  console.log("getReferralsByEmail: ", getReferralsByEmail);
  // const isValid = await guardRequestAsync(req);
  const isValid = true;
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const { email } = req.body;
    try {
      const { data } = await axios
        .post<{ data: [string, string, string] }>(API_URL + "/auth/getReferrals", { email })
        .then((d) => d.data);
      res.send({ status: true, data });
    } catch (error) {
      console.error("get Referrer error: ", error);
      res.send({ status: false, data: error });
    }
  }
}
