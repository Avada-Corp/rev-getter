import { Telegraf } from "telegraf";
import { getErrors } from "../revApi";
import fs from "fs";
import {
  BOT_FOR_MESSAGE,
  CHAT_ID_REPORTS_DENIS,
  CHAT_ID_REPORTS_MY,
  CHAT_ID_REPORTS_OWNER,
  MAIN_PREFIX,
  TG_URL,
} from "../all-env";
import axios from "axios";

const bot = new Telegraf(BOT_FOR_MESSAGE!);

export const chatIds = {
  my: CHAT_ID_REPORTS_MY!,
  denis: CHAT_ID_REPORTS_DENIS!,
  owner: CHAT_ID_REPORTS_OWNER || "",
};

const exceptionDictionary = ["Бот успешно удален"];

export async function sendMessage(
  text: string[] | string,
  isTime = true,
  isSilent = false,
  ownerReplaceText: string | null = null,
) {
  console.log("sendMessage: ", text);
  const options = { hour: "2-digit", minute: "2-digit", second: "2-digit" };
  // @ts-ignore
  const time = isTime ? new Date().toLocaleDateString("ru-RU", options).split(", ")[1] || "" : "";
  let resText = (Array.isArray(text) ? [time, ...text].join("\r\n") : [time, text].join("\r\n")) || "Error";
  // resText = resText.replace(/<BR> | <\/BR>/gi, "");
  try {
    await bot.telegram.sendMessage(chatIds.denis, `_${MAIN_PREFIX}: ${resText}`, { parse_mode: "HTML" });
    // My
    await bot.telegram.sendMessage(chatIds.my, `_${MAIN_PREFIX}: ${resText}`, {
      parse_mode: "HTML",
      disable_notification: isSilent,
    });
    if (chatIds.owner !== "") {
      const ownerText = exceptionDictionary.includes(resText) ? resText : ownerReplaceText || resText;
      await bot.telegram.sendMessage(chatIds.owner, resText, { parse_mode: "HTML" });
    }
  } catch (error) {
    await bot.telegram.sendMessage(chatIds.my, `${MAIN_PREFIX}: error: ` + error);
    console.error("sendMessage error  tg: ", error);
  }
}

export async function sendPersonalMessageToUser(text: string, chatId: string) {
  try {
    const result = await sendMessageToUserFromMainBot(chatId, text);
    console.log("sendPersonalMessageTo User result: ", chatId, result.data);
    return { status: result.data.success, errorMsg: result.data.error };
  } catch (error) {
    await bot.telegram.sendMessage(chatIds.my, `${MAIN_PREFIX}: error sendPersonalMessageTo User: ` + error);
    await bot.telegram.sendMessage(chatIds.denis, `${MAIN_PREFIX}: error sendPersonalMessageTo User: ` + error);
    console.error("sendMessage error  tg: ", error);
    return { status: false, errorMsg: "Some catched error" };
  }
}

export async function sendExtendKeyMessageToUser(apiName: string, age: number, chatId: string): Promise<boolean> {
  const result = await axios.post(`${TG_URL}/bot/send-extend-key-message`, { chatId, apiName, age });
  console.log(`sendExtendKeyMessageToUser ${chatId}: `, result.data);
  return result.data.success;
}

export async function sendMessageToUserFromMainBot(chatId: string, message: string) {
  const result = await axios.post(`${TG_URL}/bot/send-message`, { chatId, message });
  return result;
}

function getToday() {
  const now = new Date();
  const day = now.getDate();

  const month = now.getMonth();

  const year = now.getFullYear();
  return `${day}_${month + 1}_${year}`;
}

export async function sendFiles(filePath: string) {
  try {
    const file = await fs.readFileSync(filePath);
    const dateString = getToday();
    await bot.telegram.sendDocument(chatIds.my, { source: file, filename: `backup_${dateString}.zip` });
    await bot.telegram.sendDocument(chatIds.denis, { source: file, filename: `backup_${dateString}.zip` });
  } catch (error) {
    console.error("error: ", error);
  }
}

export async function sendMessageFromRes(response: any, configText: string, user: string) {
  const errorsRev = getErrors(response);
  if (errorsRev.length > 0) {
    console.error("errorsRev: ", errorsRev);
    sendMessage([user, configText, ...errorsRev], true, false, "Server Error");
  }
}
