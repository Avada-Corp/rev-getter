import { BalanceReport, CommissionApi, RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { guardRequestAsync } from "../shared/guard";
import { getReportsDataAsync, ReportData } from "./getReports";
import { CommissionSchema } from "../models/commission";

function getUserBalance(email: string, reports: BalanceReport[]): number {
  return reports.filter((r) => r.email === email).reduce((acc, { totalBalance = 0 }) => acc + totalBalance, 0);
}

async function getApiBalance(apiName: string, reports: BalanceReport[]): Promise<number> {
  return reports.filter((r) => r.apiName === apiName).reduce((acc, { totalBalance = 0 }) => acc + totalBalance, 0);
}

// Функция для получения keyId API из коллекции users
async function getApiKeyId(apiName: string): Promise<string | null> {
  try {
    const users = await User.find().lean();

    for (const user of users) {
      if (!user.api || !Array.isArray(user.api)) continue;

      const api = user.api.find((api) => api.name === apiName);
      if (api) {
        return api._id?.toString() ?? null;
      }
    }

    return null;
  } catch (error) {
    console.error("Error in getApiKeyId:", error);
    return null;
  }
}

function countCommission(balance: number, commissionValues: CommissionSchema[]): number {
  if (balance <= 0) return 0;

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

export async function getAllPrivateApiCommissionsValues(to = new Date().getTime()): Promise<CommissionApi[]> {
  try {
    // Получаем пользователей и отчеты параллельно
    const [users, userReports] = await Promise.all([User.find().lean(), getDailyUserReportsAsync(to)]);

    const apiPrivateCommissions: CommissionApi[] = [];
    for (const user of users) {
      if (!user.api || !Array.isArray(user.api)) continue;

      // Filter and map APIs with non-empty privateCommission
      for (const api of user.api) {
        if (api.privateCommission) {
          // Получаем баланс API из отчетов
          const balance = await getApiBalance(api.name ?? "", userReports);

          apiPrivateCommissions.push({
            email: user.email ?? "",
            apiName: api.name ?? "",
            privateCommission: {
              percent: api.privateCommission.percent ?? null,
              absolute: api.privateCommission.absolute ?? null,
            },
            apiBalance: balance, // Используем рассчитанный баланс вместо 0
          });
        }
      }
    }

    return apiPrivateCommissions;
  } catch (error) {
    console.error("Error in getAllPrivateApiCommissions:", error);
    return [];
  }
}

export async function getDailyUserReportsAsync(toDate: number): Promise<BalanceReport[]> {
  console.log("getDailyUserReportsAsync: ", new Date(toDate).toLocaleString());
  // берем середину дня дабы избежать проблем с временной зоной
  const date = new Date(toDate);
  date.setHours(0, 0, 0, 0);
  const timeCount = date.getTime();
  const HALF_DAY_MS = 12 * 60 * 60 * 1000;
  const endDate = new Date(timeCount + HALF_DAY_MS).getTime();
  console.log("endDate: ", new Date(endDate).toLocaleString());
  const startDate = new Date(timeCount - HALF_DAY_MS).getTime();
  console.log("startDate: ", new Date(startDate).toLocaleString());

  const reports: ReportData[] = await getReportsDataAsync(null, startDate, endDate);
  console.log("reports: ReportData[]: ", reports.length);
  return reports.map(({ api: { email }, totalBalance, username, apiName }) => ({
    email,
    totalBalance: totalBalance ?? 0,
    username: username ?? "",
    apiName,
  }));
}

export async function getAllApiCommissions(req: RequestPost, res: ResponseGetter): Promise<void> {
  const to = Number(req.params.toDate) || new Date().getTime();
  const values = await getAllPrivateApiCommissionsValues(to);
  res.send({
    status: true,
    data: values,
  });
}
