import { Request, Response } from "express";
import { CryptoCloudPostbackNotificationDto } from "../models/postbackNotification";
import { ResponseInterface } from "../shared/interfaces";
import axios from "axios";
import { API_URL, PAYMENT_URL, TG_URL } from "../all-env";
import { User } from "../models/user";
import { sendMessage } from "../telegram";
import { getUserNamesAsync } from "../shared/getUserNameByEmail";
import { getWalletBalanceAsync } from "./getWalletBalance";

interface AddBalanceDto {
  email: string;
  amount: number;
  explanation: string;
}

interface UserDto {
  _id: string;
  email: string;
  username?: string;
  // Другие поля пользователя
}

async function sendToUserTopUpMessageAsync({
  topUpTokenAmount,
  token,
  conversionRate,
  topUpAmount,
  walletBalance,
  chatId,
}: {
  topUpTokenAmount: number;
  token: string;
  conversionRate: number;
  topUpAmount: number;
  walletBalance: number;
  chatId: string;
}) {
  const isUsdt = conversionRate === 1;
  const url = isUsdt
    ? `${TG_URL}/bot/send-successful-topup-message`
    : `${TG_URL}/bot/send-successful-topup-nonstable-message`;

  const result = await axios.post(url, {
    topUpTokenAmount,
    token,
    conversionRate,
    topUpAmount,
    walletBalance,
    chatId,
  });
  console.log("sendToUserTopUpMessageAsync result: ", result.data);
  return result.data;
}

export async function postbackPayment(req: Request, res: Response<ResponseInterface>): Promise<void> {
  try {
    const postbackData: CryptoCloudPostbackNotificationDto = req.body;

    console.log("Received postback:", postbackData);
    if (postbackData.walletNotFound) {
      await sendMessage([`При пополнении ${postbackData.userMongoId} не найден кошелек который пришел от OxP`]);
    }

    // Валидация обязательных полей
    if (!postbackData.provider || !postbackData.userMongoId || !postbackData.status) {
      res.status(400).send({
        status: false,
        errors: ["Missing required fields"],
      });
      return;
    }

    // Проверяем что статус успешный
    if (postbackData.status !== "success") {
      console.log(`Payment status is not success: ${postbackData.status}`);
      res.send({
        status: true,
        data: "Payment status is not success, no balance update needed",
      });
      return;
    }

    try {
      // Получаем данные пользователя из auth сервиса по userMongoId
      let user = await User.findById(postbackData.userMongoId);
      console.log("@@@@@@@user: ", user);
      if (!user) {
        [user] = await User.aggregate([{ $match: { _id: postbackData.userMongoId } }]);
        console.log("!!!!!!!!!!!!!!user: ", user);
      }
      // const userUrl = `${API_URL}/auth/user/id/${postbackData.userMongoId}`;
      // const userData: UserDto = await axios.get(userUrl).then((d) => d.data);
      // console.log("userData: ", userData);

      if (!user || !user.email) {
        console.error("User not found or email is missing:", user);
        res.status(404).send({
          status: false,
          errors: ["User not found"],
        });
        return;
      }

      // Формируем DTO для запроса на payment сервис
      const addBalanceDto: AddBalanceDto = {
        email: user.email,
        amount: postbackData.amount,
        explanation: `Пополнение через ${postbackData.provider}, ID платежа: ${postbackData.paymentId}`,
      };

      // Отправляем запрос на payment сервис для добавления баланса
      const paymentUrl = `${PAYMENT_URL}/payment/add-crypto-wallet-balance`;
      const paymentResponse = await axios.post(paymentUrl, addBalanceDto).then((d) => d.data);

      console.log(
        `Payment processed successfully for user ${user.email}, amount: ${postbackData.amount}, payment response:`,
        paymentResponse,
      );

      const userNames = await getUserNamesAsync();
      const userName = userNames.find((u) => u.email === user?.email);

      sendMessage([
        `Пополнение счета`,
        `Пользователь: ${user.email} (${userName?.username})`,
        `Получено: ${postbackData.amount_crypto} ${postbackData.currency}`,
        `Зачислено: ${postbackData.amount / 100} USDT`,
        `Цена за 1 ${postbackData.currency}: ${postbackData.cryptoPrice}`,
        `Статус: ${postbackData.status}`,
        `ID пользователя: ${postbackData.userMongoId}`,
      ]);
      const walletBalance = await getWalletBalanceAsync(user.email);
      const chatId = userNames.find((u) => u.email === user?.email)?.tgAccount || "";

      await sendToUserTopUpMessageAsync({
        topUpTokenAmount: postbackData.amount_crypto,
        token: postbackData.currency,
        conversionRate: postbackData.cryptoPrice,
        topUpAmount: Number((postbackData.amount / 100).toFixed(2)),
        walletBalance: walletBalance.data?.accountBalance || 0,
        chatId,
      });

      res.send({
        status: true,
        data: "Payment processed and balance updated successfully",
      });
    } catch (authError: any) {
      console.error("Error getting user from auth service:", authError.response?.data || authError.message);
      res.status(502).send({
        status: false,
        errors: ["Auth service error"],
      });
    }
  } catch (error) {
    console.error("Error processing postback:", error);
    res.status(500).send({
      status: false,
      errors: ["Internal server error"],
    });
  }
}
