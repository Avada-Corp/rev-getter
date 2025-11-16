import { BotStatus, RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User } from "../models/user";
import { checkBotStatus } from "./checkBotStatus";
import { EXIT_ERROR_MESSAGE, getAllBotsStatusesAsync } from "./getAllBots";
import { StatusSchema } from "../models/statuses";
import { RevBotStates, RevBotStatuses } from "../shared/revConstants";
import { cryptoDb } from "../shared/cryptoDb";

export interface BotStatusInfo {
  status: string;
  started: number;
  stopped: number;
  waitForStart: number;
  waitForStop: number;
  error: string;
  key: string;
}

type ApiStatuses = Omit<UserApi, "status"> & {
  status: BotStatusInfo | null;
};

export function getStatus(botStatuses: StatusSchema[], botIds: { rev_id?: string }[] = [], key: string): BotStatusInfo {
  let started = 0;
  let stopped = 0;
  let waitForStart = 0;
  let waitForStop = 0;
  let status: BotStatus = BotStatus.Stopped;
  botIds.forEach(({ rev_id }) => {
    const { status = null, state = null } = botStatuses.find((s) => s.botId === rev_id) || {};
    if (status === RevBotStatuses.Stopped) {
      if (state === RevBotStates.Normal) {
        stopped++;
      } else {
        waitForStart++;
      }
    } else if (status === RevBotStatuses.Started) {
      if (state === RevBotStates.Normal) {
        started++;
      } else {
        waitForStop++;
      }
    }
  });
  if (started > 0) {
    status = BotStatus.Started;
  } else if (waitForStart > 0) {
    status = BotStatus.WaitStart;
  } else if (waitForStop > 0) {
    status = BotStatus.WaitStop;
  } else if (stopped > 0) {
    status = BotStatus.Stopped;
  }
  const error =
    botIds.length === stopped && botStatuses.some((s) => s.exit_error === EXIT_ERROR_MESSAGE) ? EXIT_ERROR_MESSAGE : "";
  return {
    status,
    started,
    stopped,
    waitForStart,
    waitForStop,
    error,
    key,
  };
}

export async function getAllStatuses(req: RequestPost, res: ResponseGetter) {
  const { email } = req.body;
  if (email == null) {
    res.send({ status: false, errors: ["No email received"] });
    return;
  }
  const apiArray = await User.findOne({ email });
  const apiForShow: ApiStatuses[] =
    apiArray?.api.map((a) => {
      const secret = cryptoDb.getSlicedString(a.secret);
      return {
        key: a.key,
        name: a.name,
        market: a.market,
        secret,
        id: a.rev_id,
        status: null,
        startedBotShortCount: "",
        startedBotLongCount: "",
        botIds: a.botIds,
        strategyId: a.strategyId,
      };
    }) || [];
  if (apiForShow.length > 0) {
    console.time("getAllStatuses2");
    const allStatuses: StatusSchema[] = await getAllBotsStatusesAsync(email);
    console.timeEnd("getAllStatuses2");

    apiForShow.forEach((api) => {
      api.status = getStatus(allStatuses, api.botIds, api.key || "");
    });
    res.send({ status: true, data: apiForShow });
  } else {
    res.send({ status: true, data: [] });
  }
}
