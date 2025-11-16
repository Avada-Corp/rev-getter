import axios from "axios";
import { Balance, DataResponse, RequestPost, ResponseGetter } from "../../shared/interfaces";
import { REPORTS_URL, PAYMENT_URL } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";

export async function getLastReportCommissions(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("updateBotsDbByApiAsync is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  try {
    const url = PAYMENT_URL + "/payment/getLastReportCommissions";
    console.log("url: ", url);
    const reports = (await axios.get<DataResponse<Balance>>(url)).data;
    console.log("reports: ", reports);
    res.send({
      // @ts-ignore
      status: reports.status,
      data: reports.data,
    });
  } catch (error) {
    console.error("getLastReportCommissions Error: ", error);
    res.send({
      status: false,
    });
  }
}
