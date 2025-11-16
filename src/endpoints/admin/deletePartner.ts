import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync, guardRequestSuperUserAsync } from "../../shared/guard";
import axios from "axios";
import { PARTNERS_URL } from "../../all-env";
import { generatePartnerToken } from "../helpers/tokenGenerate";

export async function deletePartner(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  console.log("deletePartner isValid: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const partnerId = req.params.id;
  console.log("partnerId: ", partnerId);
  if (!partnerId) {
    res.send({
      status: false,
      errors: ["ID партнера не указан"],
    });
    return;
  }

  try {
    const token = generatePartnerToken({ sub: "1", username: "test" });
    console.log("token: ", token);
    console.log("req.body: ", req.body);

    const response = await axios.delete(PARTNERS_URL + `/admin/partners/${partnerId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    res.send(response.data);
  } catch (error: any) {
    console.error("Error in deletePartner:", error?.response?.data || error.message);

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
