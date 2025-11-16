import {
  RequestPost,
  ResponseGetter,
  BulkStartBotsRequest,
  GetterResponseInterface,
  BulkStartBotsResponse,
} from "../../../shared/interfaces";
import { User } from "../../../models/user";
import { guardRequestAsync, guardRequestSuperUserAsync } from "../../../shared/guard";
import { startBotsFromIdsAsync } from "../../helpers/startBotsFromIds";

export async function startBotsByApiAsync(email: string, apiId: string): Promise<number> {
  // Получаем пользователя и его API с botIds из MongoDB
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Пользователь не найден");
  }

  const api = user.api.find((a) => a.rev_id === apiId);
  if (!api) {
    throw new Error("API не найден");
  }

  const botIds = api.botIds || [];
  if (botIds.length === 0) {
    return 0;
  }

  // Запускаем ботов
  const result = await startBotsFromIdsAsync(botIds, email);

  if (result.status) {
    return botIds.length; // Возвращаем количество запущенных ботов
  } else {
    throw new Error("Ошибка при запуске ботов");
  }
}

export async function bulkStartBots(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    const response: GetterResponseInterface<BulkStartBotsResponse> = {
      errors: ["Not valid request"],
      messages: [],
      status: false,
      data: { processedCount: 0, totalCount: 0 },
    };
    res.send(response);
    return;
  }

  const { bots } = req.body as { bots: BulkStartBotsRequest[] };

  if (!bots || !Array.isArray(bots) || bots.length === 0) {
    const response: GetterResponseInterface<BulkStartBotsResponse> = {
      errors: ["No bots array received or empty array"],
      messages: [],
      status: false,
      data: { processedCount: 0, totalCount: 0 },
    };
    res.send(response);
    return;
  }

  const totalCount = bots.length;
  let processedCount = 0;
  const errors: string[] = [];
  const messages: string[] = [];

  for (const bot of bots) {
    try {
      if (!bot.email || !bot.apiId) {
        errors.push(`Invalid bot data: email=${bot.email}, apiId=${bot.apiId}`);
        continue;
      }

      const startedCount = await startBotsByApiAsync(bot.email, bot.apiId);
      processedCount++;

      if (startedCount > 0) {
        messages.push(`Successfully started ${startedCount} bots for ${bot.email} (API: ${bot.apiId})`);
      } else {
        messages.push(`No bots found to start for ${bot.email} (API: ${bot.apiId})`);
      }
    } catch (error) {
      errors.push(
        `Error starting bots for ${bot.email} (API: ${bot.apiId}): ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  const response: GetterResponseInterface<BulkStartBotsResponse> = {
    errors,
    messages,
    status: errors.length === 0,
    data: { processedCount, totalCount },
  };

  res.send(response);
}
