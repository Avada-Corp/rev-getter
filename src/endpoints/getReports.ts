import { getQueryString, markets } from "../shared/helpers";
import { RequestGetter, RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User } from "../models/user";
import axios from "axios";
import { History, HistorySchema } from "../models/history";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import { API_URL } from "../all-env";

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

export async function getReportsDataAsync(email: string | null, from: number, to: number): Promise<ReportData[]> {
  const selector = email == null ? {} : { email };
  const apis: ApisAggr[] = await User.aggregate([
    {
      $match: selector,
    },
    { $unwind: "$api" },
    {
      $project: {
        email: "$email",
        name: "$api.name",
        rev_id: "$api.rev_id",
        _id: "$api._id",
        key: "$api.key",
        botIds: "$api.botIds",
        market: "$api.market",
        isTransferHistoryAvailable: "$api.isTransferHistoryAvailable",
      },
    },
  ]);
  const reports: ReportData[] = [];
  const usernames: Array<UserName> = await getUserNamesAsync();
  const allApiReports: HistorySchema[] = await History.find({
    to: { $gte: from, $lte: to },
  }).lean();
  for (const api of apis) {
    const keyId = api._id?.valueOf() || null;
    const email: string | null = api.email;
    const { username = email, tgAccount = "" } = usernames.find((u) => u.email === email) || {};
    const apiReports = allApiReports.filter((a) => a.keyId === keyId);
    reports.push(
      ...apiReports.map((r) => ({
        ...r,
        apiName: api.name,
        username,
        tgAccount,
        api: {
          rev_id: api.rev_id,
          key: api.key,
          botIds: api.botIds,
          market: api.market,
          email,
          isTransferHistoryAvailable: api.isTransferHistoryAvailable,
        },
      })),
    );
  }
  return reports;
}

export async function getReports(req: RequestPost, res: ResponseGetter) {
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

  const reports: any[] = await getReportsDataAsync(email, from, to);

  res.send({
    status: !!reports,
    data: reports,
  });
}
