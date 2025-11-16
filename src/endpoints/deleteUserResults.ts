import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { UserResults } from "../models/userResults";
import mongoose from "mongoose";

export async function deleteUserResults(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    const { start, end } = req.body;

    if (start == null || end == null) {
      res.send({
        status: false,
        errors: ["Параметры start и end обязательны"],
      });
      return;
    }

    if (typeof start !== "number" || typeof end !== "number") {
      res.send({
        status: false,
        errors: ["Параметры start и end должны быть числами"],
      });
      return;
    }

    if (start >= end) {
      res.send({
        status: false,
        errors: ["Параметр start должен быть меньше end"],
      });
      return;
    }

    const objectIdFromTimestamp = (ms: number, tail: string) => {
      const hex = Math.floor(ms / 1000)
        .toString(16)
        .padStart(8, "0");
      return new mongoose.Types.ObjectId(`${hex}${tail}`);
    };

    const startObjectId = objectIdFromTimestamp(start, "0000000000000000");
    const endObjectId = objectIdFromTimestamp(end, "ffffffffffffffff");

    // Удаляем все записи UserResults, где endDate находится в указанном диапазоне
    const result = await UserResults.deleteMany({
      _id: {
        $gte: startObjectId,
        $lte: endObjectId,
      },
    });

    console.log("result.deletedCount: ", result.deletedCount);
    const resultString = await UserResults.deleteMany({
      _id: {
        $gte: startObjectId.toString(),
        $lte: endObjectId.toString(),
      },
    });

    console.log("resultString.deletedCount: ", resultString.deletedCount);
    res.send({
      status: true,
      data: {
        deletedCount: result.deletedCount + resultString.deletedCount,
        message: `Удалено ${result.deletedCount} записей за период с ${start} по ${end}`,
      },
    });
  } catch (error) {
    console.error("Error in deleteUserResults:", error);
    res.send({
      status: false,
      errors: ["Ошибка при удалении записей"],
    });
  }
}
