import { BalanceReport, CommissionUser, RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { guardRequestAsync } from "../shared/guard";
import { getReportsDataAsync } from "./getReports";
import { Commission, CommissionSchema } from "../models/commission";
import { getAllPrivateApiCommissionsValues, getDailyUserReportsAsync } from "./getAllApiCommissions";

function getUserBalance(email: string, reports: BalanceReport[]): number {
  return reports.filter((r) => r.email === email).reduce((acc, { totalBalance = 0 }) => acc + totalBalance, 0);
}

function countCommission(balance: number, commissionValues: CommissionSchema[]): number {
  if (balance < 1) {
    balance = 1;
  }

  const balanceInCents = balance * 100;

  const matchingCommission = commissionValues.find(
    ({ depo_min, depo_max, commission_percent }) =>
      depo_min != null &&
      depo_max != null &&
      commission_percent != null &&
      balanceInCents > depo_min &&
      balanceInCents < depo_max,
  );

  return matchingCommission?.commission_percent ?? 0;
}

export async function getAllUsersCommissions(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    const toDate = Number(req.params.toDate);
    const isValid = await guardRequestAsync(req);
    console.log("getAllUsersCommissions isValid: ", isValid);

    if (!isValid) {
      res.send({ status: false });
      return;
    }
    console.time("getAllUsersCommissions");
    const [users, userReports, commissionValues, apiCommissions] = await Promise.all([
      User.find().lean(),
      getDailyUserReportsAsync(toDate),
      Commission.find(),
      getAllPrivateApiCommissionsValues(),
    ]);
    console.timeEnd("getAllUsersCommissions");
    const usersWithCommissions: CommissionUser[] = users.map((user) => {
      const balance = getUserBalance(user.email ?? "", userReports);
      const userApis = apiCommissions.filter((api) => api.email === user.email);
      const balanceForCommissions = balance - userApis.reduce((acc, api) => acc + api.apiBalance, 0);
      return {
        email: user.email ?? "",
        privateCommission: user.privateCommission ?? {},
        userBalance: balance,
        balanceForCommissions,
        countedCommission: countCommission(balanceForCommissions, commissionValues),
      };
    });

    res.send({
      status: true,
      data: usersWithCommissions,
    });
  } catch (error) {
    console.error("Error in getAllUsersCommissions:", error);
    res.send({ status: false });
  }
}
