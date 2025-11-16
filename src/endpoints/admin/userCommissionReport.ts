import axios from "axios";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { PAYMENT_URL, TG_URL } from "../../all-env";
import { generateCommissionPdfBuffer } from "./generateCommissionPdf";
import { getWalletBalanceAsync } from "../getWalletBalance";

interface UserCommissionReportRequest {
  email: string;
}

interface CommissionTextResponse {
  success?: boolean;
  status?: boolean;
  data?: { text?: string } | string;
  text?: string;
  errors?: string[];
}

export async function userCommissionReport(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    const isValid = await guardRequestAsync(req);
    if (!isValid) {
      res.status(403).json({ status: false, errors: ["Unauthorized request"] });
      return;
    }

    const { email } = req.body as UserCommissionReportRequest;
    if (!email || typeof email !== "string") {
      res.status(400).json({ status: false, errors: ["Email is required and must be a valid string"] });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ status: false, errors: ["Invalid email format"] });
      return;
    }

    const lastReportData = await axios
      .get(`${PAYMENT_URL}/payment/getLastReportCommissionsByEmail/${email}`)
      .then((d) => d.data);
    console.log("lastReportData: ", lastReportData);
    // Парсим explanation: "Комиссия за период ... : {json}"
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

    // Получаем внутренний баланс кошелька (аналогично sendWalletReport)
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
      earningsAmount: resultForPeriodSum.toFixed(2),
      commissionAmount: commissionSum.toFixed(2),
      walletBalance,
    };
    // 1) Получаем текст расчета комиссии из TG-сервиса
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
      text = payload.data as string;
    } catch (e: any) {
      console.log("e: ", e);
      // Если сервис недоступен — возвращаем пустой текст, но не падаем
      text = "";
    }

    // 2) Генерируем PDF и кодируем в base64
    let pdfBase64: string | undefined = undefined;
    try {
      const pdfBuffer = await generateCommissionPdfBuffer(email);
      pdfBase64 = pdfBuffer.toString("base64");
    } catch (e: any) {
      // Если не смогли сгенерировать PDF — вернем только текст
      pdfBase64 = undefined;
    }

    res.json({
      status: true,
      data: {
        text,
        pdfBase64,
      },
    });
  } catch (error: any) {
    res.status(500).json({ status: false, errors: ["Internal server error"] });
  }
}
