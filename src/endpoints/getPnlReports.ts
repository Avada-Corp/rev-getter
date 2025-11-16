import { getQueryString, markets } from "../shared/helpers";
import { RequestGetter, RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User } from "../models/user";
import axios from "axios";
import { History } from "../models/history";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import { HistoryPnl } from "../models/historyPnl";
import { API_URL } from "../all-env";

async function getReportsDataAsync(email: string | null, from: number, to: number): Promise<any[]> {
  const selector = email == null ? {} : { email };
  const apis = await User.aggregate([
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
  const reports: any[] = [];
  const usernames: Array<UserName> = await getUserNamesAsync();
  const allApiPnlReports = await HistoryPnl.find({
    to: { $gte: from, $lte: to },
  }).lean();
  const allApiReports = await History.find({
    to: { $gte: from, $lte: to },
  }).lean();
  for (const api of apis) {
    const keyId = api._id?.valueOf() || null;
    const email: string | null = api.email;
    const { username = email, tgAccount = "" } = usernames.find((u) => u.email === email) || {};
    const apiReports = allApiPnlReports.filter((a) => a.keyId === keyId);
    reports.push(
      ...apiReports.map((r) => {
        const nonPnlDbInfo = allApiReports.find((n) => n.keyId === keyId && n.to === r.to);
        return {
          ...r,
          apiName: api.name,
          username,
          tgAccount,
          transfers: nonPnlDbInfo?.transfers,
          totalBalance: nonPnlDbInfo?.totalBalance,
          api: {
            rev_id: api.rev_id,
            key: api.key,
            botIds: api.botIds,
            market: api.market,
            email,
            isTransferHistoryAvailable: api.isTransferHistoryAvailable,
          },
        };
      }),
    );
  }
  return reports;
}

export async function getPnlReports(req: RequestPost, res: ResponseGetter) {
  const { from, to, email } = req.body;
  if (from == null || to == null) {
    res.send({ status: false, errors: ["No period received"] });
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
