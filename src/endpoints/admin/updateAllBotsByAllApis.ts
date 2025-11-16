import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { synchronizeRevAndLocalAsync } from "./getBotsByApi";
import { guardRequestAsync } from "../../shared/guard";
import { sendMessage } from "../../telegram";

export async function updateAllBotsByAllApisAsync(): Promise<{
  totalUsers: number;
  totalApis: number;
  totalUpdated: number;
  errors: string[];
}> {
  console.log("Начинаем обновление всех ботов для всех пользователей и API ключей...");

  const errors: string[] = [];
  let totalUsers = 0;
  let totalApis = 0;
  let totalUpdated = 0;

  try {
    // Получаем всех пользователей с непустыми API массивами
    const users = await User.find({
      api: { $exists: true, $ne: [] },
    }).lean();

    totalUsers = users.length;
    console.log(`Найдено пользователей с API ключами: ${totalUsers}`);

    await sendMessage(["Начато массовое обновление ботов", `Пользователей для обработки: ${totalUsers}`]);

    // Проходимся по каждому пользователю
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const email = user.email;

      if (!email) {
        errors.push(`Пользователь без email: ${user._id}`);
        continue;
      }

      console.log(`Обрабатываем пользователя ${i + 1}/${totalUsers}: ${email}`);

      // Проходимся по каждому API ключу пользователя
      if (user.api && user.api.length > 0) {
        for (let j = 0; j < user.api.length; j++) {
          const api = user.api[j];
          const apiId = api.rev_id;

          if (!apiId) {
            errors.push(`API без rev_id для пользователя ${email}: ${api._id}`);
            continue;
          }

          totalApis++;
          console.log(`  - Обрабатываем API ${j + 1}/${user.api.length}: ${api.name} (${apiId})`);

          try {
            const updatedCount = await synchronizeRevAndLocalAsync(email, apiId);
            totalUpdated += updatedCount;
            console.log(`    ✓ Обновлено ботов: ${updatedCount}`);

            // Небольшая задержка между запросами, чтобы не перегружать систему
            await new Promise((resolve) => setTimeout(resolve, 1000));
          } catch (error: any) {
            const errorMsg = `Ошибка при обновлении API ${apiId} для пользователя ${email}: ${error.message}`;
            console.error(errorMsg);
            errors.push(errorMsg);
          }
        }
      }
    }

    const summary = [
      "Завершено массовое обновление ботов",
      `Обработано пользователей: ${totalUsers}`,
      `Обработано API ключей: ${totalApis}`,
      `Всего обновлено ботов: ${totalUpdated}`,
      `Ошибок: ${errors.length}`,
    ];

    if (errors.length > 0) {
      summary.push("Первые 5 ошибок:");
      summary.push(...errors.slice(0, 5));
    }

    await sendMessage(summary);
    console.log("Массовое обновление ботов завершено");
  } catch (error: any) {
    const errorMsg = `Критическая ошибка при массовом обновлении ботов: ${error.message}`;
    console.error(errorMsg);
    errors.push(errorMsg);

    await sendMessage(["ОШИБКА при массовом обновлении ботов", errorMsg]);
  }

  return {
    totalUsers,
    totalApis,
    totalUpdated,
    errors,
  };
}

export async function updateAllBotsByAllApis(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  console.log("updateAllBotsByAllApis isValid: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  try {
    const result = await updateAllBotsByAllApisAsync();
    res.send({
      status: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Ошибка в updateAllBotsByAllApis:", error);
    res.send({
      status: false,
      errors: [error.message],
    });
  }
}
