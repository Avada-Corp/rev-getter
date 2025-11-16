import { CHAT_ID_REPORTS_MY, REPORTS_URL } from "../all-env";
import { getUserNamesAsync } from "../shared/getUserNameByEmail";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import axios from "axios";
import { chatIds, sendExtendKeyMessageToUser, sendMessage } from "../telegram";

// function getMessage(apiName: string, days: number) {
//   return `
// <b>Скоро${days === 3 ? " (через 3 дня)" : ""} закончится срок действия ключа "${apiName}"</b>

// Не переживайте, это обычная ситуация — вам нужно всего лишь обновить ключ на Bybit. Вот как это сделать:

// 1. Зайдите в личный кабинет биржи Bybit в раздел API. Делать это нужно с компьютера или с мобильной версии сайта в браузере телефона — в приложении такого раздела нет.

// 2. Найти свой ключ и нажать на значок в колонке «IP адрес привязан».

// 3. В появившемся окне выбрать «Нет ограничений по IP» и нажать «Отправить».

// И ключ будет продлён на три месяца.

// ❗️ Сделать это нужно как можно скорее, потому что если срок действия ключа закончится, алгоритм не сможет работать, пока не получит актуальный API ключ.

// 📕 <b>Подробная инструкция со скриншотами:</b> https://blog.arthem.pro/instrukcii/refresh-api-bybit/`;
// }

export async function sendKeyReminderMessage(req: RequestPost, res: ResponseGetter) {
  const { emailArray } = req.body;
  if (emailArray == null) {
    res.send({ status: false, errors: ["No emailArray received"] });
    return;
  }

  const userNames = await getUserNamesAsync();
  for (const userForSend of emailArray) {
    const userName = userNames.find((user) => user.email === userForSend.email);
    const tgAccount = userName?.tgAccount;
    if (tgAccount != null) {
      const username = userName?.username || userForSend.email;
      const result = await sendExtendKeyMessageToUser(userForSend.apiName, userForSend.age, tgAccount);
      const resultMy = await sendExtendKeyMessageToUser(userForSend.apiName, userForSend.age, chatIds.my);
      console.log("resultMy: ", resultMy);
      console.log("result: ", result);
      const message = result
        ? `Отправлено сообщение пользователю о продлении ключа ${userForSend.apiName} (${username}) в телеграм`
        : `Не удалось отправить сообщение пользователю о продлении ключа ${userForSend.apiName} (${username}) в телеграм. Ошибка`;
      await sendMessage(message);
    }
  }
  res.send({ status: true, data: "Messages sent" });
}
