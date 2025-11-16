import axios from "axios";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { PAYMENT_URL } from "../../all-env";
import { User } from "../../models/user";

interface WalletHistoryRequest {
  email: string;
}

interface Transaction {
  amount: number;
  createdAt: string;
  description: string;
  email: string;
  explanation: string;
  type: "commission" | "balance" | "referralDeposit";
  updatedAt: string;
  date: string;
}

interface WalletHistoryResponse {
  status: boolean;
  data?: Transaction[];
  errors?: string[];
}

export async function getWalletHistory(req: RequestPost, res: ResponseGetter): Promise<void> {
  console.log("getWalletHistory: начало выполнения", { body: req.body, timestamp: new Date().toISOString() });

  try {
    // Проверка авторизации администратора
    const isValid = await guardRequestAsync(req);
    if (!isValid) {
      console.log("getWalletHistory: доступ запрещен - неавторизованный запрос");
      res.status(403).json({ status: false, errors: ["Unauthorized request"] });
      return;
    }

    console.log("getWalletHistory: авторизация прошла успешно");

    // Валидация входных данных
    const { email } = req.body as WalletHistoryRequest;

    if (!email || typeof email !== "string") {
      console.log("getWalletHistory: валидация не прошла", { email });
      res.status(400).json({ status: false, errors: ["Email is required and must be a valid string"] });
      return;
    }

    // Дополнительная валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("getWalletHistory: невалидный email", { email });
      res.status(400).json({ status: false, errors: ["Invalid email format"] });
      return;
    }

    console.log("getWalletHistory: валидация прошла успешно", { email });

    // Поиск пользователя по email
    const user = await User.findOne({ email }).lean();
    if (!user) {
      console.log("getWalletHistory: пользователь не найден", { email });
      res.status(404).json({ status: false, errors: ["User not found"] });
      return;
    }

    console.log("getWalletHistory: пользователь найден", { email });

    // Получение истории транзакций из payment service
    console.log("getWalletHistory: отправка запроса к payment service", {
      url: `${PAYMENT_URL}/payment/get-user-transactions`,
      email,
    });

    const response = await axios
      .get(`${PAYMENT_URL}/payment/get-user-transactions/${email}`)
      .then((d) => d.data)
      .catch((error) => {
        console.error("getWalletHistory: ошибка payment service", error.response?.data || error.message);
        throw error;
      });

    console.log("getWalletHistory: получен ответ от payment service", {
      status: response.status,
      transactionsCount: response.data?.length || 0,
    });

    if (!response.status) {
      console.log("getWalletHistory: payment service вернул ошибку", response);
      res.status(400).json({
        status: false,
        errors: response.errors || ["Failed to retrieve wallet history"],
      });
      return;
    }

    // Сортировка транзакций по дате (от старых к новым)
    const sortedTransactions = (response.data || []).sort((a: Transaction, b: Transaction) => {
      return new Date(a.date || a.createdAt).getTime() - new Date(b.date || b.createdAt).getTime();
    });

    const result: WalletHistoryResponse = {
      status: true,
      data: sortedTransactions,
    };

    console.log("getWalletHistory: завершение выполнения", {
      success: true,
      email,
      transactionsCount: sortedTransactions.length,
      timestamp: new Date().toISOString(),
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("getWalletHistory: критическая ошибка", error);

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
