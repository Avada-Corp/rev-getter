import axios from "axios";
import FormData from "form-data";
import { RequestPost, ResponseGetter, WalletReport } from "../shared/interfaces";
import { guardRequestAsync } from "../shared/guard";
import { TG_URL, PAYMENT_URL } from "../all-env";
import { generateCommissionPdfBuffer } from "./admin/generateCommissionPdf";
import { User } from "../models/user";
import { getUserNamesAsync } from "../shared/getUserNameByEmail";
import { getWalletBalanceAsync } from "./getWalletBalance";

interface SendCommissionCalculationRequest {
  dateStart: number;
  dateEnd: number;
  earningsAmount: number;
  commissionAmount: number;
  walletBalance: number;
  chatId: number;
}

interface SendCommissionCalculationResponse {
  success: boolean;
  result: unknown;
  errors?: string[];
}

interface SendPdfReportRequest {
  chatId: number;
  email: string;
  file: Buffer;
}

interface SendWalletReportRequest {
  report: WalletReport;
}

export async function sendWalletReport(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    console.log("sendWalletReport: начало обработки");

    // Валидация авторизации администратора
    const isValid = await guardRequestAsync(req);
    if (!isValid) {
      console.log("sendWalletReport: доступ запрещен - неавторизованный запрос");
      res.status(403).json({ status: false, errors: ["Unauthorized request"] });
      return;
    }

    const { report: walletReport } = req.body as unknown as SendWalletReportRequest;
    console.log("walletReport: ", walletReport);

    // Валидация входных данных
    if (!walletReport || !walletReport.email) {
      console.log("sendWalletReport: валидация не прошла", { walletReport });
      res.status(400).json({ status: false, errors: ["WalletReport with email is required"] });
      return;
    }

    console.log("sendWalletReport: валидация прошла успешно", { email: walletReport.email });

    // Генерация PDF файла
    console.log("sendWalletReport: генерация PDF файла");
    let pdfBuffer: Buffer;
    try {
      pdfBuffer = await generateCommissionPdfBuffer(walletReport.email);
    } catch (error) {
      console.error("sendWalletReport: ошибка генерации PDF", error);
      res.status(500).json({
        status: false,
        errors: ["Failed to generate PDF"],
      });
      return;
    }

    if (!pdfBuffer) {
      console.error("sendWalletReport: PDF буфер не получен");
      res.status(500).json({
        status: false,
        errors: ["PDF buffer is empty"],
      });
      return;
    }

    // Получаем chatId пользователя из usernames
    const usernames = await getUserNamesAsync();
    const userInfo = usernames.find((u) => u.email === walletReport.email);

    if (!userInfo || !userInfo.tgAccount) {
      console.log("sendWalletReport: пользователь не найден или нет tgAccount", { email: walletReport.email });
      res.status(404).json({ status: false, errors: ["User not found or no telegram account"] });
      return;
    }

    const chatId = parseInt(userInfo.tgAccount);
    if (isNaN(chatId)) {
      console.log("sendWalletReport: некорректный chatId", { tgAccount: userInfo.tgAccount });
      res.status(400).json({ status: false, errors: ["Invalid chat ID"] });
      return;
    }

    // Получаем внутренний баланс кошелька
    console.log("sendWalletReport: получение внутреннего баланса кошелька");
    let walletBalance: number;
    try {
      const balanceResponse = await getWalletBalanceAsync(walletReport.email);
      if (balanceResponse.status) {
        walletBalance = Number(((balanceResponse.data.accountBalance || 0) / 100).toFixed(2));
        console.log("walletBalance: ", walletBalance);
      } else {
        console.error("sendWalletReport: ошибка получения баланса", balanceResponse.errors);
        res.status(500).json({
          status: false,
          errors: ["Failed to get wallet balance"],
        });
        return;
      }
    } catch (error: any) {
      console.error("sendWalletReport: ошибка при получении баланса", error?.response?.data || error.message);
      res.status(500).json({
        status: false,
        errors: ["Failed to get wallet balance"],
      });
      return;
    }

    // Отправляем данные на send-commission-calculation
    console.log("sendWalletReport: отправка данных на send-commission-calculation");

    const totalProfit = walletReport.apis.reduce((acc, api) => acc + api.resultForPeriod, 0);
    console.log("totalProfit: ", totalProfit);
    const commissionAmount = walletReport.totalCommission > 0 ? walletReport.totalCommission : 0;
    const commissionRequest: SendCommissionCalculationRequest = {
      dateStart: walletReport.startDate,
      dateEnd: walletReport.endDate,
      earningsAmount: Number(totalProfit.toFixed(2)),
      commissionAmount: Number(commissionAmount.toFixed(2)),
      walletBalance,
      chatId: chatId,
    };
    console.log("commissionRequest: ", commissionRequest);

    try {
      const commissionResponse = await axios.post<SendCommissionCalculationResponse>(
        `${TG_URL}/bot/send-commission-calculation`,
        commissionRequest,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!commissionResponse.data.success) {
        console.error("sendWalletReport: ошибка от send-commission-calculation", commissionResponse.data);
        res.status(400).json({
          status: false,
          errors: commissionResponse.data.errors || ["Failed to send commission calculation"],
        });
        return;
      }

      console.log("sendWalletReport: комиссионные данные успешно отправлены");
    } catch (error: any) {
      console.error(
        "sendWalletReport: ошибка при отправке commission-calculation",
        error?.response?.data || error.message,
      );
      res.status(500).json({
        status: false,
        errors: ["Failed to send commission calculation"],
      });
      return;
    }

    // Отправляем PDF файл на send-pdf-report-to-user
    console.log("sendWalletReport: отправка PDF файла");
    try {
      const formData = new FormData();
      formData.append("chatId", chatId.toString());
      formData.append("email", walletReport.email);
      formData.append("file", pdfBuffer, {
        filename: `commission-report-${walletReport.email}-${new Date().toISOString().split("T")[0]}.pdf`,
        contentType: "application/pdf",
      });

      const pdfResponse = await axios.post(`${TG_URL}/api/bot/send-pdf-report-to-user`, formData, {
        headers: {
          ...formData.getHeaders(),
        },
      });

      if (!pdfResponse.data.status) {
        console.error("sendWalletReport: ошибка при отправке PDF", pdfResponse.data);
        res.status(400).json({
          status: false,
          errors: pdfResponse.data.errors || ["Failed to send PDF report"],
        });
        return;
      }

      console.log("sendWalletReport: PDF успешно отправлен");
    } catch (error: any) {
      console.error("sendWalletReport: ошибка при отправке PDF", error?.response?.data || error.message);
      res.status(500).json({
        status: false,
        errors: ["Failed to send PDF report"],
      });
      return;
    }

    console.log("sendWalletReport: обработка завершена успешно");
    res.json({
      status: true,
      data: {
        message: "Wallet report sent successfully",
        chatId: chatId,
      },
    });
  } catch (error) {
    console.error("sendWalletReport: критическая ошибка", error);
    res.status(500).json({
      status: false,
      errors: ["Internal server error"],
    });
  }
}
