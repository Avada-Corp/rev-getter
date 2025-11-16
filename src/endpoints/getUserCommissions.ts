import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { guardRequestAsync } from "../shared/guard";
import { getReportsDataAsync } from "./getReports";
import { Commission, CommissionSchema } from "../models/commission";
import { PrivateCommissionSchema } from "../models/privateCommissions";
import { IS_WEEKLY_REPORTS_BY_DEFAULT } from "../all-env";
import { getUserNamesAsync, UserName } from "../shared/getUserNameByEmail";

interface BalanceReport {
  email: string;
  totalBalance: number;
  username: string;
}

interface CommissionUser {
  email: string;
  privateCommission: PrivateCommissionSchema;
  userBalance: number;
  balanceForCommissions: number;
  countedCommission: number;
}

export async function getLastDayReportsAsync(): Promise<any[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  return getReportsDataAsync(null, yesterday.getTime(), today.getTime());
}

function getUserBalance(email: string, reports: BalanceReport[]): number {
  return reports
    .filter((r) => r.email === email)
    .reduce((acc, val) => {
      return (acc += val.totalBalance || 0);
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

export async function getUsersCommissions(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getUsersCommissions is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const users = await User.find().lean();
    const userReports: BalanceReport[] = (await getLastDayReportsAsync()).map((r) => ({
      email: r.api.email,
      totalBalance: r.totalBalance,
      username: r.username,
    }));
    const commissionValues = await Commission.find();

    const usersWithCommissions: CommissionUser[] = users.map((user) => {
      const balance = getUserBalance(user.email || "", userReports);
      const countedCommission = countCommission(balance, commissionValues);
      return {
        email: user.email || "",
        privateCommission: user.privateCommission || {},
        userBalance: balance,
        balanceForCommissions: balance,
        countedCommission,
      };
    });
    res.send({
      status: true,
      data: usersWithCommissions,
    });
  }
}

export async function getUsersCommissionsByType(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getUsersCommissionsByType is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const users = await User.find().lean();
    const usernames: Array<UserName> = await getUserNamesAsync();

    const usersWithCommissions: Array<{
      email: string;
      username: string;
      commissionType: string;
    }> = users.map((u) => {
      const { username = u.email } = usernames.find((un) => un.email === u.email) || {};
      return {
        email: u.email || "",
        username: username || "",
        commissionType: u.commissionType || (IS_WEEKLY_REPORTS_BY_DEFAULT ? "weekly" : "monthly"),
      };
    });
    res.send({
      status: true,
      data: usersWithCommissions,
    });
  }
}
