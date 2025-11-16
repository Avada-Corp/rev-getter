import { User } from "../models/user";
import { ObjectId } from "mongodb";

/**
 * Обновляет поле updatedAt для всех API записей, устанавливая его равным дате создания записи из ObjectId
 */
export async function updateApiDatesFromObjectId(): Promise<void> {
  console.log("Начинаю обновление дат API...");

  try {
    // Получаем всех пользователей с API
    const users = (await User.find({ api: { $exists: true, $not: { $size: 0 } } }).lean()).filter((u) =>
      u.api.some((api) => api.updatedAt == null),
    );
    console.log("users: ", users.length);

    let totalUpdated = 0;

    for (const user of users) {
      if (!user.api || user.api.length === 0) continue;

      // Проверяем каждое API в массиве пользователя
      for (let i = 0; i < user.api.length; i++) {
        const api = user.api[i];

        if (api._id) {
          try {
            // Извлекаем дату создания из ObjectId
            const objectId = new ObjectId(api._id);
            const creationDate = objectId.getTimestamp();
            console.log("creationDate: ", creationDate);

            // Проверяем нужно ли обновлять updatedAt
            if (api.updatedAt == null) {
              console.log("Обновляем дату API");

              // Обновляем конкретный элемент массива
              const updateResult = await User.findOneAndUpdate(
                {
                  email: user.email,
                  "api.name": api.name,
                },
                {
                  $set: {
                    "api.$.updatedAt": creationDate,
                  },
                },
              );

              console.log("updateResult: ", updateResult);
              if (updateResult != null) {
                totalUpdated++;
                console.log(
                  `Обновлен API ${api.name || api.key} для пользователя ${
                    user.email
                  }, дата: ${creationDate.toISOString()}`,
                );
              } else {
                console.warn(`Не удалось обновить API ${api.name || api.key} для пользователя ${user.email}`);
              }
            }
          } catch (error) {
            console.error(`Ошибка при обработке API с _id ${api._id}:`, error);
          }
        } else {
          console.warn(`API ${api.name || api.key} у пользователя ${user.email} не имеет _id`);
        }
      }
    }

    console.log(`Обновление завершено. Всего обновлено API: ${totalUpdated}`);
  } catch (error) {
    console.error("Ошибка при обновлении дат API:", error);
    throw error;
  }
}
