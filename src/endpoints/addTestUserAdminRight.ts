import { ResponseGetter } from "../shared/interfaces";
import { API_URL } from "../all-env";
import axios from "axios";

export async function addTestUserAdminRight(req: any, res: ResponseGetter): Promise<void> {
  try {
    const response = await axios.post(`${API_URL}/qa/addTestUserAdminRight`);
    res.send({
      status: true,
      data: {
        message: "Права админа успешно добавлены тестовому пользователю",
      },
    });
  } catch (error) {
    console.error("Error in addTestUserAdminRight:", error);
    res.send({
      status: false,
      errors: ["Ошибка при добавлении прав админа тестовому пользователю"],
    });
  }
}
