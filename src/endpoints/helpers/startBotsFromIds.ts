import { BUILD_TIMESTAMP } from "../../all-env";
import { BotSettings } from "../../models/bot";
import { updateStatusesAsync, updateStatusesByApiIdAsync } from "../getAllBots";
import { queue } from "./queue";
import mongoose from "mongoose";

const botConfig = {
  extra: {},
  action: "bots.groupAction",
  lang: "ru",
  version: "1.0.0",
  build_timestamp: BUILD_TIMESTAMP,
};

async function startBotsAsync(botIds: string[], userEmail: string): Promise<{ status: boolean; postMessages: any }> {
  if (botIds.length > 0) {
    const botSettings = { data: { ids: botIds, action: "start" }, ...botConfig };
    const res = await queue.addQueueAsync({
      settings: botSettings,
      textRes: "При запуске ботов",
      userEmail,
      isImportantMessage: true,
    });
    const status = res.data?.status;
    return { status, postMessages: res.postMessages };
  } else {
    return { status: true, postMessages: "No bots for start" };
  }
}

export async function startBotsFromIdsAsync(
  ids: {
    bot_id?: string | undefined;
    rev_id?: string | undefined;
    algo?: string | undefined;
  }[],
  userEmail: string,
): Promise<{
  status: boolean;
  errors: string[];
}> {
  const botsForStart: string[] = [];
  console.log("[startBotsFromIdsAsync] ids: ", ids);
  for (const { rev_id, bot_id } of ids) {
    // Skip if bot_id is invalid
    if (!bot_id || typeof bot_id !== "string" || bot_id.trim() === "") {
      console.warn(`Invalid bot_id: ${bot_id}, skipping...`);
      continue;
    }

    try {
      const oId = new mongoose.Types.ObjectId(bot_id);
      const isForStart = (await BotSettings.findOne({ id: oId }))?.isForStart || false;
      if (isForStart && rev_id != null) {
        botsForStart.push(rev_id);
      }
    } catch (error) {
      console.error(`Error creating ObjectId from bot_id: ${bot_id}`, error);
      continue;
    }
  }
  const startedBot = await startBotsAsync(botsForStart, userEmail);
  const errors = ["Запуск бота прошел неудачно"];
  return {
    status: startedBot.status,
    errors: startedBot.status ? [] : errors,
  };
}
