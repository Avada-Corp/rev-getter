import { allBotsRequest, get1000BotsRequest } from "./botConfigs/config";
import { BotRecord } from "../shared/interfaces";
import { queue } from "./helpers/queue";
import { Status, StatusSchema } from "../models/statuses";
import axios from "axios";
import { STATUSES_URL } from "../all-env";

// Не менять - на него смотрят внешние разработчики
export const EXIT_ERROR_MESSAGE = "Срок действия API ключа истек";

export async function getAllBotsAsync(
  userEmail: string,
  text = "При получении полного списка ботов",
  isNotWaitingEnd = false,
  isLog = true,
): Promise<any> {
  return await queue.addQueueAsync({
    settings: allBotsRequest,
    textRes: text,
    reqTimeoutSec: undefined,
    isNotWaitingEnd,
    userEmail,
    isLog,
    isImportantMessage: false,
  });
}
export async function get1000BotsAsync(page: number): Promise<any> {
  return await queue.addQueueAsync({
    settings: get1000BotsRequest(page),
    textRes: "При получении 100 ботов",
    reqTimeoutSec: undefined,
    isNotWaitingEnd: true,
    userEmail: "",
    isLog: false,
    isImportantMessage: false,
  });
}

async function getStatusesDbAsync(): Promise<StatusSchema[]> {
  return await Status.find().lean();
}

export async function getAllBotsStatusesAsync(userEmail: string): Promise<StatusSchema[]> {
  const statuses = await getStatusesDbAsync();
  return statuses.length > 0 ? statuses : await getStatusesAsync(userEmail);
}

export async function getAllBotsStatusesByRevIdsAsync(revIds: string[]): Promise<StatusSchema[]> {
  return await Status.find({ botId: { $in: revIds } }).lean();
}

export async function updateStatusesAsync(userEmail: string) {
  const statuses = await getStatusesAsync(userEmail);
  const updates = statuses.map((status) => ({
    updateOne: {
      filter: { botId: status.botId },
      update: {
        botId: status.botId,
        status: status.status,
        state: status.state,
      },
      upsert: true,
    },
  }));
  const bulk = await Status.bulkWrite(updates);
  // console.info("bulk: ", bulk);
}

interface StatusUpdate {
  updateOne: {
    filter: {
      botId: string | undefined;
    };
    update: {
      botId: string | undefined;
      status: number | undefined;
      state: number | undefined;
      exit_error: string | undefined;
    };
    upsert: boolean;
  };
}

interface StatusInfo {
  status?: number | undefined;
  state?: number | undefined;
  botId?: string | undefined;
  exit_error?: string | undefined;
  totalPages: number;
}

async function updateDbStatuses(statuses: StatusInfo[]) {
  // Разбиваем на чанки по 500 записей для лучшей производительности
  const chunkSize = 500;
  const chunks: StatusInfo[][] = [];
  for (let i = 0; i < statuses.length; i += chunkSize) {
    chunks.push(statuses.slice(i, i + chunkSize));
  }

  // Обрабатываем чанки параллельно (максимум 3 одновременно)
  const promises = chunks.map(async (chunk: StatusInfo[]) => {
    const updates: StatusUpdate[] = chunk.map((status) => ({
      updateOne: {
        filter: { botId: status.botId },
        update: {
          botId: status.botId,
          status: status.status,
          state: status.state,
          exit_error: status.exit_error,
        },
        upsert: true,
      },
    }));

    try {
      const result = await Status.bulkWrite(updates, {
        ordered: false, // Параллельная обработка, не прерывается при ошибке одной записи
      });
      return result;
    } catch (error) {
      console.error(`Ошибка при обновлении чанка: ${error}`);
      // Попробуем обновить по одной записи при ошибке bulk
      for (const update of updates) {
        try {
          await Status.updateOne(update.updateOne.filter, update.updateOne.update, {
            upsert: true,
          });
        } catch (singleError) {
          console.error(`Ошибка при обновлении botId ${update.updateOne.filter.botId}: ${singleError}`);
        }
      }
    }
  });

  await Promise.all(promises);
}

export async function updateStatusesBy1000Async() {
  console.time("Time for update Statuses");
  const firstStatuses: StatusInfo[] = await getStatusesBy1000Async(1);
  await updateDbStatuses(firstStatuses);
  const lastPage = firstStatuses[0].totalPages;
  console.log("firstStatuses: ", firstStatuses.length, "pages total:", lastPage);

  for (let page = 1; page <= lastPage; page++) {
    await new Promise((resolve) => setTimeout(resolve, 3_000));
    const statuses = await getStatusesBy1000Async(page);
    await updateDbStatuses(statuses);
  }
  console.timeEnd("Time for update Statuses");
}

export async function getStatusesAsync(userEmail: string): Promise<StatusSchema[]> {
  const res = await getAllBotsAsync(userEmail, "При получении статусов ботов", true, false);
  return (
    res.data?.records.map((r) => {
      const exit_error = r.exit_error?.includes(EXIT_ERROR_MESSAGE) ? EXIT_ERROR_MESSAGE : "";
      if (exit_error !== "") {
        console.log("r: ", r);
      }
      return {
        status: r.status,
        botId: `${r.id}`,
        state: r.state,
        exit_error,
      };
    }) || []
  );
}

export async function getStatusesBy1000Async(page: number): Promise<Array<StatusSchema & { totalPages: number }>> {
  const res = await get1000BotsAsync(page);
  const totalPages = res.data?.pager?.total || 1;
  return (
    res.data?.records.map((r) => {
      const exit_error = r.exit_error?.includes(EXIT_ERROR_MESSAGE) ? EXIT_ERROR_MESSAGE : "";
      if (exit_error !== "") {
        console.log("exit_error of botId ", r.id, ": ", r.exit_error);
      }
      return {
        status: r.status,
        botId: `${r.id}`,
        state: r.state,
        exit_error,
        totalPages,
      };
    }) || []
  );
}

export async function getAllBotsIdAsync(userEmail: string): Promise<string[]> {
  const res = await getAllBotsAsync(userEmail);
  return res.data?.records.map((r: BotRecord) => r.id) || [];
}

export async function updateStatusesByApiIdAsync(apiId: string): Promise<void> {
  if (STATUSES_URL != null) {
    console.log("updateStatusesByApiIdAsync apiId: ", apiId);
    const result = await axios.post(`${STATUSES_URL}/api/statuses/update-by-apiid`, { apiId });
  }
}
