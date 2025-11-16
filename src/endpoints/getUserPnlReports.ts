import { getQueryString, markets } from "../shared/helpers";
import { RequestGetter, RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User } from "../models/user";
import axios from "axios";
import { History, HistorySchema } from "../models/history";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import { API_URL, REPORTS_URL } from "../all-env";

interface ApisAggr {
  email: string;
  name: string;
  rev_id: string;
  _id: string;
  key: string;
  botIds: any[];
  market: string;
  isTransferHistoryAvailable: boolean;
}

export interface ReportData {
  start?: number | undefined;
  to?: number | undefined;
  transfers?: any;
  totalBalance?: number | undefined;
  pnl?: number | undefined;
  keyId?: string | undefined;
  report?: string | undefined;
  apiName: string;
  username: string | null;
  tgAccount: string | null;
  api: {
    rev_id: string;
    key: string;
    botIds: any[];
    market: string;
    email: string;
    isTransferHistoryAvailable: boolean;
  };
}

export async function getUserPnlReports(req: RequestPost, res: ResponseGetter) {
  const { from, to, email } = req.body;
  if (from == null || to == null) {
    res.send({ status: false, errors: ["No period received."] });
    return;
  }
  if (email == null) {
    const token = req.headers.authorization?.split(" ")[1] || "";
    const user = await axios.post(API_URL + "/auth/user/", { token }).then((d) => d.data);
    const { hasAdminAccess } = await import("../shared/roleHelpers");
    if (!hasAdminAccess(user)) {
      res.sendStatus(401);
      res.send({ status: false, errors: ["No permission"] });
      return;
    }
  }

  const reports = await axios.post(REPORTS_URL + "/getUserReport/", { from, to, email }).then((d) => d.data);

  res.send({
    status: reports.status,
    data: reports.data,
  });
}

export async function getUserPnlReportsNoDoubts(req: RequestPost, res: ResponseGetter) {
  const { from, to, email } = req.body;
  console.log("getUserPnlReports email: ", email, "to: ", to, "from: ", from);
  if (from == null || to == null || email == null) {
    res.send({ status: false, errors: ["No period received."] });
    return;
  }
  const reports = await axios
    .post(REPORTS_URL + "/getUserReport/", { from, to, email, isStartModify: false })
    .then((d) => d.data);

  res.send({
    status: reports.status,
    data: reports.data,
  });
}

export async function getUserPnlReportsByEmail(req: RequestPost, res: ResponseGetter) {
  const { from, to, email } = req.body;
  if (email == null || from == null || to == null) {
    res.send({ status: false, errors: ["No email or period received."] });
    return;
  }
  const reports = await axios.post(REPORTS_URL + "/getPnlReportsByEmail/", { email, from, to }).then((d) => d.data);
  res.send({
    status: reports.status,
    data: reports.data,
  });
}

export async function getUserPnlReportsNoDoubtsNikita(req: RequestPost, res: ResponseGetter) {
  const { from, to, email, apiId, apiIdArray } = req.body;

  // Округляем и приводим к числу значения from и to
  const processedFrom = Math.round(Number(from));
  const processedTo = Math.round(Number(to));

  console.log(
    "getUserPnlReports email: ",
    email,
    "to: ",
    processedTo,
    "from: ",
    processedFrom,
    "apiId: ",
    apiId,
    "apiIdArray: ",
    apiIdArray,
  );
  if (processedFrom == null || processedTo == null || email == null) {
    res.send({ status: false, errors: ["No period received."] });
    return;
  }
  const reports = await axios
    .post(REPORTS_URL + "/getUserReport/", { from: processedFrom, to: processedTo, email, isStartModify: false })
    .then((d) => d.data);

  console.log("reports: ", reports);
  let filteredApis;
  if (apiIdArray && Array.isArray(apiIdArray) && apiIdArray.length > 0) {
    filteredApis =
      reports.data?.apis.filter((api: any) => {
        console.log("api: ", api);
        return apiIdArray.includes(api.apiId);
      }) || [];
  } else {
    filteredApis = apiId === null ? [] : reports.data?.apis.filter((api: any) => api.apiId === apiId) || [];
  }

  res.send({
    status: reports.status,
    data: { ...reports.data, apis: filteredApis },
  });
}
