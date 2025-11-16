import axios from "axios";
import FormData from "form-data";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { TG_URL, PAYMENT_URL } from "../../all-env";
import { generateCommissionPdfBuffer } from "./generateCommissionPdf";
import { getUserNamesAsync } from "../../shared/getUserNameByEmail";
import { sendMessageToUserFromMainBot } from "../../telegram";
import { getWalletBalanceAsync } from "../getWalletBalance";

interface RequestBody {
  email: string;
}

interface CommissionTextResponse {
  success?: boolean;
  status?: boolean;
  data?: { text?: string } | string;
  text?: string;
  errors?: string[];
}

export async function sendWalletReportTemporary(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    console.log("sendWalletReportTemporary: начало обработки");

    const isValid = await guardRequestAsync(req);
    if (!isValid) {
      console.log("sendWalletReportTemporary: доступ запрещен - неавторизованный запрос");
      res.status(403).json({ status: false, errors: ["Unauthorized request"] });
      return;
    }

    const { email } = req.body as RequestBody;
    if (!email || typeof email !== "string") {
      res.status(400).json({ status: false, errors: ["Email is required and must be a valid string"] });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ status: false, errors: ["Invalid email format"] });
      return;
    }

    // Получаем последний расчет комиссий по email
    const lastReportData = await axios
      .get(`${PAYMENT_URL}/payment/getLastReportCommissionsByEmail/${email}`)
      .then((d) => d.data);
    console.log("sendWalletReportTemporary lastReportData:", lastReportData);

    const explanationText: string | undefined =
      (lastReportData && (lastReportData.data?.explanation || lastReportData.explanation)) || undefined;

    function extractJsonFromExplanation(text?: string): any | undefined {
      if (!text || typeof text !== "string") return undefined;
      const firstBrace = text.indexOf("{");
      const lastBrace = text.lastIndexOf("}");
      if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return undefined;
      const jsonCandidate = text.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(jsonCandidate);
      } catch (e) {
        return undefined;
      }
    }

    const parsed: any | undefined = extractJsonFromExplanation(explanationText);
    const apisArr: any[] = Array.isArray(parsed?.apis) ? parsed!.apis : [];
    const resultForPeriodSum: number = apisArr.reduce((sum, a) => sum + (Number(a?.resultForPeriod) || 0), 0);
    const commissionSum: number = apisArr.reduce((sum, a) => sum + (Number(a?.commission) || 0), 0);

    // Получаем внутренний баланс кошелька
    let walletBalance: number;
    try {
      const balanceResponse = await getWalletBalanceAsync(email);
      if (balanceResponse.status) {
        walletBalance = Number(((balanceResponse.data.accountBalance || 0) / 100).toFixed(2));
      } else {
        res.status(500).json({ status: false, errors: ["Failed to get wallet balance"] });
        return;
      }
    } catch (error: any) {
      res.status(500).json({ status: false, errors: ["Failed to get wallet balance"] });
      return;
    }

    const lastReport = {
      dateStart: Number(parsed?.startDate) || 0,
      dateEnd: Number(parsed?.endDate) || 0,
      earningsAmount: Number(resultForPeriodSum.toFixed(2)),
      commissionAmount: Number(commissionSum.toFixed(2)),
      walletBalance,
    };

    // Получаем chatId пользователя
    const usernames = await getUserNamesAsync();
    const userInfo = usernames.find((u) => u.email === email);
    if (!userInfo || !userInfo.tgAccount) {
      res.status(404).json({ status: false, errors: ["User not found or no telegram account"] });
      return;
    }
    const chatIdStr = String(userInfo.tgAccount);

    // Получаем текст расчета комиссии из TG-сервиса
    let text: string = "";
    try {
      const resp = await axios.post<CommissionTextResponse>(`${TG_URL}/bot/get-commission-calculation-text`, {
        dateStart: lastReport.dateStart,
        dateEnd: lastReport.dateEnd,
        earningsAmount: lastReport.earningsAmount,
        commissionAmount: lastReport.commissionAmount,
        walletBalance: lastReport.walletBalance,
      });
      const payload = resp.data;
      text = (payload && (payload as any).data) as string;
      if (typeof text !== "string") {
        text = payload.text || "";
      }
    } catch (e: any) {
      console.log("sendWalletReportTemporary: ошибка получения текста расчета", e?.response?.data || e?.message);
      text = "";
    }

    // Отправляем текст пользователю, если он получен
    if (text && text.length > 0) {
      try {
        const result = await sendMessageToUserFromMainBot(chatIdStr, text);
        console.log("sendWalletReportTemporary: текст отправлен", result.data);
      } catch (e: any) {
        console.error("sendWalletReportTemporary: ошибка отправки текста", e?.response?.data || e?.message);
      }
    }

    // Генерируем PDF и отправляем его через TG-сервис
    try {
      const pdfBuffer = await generateCommissionPdfBuffer(email);
      if (pdfBuffer) {
        const formData = new FormData();
        formData.append("chatId", chatIdStr);
        formData.append("email", email);
        formData.append("file", pdfBuffer, {
          filename: `commission-report-${email}-${new Date().toISOString().split("T")[0]}.pdf`,
          contentType: "application/pdf",
        });

        const pdfResponse = await axios.post(`${TG_URL}/api/bot/send-pdf-report-to-user`, formData, {
          headers: {
            ...(formData as any).getHeaders(),
          },
        });

        if (!pdfResponse.data.status) {
          console.error("sendWalletReportTemporary: ошибка при отправке PDF", pdfResponse.data);
        }
      }
    } catch (e: any) {
      console.error("sendWalletReportTemporary: ошибка генерации/отправки PDF", e?.response?.data || e?.message);
      // не падаем из-за PDF
    }

    res.json({
      status: true,
      data: {
        message: "Temporary wallet report sent",
        email,
      },
    });
  } catch (error: any) {
    console.error("sendWalletReportTemporary: критическая ошибка", error);
    res.status(500).json({ status: false, errors: ["Internal server error"] });
  }
}
