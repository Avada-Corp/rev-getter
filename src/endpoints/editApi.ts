import { User } from "../models/user";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { editApiUserAsync } from "../apiCreator/editApi";
import { sendMessage } from "../telegram";
import { queue } from "./helpers/queue";
import { BUILD_TIMESTAMP } from "../all-env";
import { getBotsByApiAsync, BotsByApi } from "./helpers/getBotsByApi";
import { getAllBotsStatusesByRevIdsAsync } from "./getAllBots";
import { startBotsFromIdsAsync } from "./helpers/startBotsFromIds";
import { RevBotStatuses, RevBotStates } from "../shared/revConstants";

const request = {
  extra: {},
  action: "apikeys.update",
  lang: "ru",
  version: "1.0.0",
  data: {
    record: {},
  },
  build_timestamp: BUILD_TIMESTAMP,
};
interface EditRequest {
  key: string;
  secret: string;
  name: string;
  market: string;
  email: string;
  apiId: string;
}
function getRequest({ apiId, key, name, secret, market }) {
  const record = {
    name,
    id: apiId,
    sign: secret,
    key,
    status: 1,
    exchange: market,
    _formPath: "apikeys.update",
  };
  const res = request;
  res.data.record = record;
  return res;
}

async function editApiAsync(editReq: any, userEmail: string): Promise<any> {
  const res = await queue.addQueueAsync({
    settings: editReq,
    textRes: "При редактировании существующих апи ключей",
    userEmail,
    isImportantMessage: true,
  });
  const status = res.data?.status;
  const errors = ["Редактирование апи прошло неудачно"];
  return {
    status,
    postMessages: res.postMessages,
    errors,
  };
}

async function getApiInfoAsync(editReq: any, userEmail: string): Promise<any> {
  const res = await queue.addQueueAsync({
    settings: editReq,
    textRes: "При запросе данных ключа для редактирования",
    userEmail,
    isImportantMessage: false,
  });
  return res.data;
}

async function getRevApiNameAsync(id: string, userEmail: string): Promise<string> {
  const editReq = {
    extra: {},
    action: "apikeys.getFullInfo",
    lang: "ru",
    version: "1.0.0",
    data: { id: id },
    build_timestamp: BUILD_TIMESTAMP,
  };
  const apiInfo = await getApiInfoAsync(editReq, userEmail);
  return apiInfo.name;
}

async function fullStopBotAsync(botIds: string[], userEmail: string) {
  const stopBotConfig = {
    action: "bots.groupAction",
    lang: "ru",
    version: "1.0.0",
    build_timestamp: BUILD_TIMESTAMP,
  };
  const botSettings = { data: { ids: botIds, action: "force_stop" }, ...stopBotConfig };
  const res = await queue.addQueueAsync({
    settings: botSettings,
    textRes: "При принудительной остановке",
    reqTimeoutSec: 7,
    userEmail,
    isImportantMessage: true,
    isShowServerMessage: true,
  });
  const status = res.data?.status;
  return { status, postMessages: res.postMessages };
}

function isBotFullyStopped(botId: string, statuses: any[]): boolean {
  const botStatus = statuses.find((s) => s.id === botId);
  console.log("botStatus: ", botStatus);
  if (!botStatus) return false; // Если статуса нет, считаем что не остановлен

  return botStatus.status === RevBotStatuses.Stopped;
}

async function waitForBotsToStop(botIds: string[], apiId: string, maxAttempts: number = 30): Promise<boolean> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 10000)); // Ждем 2 секунды
    const statuses: BotsByApi[] = await getBotsByApiAsync(apiId, "");
    console.log("Статусы ботов: ", botIds);
    console.log("statuses: ", statuses);

    const allStopped = botIds.every((botId) => isBotFullyStopped(botId, statuses));

    if (allStopped) {
      console.log(`Все боты остановлены после ${attempt} попыток`);
      return true;
    }

    console.log(`Попытка ${attempt}/${maxAttempts}: не все боты остановлены, ждем...`);
  }

  console.log(`Превышено максимальное количество попыток ожидания остановки ботов`);
  return false;
}

