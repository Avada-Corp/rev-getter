import { ResponseGetter } from "../shared/interfaces";
import { getUserNamesAsync } from "../shared/getUserNameByEmail";
import axios from "axios";
import { TG_URL } from "../all-env";
import FormData from "form-data";
import { Request } from "express";
import { sendMessage } from "../telegram";

export async function sendXlsxReport(req: Request, res: ResponseGetter): Promise<void> {
  try {
    const file = req.file;
    const { email, apiName } = req.body;

    if (!file) {
      res.status(400).json({
        status: false,
        errors: ["No file uploaded"],
      });
      return;
    }

    if (!email) {
      res.status(400).json({
        status: false,
        errors: ["Email is required"],
      });
      return;
    }

    console.log("sendXlsxReport: поиск tgAccount для email", email);

    // Находим tgAccount по email
    const usernames = await getUserNamesAsync();
    const userInfo = usernames.find((u) => u.email === email);

    if (!userInfo || !userInfo.tgAccount) {
      console.error("sendXlsxReport: tgAccount не найден для email", email);
      res.status(404).json({
        status: false,
        errors: ["TG account not found for this email"],
      });
      return;
    }

    const tgAccount = userInfo.tgAccount;
    console.log("sendXlsxReport: найден tgAccount", tgAccount);

    // Отправляем файл на TG_URL
    try {
      const formData = new FormData();
      formData.append("chatId", tgAccount);
      formData.append("email", email);
      formData.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      if (apiName) {
        formData.append("apiName", apiName);
      }

      console.log("sendXlsxReport: отправка файла на TG_URL");
      const response = await axios.post(`${TG_URL}/bot/send-xlsx-report-to-user`, formData, {
        headers: {
          ...formData.getHeaders(),
        },
      });

      console.log("response: ", response);
      await sendMessage([
        "XLSX report sent successfully",
        `chatId: ${tgAccount}`,
        `email: ${email}`,
        `apiName: ${apiName || null}`,
      ]);

      if (!response.data.status) {
        console.error("sendXlsxReport: ошибка при отправке файла", response.data);
        res.status(400).json({
          status: false,
          errors: response.data.errors || ["Failed to send XLSX report"],
        });
        return;
      }

      console.log("sendXlsxReport: файл успешно отправлен");

      res.json({
        status: true,
        data: {
          message: "XLSX report sent successfully",
          chatId: tgAccount,
          email: email,
          apiName: apiName || null,
        },
      });
    } catch (error: any) {
      console.error("sendXlsxReport: ошибка при отправке файла", error?.response?.data || error.message);
      res.status(500).json({
        status: false,
        errors: ["Failed to send XLSX report to Telegram"],
      });
    }
  } catch (error: any) {
    console.error("sendXlsxReport: критическая ошибка", error);
    res.status(500).json({
      status: false,
      errors: ["Internal server error"],
    });
  }
}
