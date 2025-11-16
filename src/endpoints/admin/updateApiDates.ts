import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { updateApiDatesFromObjectId } from "../../utils/updateApiDates";

export async function updateApiDates(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    console.log("Запуск обновления дат API через эндпоинт...");

    await updateApiDatesFromObjectId();

    res.send({
      status: true,
      messages: ["Даты API успешно обновлены"],
    });
  } catch (error) {
    console.error("Ошибка при обновлении дат API:", error);

    res.send({
      status: false,
      errors: [`Ошибка при обновлении дат API: ${error instanceof Error ? error.message : String(error)}`],
    });
  }
}
