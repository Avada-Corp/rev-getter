import axios from "axios";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { PAYMENT_URL } from "../../all-env";
import { User } from "../../models/user";

interface WalletDetailsRequest {
  email: string;
}

interface WalletDetailsResponse {
  status: boolean;
  data?: {
    email: string;
    balance: number;
    currency: string;
    createdAt: string;
    updatedAt: string;
  };
  errors?: string[];
}

export async function getWalletDetails(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    // Проверка авторизации администратора
    const isValid = await guardRequestAsync(req);
    if (!isValid) {
      console.log("getWalletDetails: доступ запрещен - неавторизованный запрос");
      res.status(403).json({ status: false, errors: ["Unauthorized request"] });
      return;
    }

    // Валидация входных данных
    const { email } = req.params;

    if (!email || typeof email !== "string") {
      res.status(400).json({ status: false, errors: ["Email is required and must be a valid string"] });
      return;
    }

    // Дополнительная валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ status: false, errors: ["Invalid email format"] });
      return;
    }

    // Поиск пользователя по email
    const user = await User.findOne({ email }).lean();
    if (!user) {
      res.status(404).json({ status: false, errors: ["User not found"] });
      return;
    }

    const response = await axios
      .get(`${PAYMENT_URL}/payment/get-wallet-details/${email}`)
      .then((d) => d.data)
      .catch((error) => {
        console.error("getWalletDetails: ошибка payment service", error.response?.data || error.message);
        throw error;
      });

    if (!response.status) {
      console.log("getWalletDetails: payment service вернул ошибку", response);
      res.status(400).json({
        status: false,
        errors: response.errors || ["Failed to retrieve wallet details"],
      });
      return;
    }

    const result: WalletDetailsResponse = {
      status: true,
      data: response.data,
    };

    res.status(200).json(result);
  } catch (error) {
    console.error("getWalletDetails: критическая ошибка", error);

    if (axios.isAxiosError(error)) {
      const statusCode = error.response?.status || 502;
      const errorMessage = error.response?.data?.errors || error.response?.data?.message || error.message;

      res.status(statusCode).json({
        status: false,
        errors: ["Payment service error", errorMessage],
      });
      return;
    }

    res.status(500).json({
      status: false,
      errors: ["Internal server error"],
    });
  }
}
