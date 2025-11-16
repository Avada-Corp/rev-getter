import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { hasAdminAccess } from "../../shared/roleHelpers";
import { API_URL, IS_WEEKLY_REPORTS_BY_DEFAULT, PAYMENT_URL, TG_URL } from "../../all-env";
import axios from "axios";
import { User } from "../../models/user";
import { getUserNamesAsync } from "../../shared/getUserNameByEmail";
import { sendMessage, sendPersonalMessageToUser } from "../../telegram";
import { timeout } from "../../shared/helpers";

interface NegativeBalanceUser {
  email: string;
  accountBalance: number;
}

export async function sendNegativeBalancesDataToUser(req: RequestPost, res: ResponseGetter) {
  try {
    // Проверка аутентификации
    const token = req.headers.authorization?.split(" ")[1] || "";
    if (!token) {
      res.status(401).send({ status: false, errors: ["No token provided"] });
      return;
    }

    // Получение данных пользователя для проверки доступа
    const userResponse = await axios.post(API_URL + "/auth/user/", { token });
    const user = userResponse.data;

    if (!hasAdminAccess(user)) {
      res.status(401).send({ status: false, errors: ["No permission"] });
      return;
    }

    // Получение параметра периода из URL
    const { period } = req.params;
    if (!period || !["weekly", "monthly"].includes(period)) {
      res.status(400).send({ status: false, errors: ["Invalid period. Use 'weekly' or 'monthly'"] });
      return;
    }
    const defaultPeriod = IS_WEEKLY_REPORTS_BY_DEFAULT ? "weekly" : "monthly";
    const usersWithSamePeriod = await User.find({
      $or: [
        { commissionType: period },
        {
          commissionType: { $in: [null, ""] },
          $expr: { $eq: [period, defaultPeriod] },
        },
      ],
    }).lean();
    // Делаем запрос к платежному сервису для получения пользователей с негативным балансом
    const paymentResponse: {
      errors?: string[];
      status: boolean;
      data?: Array<{
        email: string;
        accountBalance: number;
      }>;
    } = await axios.get(`${PAYMENT_URL}/payment/negative-balances`).then((d) => d.data);

    if (!paymentResponse.status) {
      console.error("Ошибка при получении данных от платежного сервиса:", paymentResponse.errors);
      res.status(500).send({
        status: false,
        errors: ["Failed to get negative balances from payment service", ...(paymentResponse.errors || [])],
      });
      return;
    }

    const negativeBalanceUsers: NegativeBalanceUser[] = paymentResponse.data || [];

    const negativePeriodUsers = negativeBalanceUsers.filter((user) =>
      usersWithSamePeriod.some((userWithPeriod) => userWithPeriod.email === user.email),
    );

    const emptyUsers = negativeBalanceUsers.filter(
      (user) => !usersWithSamePeriod.some((userWithPeriod) => userWithPeriod.email === user.email),
    );

    // Проверим, какие пользователи не попадают в условия
    const usersWithOtherCommissionTypes = await User.find({
      email: { $in: emptyUsers.map((u) => u.email) },
    }).lean();

    console.log(
      "Users with other commissionTypes: ",
      usersWithOtherCommissionTypes.map((u) => ({
        email: u.email,
        commissionType: u.commissionType,
      })),
    );

    // Проверим пользователей с негативным балансом, которых нет в БД
    const allUsersEmails = await User.distinct("email");
    const usersNotInDb = negativeBalanceUsers.filter((user) => !allUsersEmails.includes(user.email));
    console.log("usersNotInDb: ", usersNotInDb);

    const userNames = await getUserNamesAsync();
    const userNamesMap = new Map(userNames.map((user) => [user.email, user]));
    const usersForSend = negativePeriodUsers.map((user) => {
      const userName = userNamesMap.get(user.email);
      return {
        accountBalance: user.accountBalance,
        tgUserName: userName?.tgAccount,
      };
    });

    const url = TG_URL + `/bot/send-negative-balance-message`;
    // Отправляем данные пользователю
    for (const user of usersForSend) {
      const status = await axios.post(url, {
        chatId: user.tgUserName,
        balance: user.accountBalance,
      });
      console.log("status: ", user, status.data);
      await timeout(1000);
    }

    await sendMessage([
      `Отправлены сообщения пользователям с негативным балансом с периодом ${period} в количестве ${usersForSend.length}`,
    ]);

    res.send({
      status: true,
      data: {
        message: `Found ${negativePeriodUsers.length} users with negative balances for ${period} period`,
        period,
        negativeBalancesCount: negativePeriodUsers.length,
        data: negativePeriodUsers,
      },
    });
  } catch (error: any) {
    console.error("Error in sendNegativeBalancesDataToUser:", error);
    res.status(500).send({
      status: false,
      errors: ["Internal server error"],
    });
  }
}
