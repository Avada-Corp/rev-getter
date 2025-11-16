import { BotStatus, RequestPost, ResponseGetter } from "../shared/interfaces";
import { StatusSchema } from "../models/statuses";
import { getAllBotsStatusesAsync, getAllBotsStatusesByRevIdsAsync } from "./getAllBots";
import { User } from "../models/user";
import { getStatus } from "./getAllStatuses";

export async function getBotStatus(req: RequestPost, res: ResponseGetter) {
  const { email, apiId } = req.body;
  console.log("getBotStatus email: ", email, apiId);
  if (email == null || apiId == null) {
    res.sendStatus(401);
    res.send({ status: false, errors: ["No email or apiId"] });
    return;
  }

  // Находим пользователя и его API по apiId (rev_id)
  const user = await User.findOne({ email, "api.rev_id": apiId }, { "api.$": 1 });
  const currentApi = user?.api[0];

  if (!currentApi) {
    res.send({ status: false, errors: ["API not found"] });
    return;
  }

  // Извлекаем список rev_id ботов из API
  const botRevIds: string[] =
    currentApi.botIds?.map((bot) => bot.rev_id).filter((revId): revId is string => Boolean(revId)) || [];

  console.log("Found bot rev_ids: ", botRevIds);

  // Получаем статусы всех ботов
  const allBotStatuses: StatusSchema[] = await getAllBotsStatusesByRevIdsAsync(botRevIds);

  const status = getStatus(
    allBotStatuses,
    allBotStatuses.map((a) => ({ rev_id: a.botId })),
    currentApi.key || "",
  );

  // Проверяем состояние создания API
  const now = new Date();
  const isCreatingUntil = currentApi.isCreatingUntil ? new Date(currentApi.isCreatingUntil) : null;
  const isInCreatingState = currentApi.isCreating && isCreatingUntil && isCreatingUntil > now;

  // Если бот в состоянии Stopped, но API находится в процессе создания - возвращаем WaitStart
  if (status.status === BotStatus.Stopped && isInCreatingState) {
    status.status = BotStatus.WaitStart;
  }

  res.send({
    status: true,
    data: status,
  });
}