export async function editApi(req: RequestPost, res: ResponseGetter) {
  const { email, apiId, key, secret, name } = req.body;
  const market = (await User.findOne({ email }))?.api.find((a) => a.rev_id === apiId)?.market || null;
  if (email == null || apiId == null || market == null || key == null || secret == null || name == null) {
    res.send({ status: false, errors: ["No full info received"] });
    return;
  }

  sendMessage([
    "Редактируем апи ключ через остановку ботов",
    `email - ${email}`,
    `name - ${name}`,
    `key - ${key}`,
    `secret - ${secret?.slice(0, 5)}...`,
    `apiId - ${apiId}`,
  ]);

  res.send({
    status: true,
    messages: ["Редактирование ключа через остановку пар принято в работу. Проверьте статусы через несколько минут"],
  });

  // 5. Обновляем данные в базе
  await editApiUserAsync({ key, secret, name, exchange: market, email, apiId });

  try {
    // 1. Получаем боты на этом ключе
    console.log(`Получаем боты для API ${apiId}...`);
    const bots: BotsByApi[] = await getBotsByApiAsync(apiId, email);
    const botIds = bots.map((bot) => bot.id);
    console.log(`Найдено ботов: ${botIds.length}`, botIds);

    sendMessage([`Найдено ботов: ${botIds.length}`, `email - ${email}`]);

    // 2. Останавливаем все боты
    if (botIds.length > 0) {
      console.log("Останавливаем боты...");
      await fullStopBotAsync(botIds, email);

      // 3. Ждем полной остановки всех ботов
      console.log("Ждем остановки всех ботов...");
      const allStopped = await waitForBotsToStop(botIds, apiId);

      if (!allStopped) {
        res.send({
          status: false,
          errors: ["Не удалось дождаться остановки всех ботов. Попробуйте позже."],
        });
        return;
      }
    }

    sendMessage([`Все боты остановлены`, `email - ${email}`]);

    // 4. Редактируем ключ
    console.log("Редактируем API ключ...");
    const apiName = await getRevApiNameAsync(apiId, email);
    const editReq = getRequest({
      apiId,
      key,
      secret,
      name: apiName,
      market,
    });
    const response = await editApiAsync(editReq, email);
    const { status, errors } = response || {};

    if (!status) {
      res.send({ status: false, errors: [...errors] });
      return;
    }

    // 6. Запускаем боты обратно
    if (botIds.length > 0) {
      console.log("Запускаем боты обратно...");

      // Получаем пользователя с обновленными botIds
      const user = await User.findOne({ email, "api.rev_id": apiId }, { "api.$": 1 });
      const botIdsForStart = user?.api[0]?.botIds || [];

      const startResponse = await startBotsFromIdsAsync(botIdsForStart, email);

      if (!startResponse.status) {
        // Если не удалось запустить боты, предупреждаем пользователя
        sendMessage([
          "Api was edited but bots failed to start",
          `email - ${email}`,
          `name - ${name}`,
          `errors - ${startResponse.errors.join(", ")}`,
        ]);
        res.send({
          status: true,
          messages: ["Api edited successful, but failed to restart bots"],
          data: apiId,
        });
        return;
      }
    }

    // Успех
    sendMessage([
      "Апи ключ успешно обновлен",
      `email - ${email}`,
      `name - ${name}`,
      `key - ${key}`,
      `secret - ${secret?.slice(0, 5)}...`,
      `bots restarted - ${botIds.length}`,
    ]);

    res.send({
      status: true,
      messages: ["Api edited successful and bots restarted"],
      data: apiId,
    });
  } catch (error) {
    console.error("Error in editApi:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    res.send({
      status: false,
      errors: [`Произошла ошибка при редактировании API: ${errorMessage}`],
    });
  }
}
