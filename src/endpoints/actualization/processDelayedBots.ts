import { DelayedBot } from "../../models/delayedBot";
import { User } from "../../models/user";
import { sendMessage } from "../../telegram";
import { createBotsFromConfigAsync } from "../createBot/createBotsFromConfig";

export async function processDelayedBots() {
  try {
    console.info("Начинаю обработку отложенных ботов...");

    // Получаем всех отложенных ботов
    const delayedBots = await DelayedBot.find({}).lean();

    if (delayedBots.length === 0) {
      console.info("Отложенных ботов не найдено");
      await sendMessage([`Отложенных ботов не найдено`]);
      return;
    }

    console.info(`Найдено ${delayedBots.length} отложенных ботов для создания`);

    // Группируем боты по API для создания
    const botsByApi = new Map<string, any[]>();

    for (const bot of delayedBots) {
      const key = `${bot.apiId}_${bot.email}`;
      if (!botsByApi.has(key)) {
        botsByApi.set(key, []);
      }
      botsByApi.get(key)!.push(bot);
    }

    let totalBotsCreated = 0;
    let totalBotsProcessed = 0;
    let totalBotsRemoved = 0;
    let hasErrors = false;

    // Создаем боты для каждого API
    for (const [key, bots] of botsByApi) {
      const [apiId, email] = key.split("_");
      const firstBot = bots[0];
      const api = (await User.findOne({ "api.rev_id": apiId }))?.api.find((a) => a.rev_id === apiId);
      const strategyId = api?.strategyId || "s2";
      try {
        console.info(`Создаю ${bots.length} ботов для API ${apiId} пользователя ${email}`);

        const createdBots = await createBotsFromConfigAsync({
          bots: bots.map((bot) => {
            const { email, apiId, balance, market, apiName, createdAt, failedAttempts, lastError, ...botData } = bot;
            return botData;
          }),
          balance: firstBot.balance,
          email: firstBot.email,
          apiId: firstBot.apiId,
          market: firstBot.market,
          apiName: firstBot.apiName,
          strategyId,
        });

        if (createdBots.status) {
          console.info(`Успешно создано ${createdBots.newBotIds.length} ботов для API ${apiId}`);
          totalBotsCreated += createdBots.newBotIds.length;
          // Удаляем созданные боты из отложенной коллекции
          await DelayedBot.deleteMany({
            apiId: firstBot.apiId,
            email: firstBot.email,
          });
        } else {
          const errorMessage = JSON.stringify(createdBots.errors || "Неизвестная ошибка");
          console.error(`Ошибка создания ботов для API ${apiId}:`, errorMessage);
          hasErrors = true;

          // Увеличиваем счетчик неудачных попыток
          const currentAttempts = (firstBot.failedAttempts || 0) + 1;

          if (currentAttempts >= 2) {
            // Удаляем ботов из очереди после 2 неудачных попыток
            await DelayedBot.deleteMany({
              apiId: firstBot.apiId,
              email: firstBot.email,
            });
            totalBotsRemoved += bots.length;

            // Отправляем подробное сообщение об ошибке
            await sendMessage([
              `❌ Бот удален из очереди после 2 неудачных попыток создания`,
              ``,
              `👤 Email: ${email}`,
              `🔑 API ID: ${apiId}`,
              `📛 API Name: ${firstBot.apiName || "Не указано"}`,
              `🏦 Market: ${firstBot.market || "Не указано"}`,
              `💰 Balance: ${firstBot.balance || "Не указано"}`,
              `🤖 Количество ботов: ${bots.length}`,
              ``,
              `📝 Последняя ошибка:`,
              errorMessage.length > 500 ? errorMessage.substring(0, 500) + "..." : errorMessage,
            ]);
          } else {
            // Обновляем счетчик и сохраняем ошибку
            await DelayedBot.updateMany(
              {
                apiId: firstBot.apiId,
                email: firstBot.email,
              },
              {
                $set: {
                  failedAttempts: currentAttempts,
                  lastError: errorMessage,
                },
              },
            );
          }
        }

        totalBotsProcessed += bots.length;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Ошибка при создании ботов для API ${apiId}:`, error);
        hasErrors = true;

        // Увеличиваем счетчик неудачных попыток
        const currentAttempts = (firstBot.failedAttempts || 0) + 1;

        if (currentAttempts >= 2) {
          // Удаляем ботов из очереди после 2 неудачных попыток
          await DelayedBot.deleteMany({
            apiId: firstBot.apiId,
            email: firstBot.email,
          });
          totalBotsRemoved += bots.length;

          // Отправляем подробное сообщение об ошибке
          await sendMessage([
            `❌ Бот удален из очереди после 2 неудачных попыток создания`,
            ``,
            `👤 Email: ${email}`,
            `🔑 API ID: ${apiId}`,
            `📛 API Name: ${firstBot.apiName || "Не указано"}`,
            `🏦 Market: ${firstBot.market || "Не указано"}`,
            `💰 Balance: ${firstBot.balance || "Не указано"}`,
            `🤖 Количество ботов: ${bots.length}`,
            ``,
            `📝 Последняя ошибка:`,
            errorMessage.length > 500 ? errorMessage.substring(0, 500) + "..." : errorMessage,
          ]);
        } else {
          // Обновляем счетчик и сохраняем ошибку
          await DelayedBot.updateMany(
            {
              apiId: firstBot.apiId,
              email: firstBot.email,
            },
            {
              $set: {
                failedAttempts: currentAttempts,
                lastError: errorMessage,
              },
            },
          );
        }

        totalBotsProcessed += bots.length;
      }
    }

    // Отправляем сообщение об успешном создании всех ботов
    if (!hasErrors && totalBotsCreated > 0) {
      await sendMessage([
        `✅ Все отложенные боты успешно созданы!`,
        `📊 Создано ботов: ${totalBotsCreated}`,
        `📝 Обработано отложенных записей: ${totalBotsProcessed}`,
      ]);
    } else if (hasErrors) {
      const messageParts = [
        `⚠️ Обработка отложенных ботов завершена с ошибками`,
        `📊 Создано ботов: ${totalBotsCreated}`,
        `📝 Обработано отложенных записей: ${totalBotsProcessed}`,
      ];

      if (totalBotsRemoved > 0) {
        messageParts.push(`🗑️ Удалено из очереди после 2 попыток: ${totalBotsRemoved}`);
      }

      messageParts.push(`❌ Некоторые боты не были созданы из-за ошибок`);

      await sendMessage(messageParts);
    }

    console.info("Обработка отложенных ботов завершена");
  } catch (error) {
    console.error("Критическая ошибка при обработке отложенных ботов:", error);
    await sendMessage([`❌ Общая ошибка при обработке отложенных ботов: ${error}`]);
  }
}
