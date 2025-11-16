import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync, guardRequestSuperUserAsync } from "../../shared/guard";
import axios from "axios";
import { PARTNERS_URL } from "../../all-env";
import { generatePartnerToken } from "../helpers/tokenGenerate";

export async function getPartners(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  console.log("getPartners isValid: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const token = generatePartnerToken({ sub: "1", username: "test" });
  console.log("token: ", token);
  try {
    const response = await axios.get(PARTNERS_URL + "/admin/partners", {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("response.data: ", response.data);
    res.send(response.data);
  } catch (error: any) {
    console.error("Error in getPartners:", error?.response?.data || error.message);

    if (error?.response?.data) {
      res.send(error.response.data);
    } else {
      res.send({
        status: false,
        errors: ["Внутренняя ошибка сервера"],
      });
    }
  }
}
