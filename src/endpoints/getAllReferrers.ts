import axios from "axios";
import { User } from "../models/user";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { API_URL } from "../all-env";

export async function getAllReferrers(req: RequestPost, res: ResponseGetter) {
  console.log("getAllReferrers: ");
  const result = await axios
    .get<
      {
        userEmail: string;
        refId: {
          firstLevel: { email: string; tgUserName: string; tgAccount: string };
          secondLevel: { email: string; tgUserName: string; tgAccount: string };
          thirdLevel: { email: string; tgUserName: string; tgAccount: string };
        };
        supportRefId: string;
      }[]
    >(API_URL + "/auth/getAllReferrers/")
    .then((d) => d.data);
  res.send({
    status: result != null,
    data: result || [],
  });
}

export async function getUserReferrers(req: RequestPost, res: ResponseGetter) {
  const email = req.params.email;
  if (email == null) {
    res.send({ status: false, errors: ["No email received"] });
    return;
  }
  const result = await axios
    .get<
      {
        userEmail: string;
        refId: {
          firstLevel: { email: string; tgUserName: string; tgAccount: string };
          secondLevel: { email: string; tgUserName: string; tgAccount: string };
          thirdLevel: { email: string; tgUserName: string; tgAccount: string };
        };
        supportRefId: string;
      }[]
    >(API_URL + "/auth/getUserReferrers/" + email)
    .then((d) => d.data);
  res.send({
    status: result != null,
    data: result || [],
  });
}
