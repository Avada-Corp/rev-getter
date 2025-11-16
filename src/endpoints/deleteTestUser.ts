import { ResponseGetter } from "../shared/interfaces";
import { API_URL } from "../all-env";
import axios from "axios";

export async function deleteTestUser(req: any, res: ResponseGetter): Promise<void> {
  try {
    const response = await axios.delete(`${API_URL}/qa/deleteTestUser`);
    res.send({
      status: true,
      data: {
        message: "Тестовый пользователь успешно удален",
      },
    });
  } catch (error) {
    console.error("Error in deleteTestUser:", error);
    res.send({
      status: false,
      errors: ["Ошибка при удалении тестового пользователя"],
    });
  }
}
