import { BotSettings } from "../models/bot";
import { BotIdSchema } from "../models/botId";
import { StatusSchema } from "../models/statuses";
import { BotStatus } from "../shared/interfaces";
import { RevBotStates, RevBotStatuses } from "../shared/revConstants";

interface Status {
  status: BotStatus;
  startedBotLongCount: string;
  startedBotShortCount: string;
}

interface StatusBind {
  status: number;
  state: number;
  algo: string;
}

async function checkStatusByBot(ids: BotIdSchema[], allStatuses: StatusSchema[]): Promise<Status> {
  const statuses: Array<StatusBind> = [];
  for (const { bot_id, rev_id } of ids) {
    const algo = (await BotSettings.findOne({ id: bot_id }))?.algo || "";
    const status = allStatuses.find((s) => s.botId === rev_id);
    if (status != null) {
      // TODO -1 not so good
      statuses.push({ status: status.status || -1, state: status.state || -1, algo });
    }
  }

  const res: Status = {
    status: BotStatus.Unknown,
    startedBotLongCount: "",
    startedBotShortCount: "",
  };
  const longBots = statuses.filter((s) => s.algo === "long").length;
  const shortBots = statuses.filter((s) => s.algo === "short").length;
  if (statuses.some((s) => s.status === RevBotStatuses.Started && s.state !== RevBotStates.WaitForStop)) {
    res.status = BotStatus.Started;
    const startedLong = statuses.filter(
      (s) => s.status === RevBotStatuses.Started && s.state !== RevBotStates.WaitForStop && s.algo === "long",
    ).length;
    const startedShort = statuses.filter(
      (s) => s.status === RevBotStatuses.Started && s.state !== RevBotStates.WaitForStop && s.algo === "short",
    ).length;
    if (longBots > 0) {
      res.startedBotLongCount = `Лонг ${startedLong} из ${longBots}`;
    }
    if (shortBots > 0) {
      res.startedBotShortCount = `Шорт ${startedShort} из ${shortBots}`;
    }
  } else if (statuses.some((s) => s.status === RevBotStatuses.Started && s.state === RevBotStates.WaitForStop)) {
    res.status = BotStatus.WaitStop;
    if (longBots > 0) {
      res.startedBotLongCount = `Лонг 0 из ${longBots}`;
    }
    if (shortBots > 0) {
      res.startedBotShortCount = `Шорт 0 из ${shortBots}`;
    }
  } else {
    res.status = BotStatus.Stopped;
    if (longBots > 0) {
      res.startedBotLongCount = `Лонг 0 из ${longBots}`;
    }
    if (shortBots > 0) {
      res.startedBotShortCount = `Шорт 0 из ${shortBots}`;
    }
  }
  return res;
}

export async function checkBotStatus(botIds: BotIdSchema[], allStatuses: StatusSchema[]): Promise<Status> {
  let botStatus: BotStatus = BotStatus.Unknown;
  let startedBotLCount: string = "";
  let startedBotSCount: string = "";
  if (botIds.length === 0) {
    botStatus = BotStatus.Stopped;
  } else {
    const { status, startedBotLongCount, startedBotShortCount } = await checkStatusByBot(botIds, allStatuses);
    botStatus = status;
    startedBotLCount = startedBotLongCount;
    startedBotSCount = startedBotShortCount;
  }
  return { status: botStatus, startedBotLongCount: startedBotLCount, startedBotShortCount: startedBotSCount };
}
