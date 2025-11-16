import { ApiWithCommissions, RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { guardRequestAsync } from "../shared/guard";
import { getReportsDataAsync } from "./getReports";
import { Commission, CommissionSchema } from "../models/commission";

interface BalanceReport {
  email: string;
  totalBalance: number;
  username: string;
  apiKey: string;
  apiName: string;
}

async function getLastDayReportsAsync(): Promise<any[]> {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  return getReportsDataAsync(null, yesterday.getTime(), today.getTime());
}

function getUserBalance(email: string, reports: BalanceReport[]): number {
  return reports
    .filter((r) => r.email === email)
    .reduce((acc, val) => {
      return (acc += val.totalBalance);
    }, 0);
}

function countCommission(balance: number, commissionValues: CommissionSchema[]) {
  let commission = 0;
  for (const { depo_min, depo_max, commission_percent } of commissionValues) {
    if (depo_min == null || depo_max == null || commission_percent == null || balance <= 0) {
      continue;
    }
    if (balance * 100 > depo_min && balance * 100 < depo_max) {
      commission = commission_percent;
      break;
    }
  }
  return commission;
}

export async function getSoloApiCommissions(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getSoloApiCommissions is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const { apiKey } = req.body;
    const userReports: BalanceReport[] = (await getLastDayReportsAsync()).map((r) => ({
      email: r.api.email,
      totalBalance: r.totalBalance,
      username: r.username,
      apiKey: r.api.key,
      apiName: r.apiName,
    }));
    const { totalBalance, email, apiName } = userReports.find((r) => r.apiKey === apiKey) || {};
    const balanceForCommissions = totalBalance || 0;
    const userBalance = getUserBalance(email || "", userReports);
    const commissionValues = await Commission.find();
    const countedCommission = countCommission(balanceForCommissions, commissionValues);
    const apiUser = await User.findOne({ "api.key": apiKey });
    const api = apiUser?.api?.find((a) => a.key === apiKey);
    const result = {
      apiKey,
      privateCommission: api?.privateCommission || apiUser?.privateCommission || {},
      apiBalance: totalBalance,
      userBalance,
      balanceForCommissions,
      countedCommission,
      apiName,
    };
    res.send({ status: true, data: result });
  }
}

export async function getApiCommissions(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getApiCommissions  is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const userReports: BalanceReport[] = (await getLastDayReportsAsync()).map((r) => ({
      email: r.api.email,
      totalBalance: r.totalBalance,
      username: r.username,
      apiKey: r.api.key,
      apiName: r.apiName,
    }));
    const apiUsers = await User.find().lean();
    const commissionValues = await Commission.find();
    const apiWithCommissions: ApiWithCommissions[] = userReports.map(({ apiKey, totalBalance, email, apiName }) => {
      const apiUser = apiUsers?.find((u) => u.api?.find((a) => a.key === apiKey) != null);
      const api = apiUser?.api?.find((a) => a.key === apiKey);
      const apiWithoutPersonalCommissions =
        apiUser?.api?.filter((a) => a.privateCommission?.absolute == null && a.privateCommission?.percent == null) ||
        [];
      const balanceForCommissions = apiWithoutPersonalCommissions.reduce((acc, val) => {
        const balanceApi = userReports.find((u) => u.apiKey === val.key)?.totalBalance || 0;
        return (acc += balanceApi);
      }, 0);
      const userBalance = getUserBalance(email || "", userReports);
      const countedCommission = countCommission(balanceForCommissions, commissionValues);
      return {
        apiKey,
        privateCommission: api?.privateCommission || {},
        apiBalance: totalBalance,
        userBalance,
        balanceForCommissions,
        countedCommission,
        apiName,
        email,
      };
    });

    res.send({
      status: true,
      data: apiWithCommissions,
    });
  }
}
