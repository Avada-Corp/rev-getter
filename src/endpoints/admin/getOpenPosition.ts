import axios from "axios";
import { Balance, DataResponse, RequestPost, ResponseGetter } from "../../shared/interfaces";
import { REPORTS_URL, PAYMENT_URL } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";

export async function getOpenPositionByApi(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  console.info("getOpenPositionByApi is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { apiId } = req.body;
  console.log("apiId: ", apiId);
  try {
    const data = await axios.post(REPORTS_URL + "/getOpenPositionByApi/" + apiId);
    res.send({ status: true, data: data.data });
  } catch (error: any) {
    console.error("Error in getOpenPositionByApi: ", error.response.data);
    res.send({ status: false, errors: ["Error in getOpenPositionByApi"] });
  }
}
