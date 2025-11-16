import { CrmStatus, RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { BotIdSchema } from "../models/botId";
import { getBalanceByRevIdAsync } from "./helpers/getBalance";
import { startBotsFromIdsAsync } from "./helpers/startBotsFromIds";
import { crmService } from "../shared/crmService";
import axios from "axios";
import { ACTUALIZATION_URL, MAIN_PARTNER_URL } from "../all-env";
import { updateStatusesByApiIdAsync } from "./getAllBots";
import { getStrategyInfoById } from "./admin/getBotStrategyInfo";

export async function startActualizationAsync(apiId: string, email: string): Promise<void> {
  await axios.post(`${ACTUALIZATION_URL}/start`, {
    apiId,
    email,
  });
}

export async function startBot(req: RequestPost, res: ResponseGetter) {
  const { email, apiId, isRussian = true, strategyId = "s2" } = req.body;
  console.log("[startBot]: ", req.body);
  await User.findOneAndUpdate({ email, "api.rev_id": apiId }, { $set: { "api.$.strategyId": strategyId } });
  const api = (await User.findOne({ email }))?.api.find((a) => String(a.rev_id) === String(apiId));
  console.log("[startBot] api: ", api);
  const apiName = api?.name || null;
  let usdtBalance: number | null = null;
  if (email == null || apiId == null) {
    res.send({ status: false, errors: [" No email or api incorrect"] });
    return;
  }
  const isCreating: boolean = api?.isCreating || false;
  const isCreatingUntil: Date | undefined = api?.isCreatingUntil;
  const now = new Date();

  console.log("[isCreating]: ", isCreating, "[isCreatingUntil]: ", isCreatingUntil);

  if (isCreating && isCreatingUntil && isCreatingUntil > now) {
    console.log(
      "[isCreatingUntil] Проверка: isCreatingUntil > now =",
      isCreatingUntil > now,
      "isCreatingUntil: ",
      isCreatingUntil,
      "now: ",
      now,
      "Блокировка создания бота",
    );
    res.send({ status: false, errors: ["Задача уже запускается"] });
    return;
  }
  usdtBalance = await getBalanceByRevIdAsync(apiId, "USDT", email);
  console.log("usdtBalance: ", usdtBalance);
  if (usdtBalance == null) {
    res.send({ status: false, errors: ["Can't get wallet balance"] });
    return;
  }

  // Проверка баланса относительно минимального депозита стратегии (100%)
  const strategyInfo = await getStrategyInfoById(strategyId);
  console.log("strategyInfo: ", strategyInfo);
  const minDeposit = strategyInfo?.strategy?.minDeposit || null;
  if (minDeposit != null) {
    const required = minDeposit;
    if (usdtBalance < required) {
      res.send({
        status: false,
        errors: [
          isRussian
            ? `Недостаточно средств! Проверьте, чтобы средства находились на фьючерсном/торговом счете в USDT\n\nБаланс: ${usdtBalance.toFixed(
                0,
              )} USDT, минимум: ${Math.ceil(required).toFixed(0)} USDT`
            : `Insufficient funds! Make sure the funds are on the futures/trading account in USDT\n\nBalance: ${usdtBalance.toFixed(
                0,
              )} USDT, minimum: ${Math.ceil(required).toFixed(0)} USDT`,
        ],
      });
      return;
    }
  }
  res.send({
    status: true,
    messages: [
      isRussian
        ? "В течении 10 минут все процессы будут запущены. Проверьте доступный баланс на бирже"
        : "All processes will be started within 10 minutes. Check the available balance on the exchange",
    ],
  });
  console.log("[startBot] Not send info to crm------------------");
  // Временно для никиты
  // try {
  //   await crmService.updateLeadApiStarted(email);
  // } catch (error: any) {
  //   console.error("crmService.updateLeadApiStarted error: ", error?.response?.data, error?.response?.status);
  // }

  const isCreatingUntilValue = new Date(Date.now() + 30 * 60 * 1000);
  console.log(
    "[isCreatingUntil] Установка isCreatingUntil:",
    isCreatingUntilValue,
    new Date(isCreatingUntilValue).toLocaleString(),
  );
  await User.findOneAndUpdate(
    { email, api: { $elemMatch: { rev_id: apiId } } },
    {
      $set: {
        "api.$.isCreating": true,
        "api.$.isCreatingUntil": isCreatingUntilValue,
      },
    },
  );
  console.log("[startBot] startActualizationAsync------------------");
  await startActualizationAsync(apiId, email);
  await updateStatusesByApiIdAsync(apiId);
  await User.findOneAndUpdate(
    { email, api: { $elemMatch: { rev_id: apiId } } },
    {
      $set: {
        "api.$.isCreating": false,
        "api.$.isCreatingUntil": null,
      },
    },
  );
}
