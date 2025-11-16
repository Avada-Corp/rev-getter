import { RequestPost, ResponseGetter, GetterResponseInterface } from "../../../shared/interfaces";
import { User } from "../../../models/user";
import { guardRequestSuperUserAsync } from "../../../shared/guard";
import { stopBotsAsync } from "../../stopBot";

interface BulkStopBotsRequest {
  email: string;
  apiId: string;
}

interface BulkStopBotsResponse {
  processedCount: number;
  totalCount: number;
}

export async function stopBotsNoRemoveByApiAsync(email: string, apiId: string): Promise<number> {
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

  // Останавливаем ботов
  const result = await stopBotsAsync(
    botIds.map((id) => id.rev_id).filter((id): id is string => Boolean(id)),
    email,
  );

  if (result.status) {
    return botIds.length; // Возвращаем количество остановленных ботов
  } else {
    throw new Error("Ошибка при остановке ботов");
  }
}

export async function bulkStopBots(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    const response: GetterResponseInterface<BulkStopBotsResponse> = {
      errors: ["Not valid request"],
      messages: [],
      status: false,
      data: { processedCount: 0, totalCount: 0 },
    };
    res.send(response);
    return;
  }

  const { bots } = req.body as { bots: BulkStopBotsRequest[] };

  if (!bots || !Array.isArray(bots) || bots.length === 0) {
    const response: GetterResponseInterface<BulkStopBotsResponse> = {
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

      const stoppedCount = await stopBotsNoRemoveByApiAsync(bot.email, bot.apiId);
      processedCount++;

      if (stoppedCount > 0) {
        messages.push(`Successfully stopped ${stoppedCount} bots for ${bot.email} (API: ${bot.apiId})`);
      } else {
        messages.push(`No bots found to stop for ${bot.email} (API: ${bot.apiId})`);
      }
    } catch (error) {
      errors.push(
        `Error stopping bots for ${bot.email} (API: ${bot.apiId}): ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  const response: GetterResponseInterface<BulkStopBotsResponse> = {
    errors,
    messages,
    status: errors.length === 0,
    data: { processedCount, totalCount },
  };

  res.send(response);
}
