import { RequestPost, ResponseGetter, RefPaid } from "../shared/interfaces";
import { guardRequestAsync } from "../shared/guard";
import { PAYMENT_URL, PARTNERS_URL, IS_MAIN_SERVER, API_URL } from "../all-env";
import axios from "axios";
import { generatePartnerToken } from "./helpers/tokenGenerate";
import { sendMessage } from "../telegram";
import { Commission } from "../models/commission";
import { User } from "../models/user";

interface CommissionReportRequest {
  email: string;
  totalCommissions: number;
  from: number;
  to: number;
  totalBalances: number;
}

interface PartnersCommissionResponse {
  status: boolean;
  data: {
    calculatedCommission: number;
    email: string;
  };
  errors?: string[];
}

// Функция для получения рефералов и расчета реферальных комиссий
async function getReferralCommissions(email: string, commissionAmount: number): Promise<RefPaid[]> {
  try {
    // Получаем рефералов 1-3 уровня
    const { data: referrers } = await axios.post<{ data: [string, string, string] }>(`${API_URL}/auth/getReferrer`, {
      email,
    });

    const refPaid: RefPaid[] = [];

    // Обрабатываем каждый уровень рефералов
    for (let i = 0; i < referrers.data.length; i++) {
      const referrerEmail = referrers.data[i];
      if (referrerEmail && referrerEmail !== email) {
        // Получаем настройки реферальных процентов для реферера
        const referrerUser = await User.findOne({ email: referrerEmail }).lean();
        const refLevels = referrerUser?.refLevels || { refPercent1: 20, refPercent2: 7, refPercent3: 3 };

        // Определяем процент для текущего уровня
        let refPercent = 0;
        if (i === 0) refPercent = refLevels.refPercent1 || 20;
        else if (i === 1) refPercent = refLevels.refPercent2 || 7;
        else if (i === 2) refPercent = refLevels.refPercent3 || 3;

        // Рассчитываем сумму реферальной комиссии
        const refAmount = (refPercent * commissionAmount) / 100;

        if (refAmount > 0) {
          refPaid.push({
            email: referrerEmail,
            amount: refAmount,
            explanation: `Реферальная комиссия ${i + 1} уровня за комиссию партнера ${email}`,
          });
        }
      }
    }

    return refPaid;
  } catch (error) {
    console.error("Error getting referral commissions:", error);
    return [];
  }
}

export async function sendCommissionReport(req: RequestPost, res: ResponseGetter): Promise<void> {
  console.log("sendCommissionReport: ");
  // const isValid = await guardRequestAsync(req);
  const isValid = true;
  if (!isValid || IS_MAIN_SERVER != "true") {
    res.send({
      status: false,
      errors: ["Not valid request"],
    });
    return;
  }

  const { email, totalCommissions, from, to, totalBalances } = req.body as CommissionReportRequest;
  console.log("sendCommissionReport req.body: ", req.body);
  console.log("totalCommissions: ", totalCommissions);
  console.log("totalCommissions: ", Number((totalCommissions / 100).toFixed(2)));
  console.log("email: ", email);
  console.log("from: ", from);
  console.log("to: ", to);
  console.log("totalBalances: ", totalBalances);
  const message = `Получен отчет о комиссиях партнера ${email} за период ${new Date(from).toISOString()} - ${new Date(
    to,
  ).toISOString()}. Сумма комиссии: ${Number((totalCommissions / 100).toFixed(2))}, баланс: ${Number(
    (totalBalances / 100).toFixed(2),
  )}`;
  console.log("message: ", message);
  sendMessage(message);
  console.log("AFTER SEND: ", email);
  // Валидация входных данных
  if (
    !email ||
    typeof totalCommissions !== "number" ||
    typeof from !== "number" ||
    typeof to !== "number" ||
    typeof totalBalances !== "number"
  ) {
    res.send({
      status: false,
      errors: ["Invalid request parameters"],
    });
    return;
  }

  try {
    // Генерируем токен для partners сервиса
    const token = generatePartnerToken({ sub: "1", username: "test" });
    const commissions = await Commission.find();
    // Отправляем запрос на partners сервис для расчета комиссии
    const partnersResponse = await axios.post<PartnersCommissionResponse>(
      `${PARTNERS_URL}/admin/partners/commission-report`,
      {
        email,
        commissionSum: totalCommissions,
        totalBalance: totalBalances,
        commissions,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      },
    );

    console.log("partnersResponse: ", partnersResponse.data);
    if (!partnersResponse.data.status || !partnersResponse.data.data?.calculatedCommission) {
      res.send({
        status: false,
        errors: partnersResponse.data.errors || ["Failed to calculate commission"],
      });
      return;
    }

    sendMessage(
      `Рассчитана сумма комиссии партнера ${email} за период ${new Date(from).toISOString()} - ${new Date(
        to,
      ).toISOString()}: ${partnersResponse.data.data.calculatedCommission}`,
    );

    const calculatedCommission = partnersResponse.data.data.calculatedCommission;

    // Получаем реферальные комиссии
    const refPaid = await getReferralCommissions(email, calculatedCommission);
    console.log("Referral commissions calculated:", refPaid);

    // Отправляем данные на payments сервис
    const paymentResponse = await axios.post(`${PAYMENT_URL}/payment/partner-commission`, {
      email,
      amount: calculatedCommission,
      explanation: `Partner commission for period ${new Date(from).toISOString()} - ${new Date(to).toISOString()}`,
      from,
      to,
      refPaid, // Добавляем реферальные комиссии
    });

    if (paymentResponse.data.status) {
      sendMessage(
        `Комиссия начислена партнеру на кошелек ${email} за период ${new Date(from).toISOString()} - ${new Date(
          to,
        ).toISOString()}: ${partnersResponse.data.data.calculatedCommission}`,
      );

      // Отправляем сообщение о реферальных комиссиях если они есть
      if (refPaid.length > 0) {
        const refMessage = `Реферальные комиссии за комиссию партнера ${email}: ${refPaid
          .map((ref) => `${ref.email}: ${ref.amount}`)
          .join(", ")}`;
        sendMessage(refMessage);
      }

      res.send({
        status: true,
        data: {
          commissionAmount: calculatedCommission,
          paymentStatus: "success",
          refPaid,
        },
      });
    } else {
      res.send({
        status: false,
        errors: ["Failed to process payment"],
      });
    }
  } catch (error: any) {
    console.error("Error in sendCommissionReport:", error?.response?.data || error.message);

    if (error?.response?.data) {
      res.send(error.response.data);
    } else {
      res.send({
        status: false,
        errors: ["Internal server error"],
      });
    }
  }
}
