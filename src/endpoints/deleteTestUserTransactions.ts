import { ResponseGetter } from "../shared/interfaces";
import { PAYMENT_URL } from "../all-env";
import axios from "axios";

export async function deleteTestUserTransactions(req: any, res: ResponseGetter): Promise<void> {
  try {
    const response = await axios.delete(`${PAYMENT_URL}/qa/deleteTestUserTransactions`);
    res.send({
      status: true,
      data: {
        message: "Транзакции тестового пользователя успешно удалены",
      },
    });
  } catch (error) {
    console.error("Error in deleteTestUserTransactions:", error);
    res.send({
      status: false,
      errors: ["Ошибка при удалении транзакций тестового пользователя"],
    });
  }
}
