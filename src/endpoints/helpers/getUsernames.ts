import { getUserNamesAsync } from "../../shared/getUserNameByEmail";
import { Telegraf } from "telegraf";

export async function showTgUserAsync(): Promise<void> {
  const usernames = await getUserNamesAsync();
  const bot = new Telegraf("6299150671:AAE4hEtbB4dN6oyh8z1JYLpgQmPI7tofaIY");
  for (const { tgAccount = "" } of usernames) {
    if (tgAccount !== "" && tgAccount != null) {
      bot.telegram
        .getChat(tgAccount)
        .then((chat) => {
          // @ts-ignore
          const { id, username } = chat;
        })
        .catch((err) => {});
    }
  }
}
