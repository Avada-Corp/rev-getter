import { getQueryString, markets } from "../shared/helpers";
import { RequestPost, ResponseGetter, ResponseInterface } from "../shared/interfaces";
import { User } from "../models/user";
import axios from "axios";
import { crmService } from "../shared/crmService";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import { API_URL, PAYMENT_URL } from "../all-env";
import { sendMessage } from "../telegram";

export async function addPromoRefInfo(req: any, res: ResponseGetter) {
  const { chatId, refInfoId, refInfoSupportId, amount, promoCode } = req.body;
  console.log("promocode: ", promoCode);
  console.log("amount: ", amount);
  if (chatId == null) {
    res.send({ status: false, errors: ["No chatId received"] });
    return;
  }
  const url = API_URL + "/auth/addPromoRefInfo/";
  const { email, language } = await axios.post(url, { chatId, refInfoId, refInfoSupportId }).then((d) => d.data);

  const response: ResponseInterface = await axios
    .post(`${PAYMENT_URL}/payment/add-ref-info-balance`, {
      email,
      amount,
      explanation: promoCode,
    })
    .then((d) => d.data);
  console.log("response: ", response);
  if (!!email) {
    const usernames: UserName[] = await getUserNamesAsync();
    const user = usernames.find((u) => u.tgAccount === chatId);
    const refUser = usernames.find((u) => u.tgAccount === refInfoId);
    await sendMessage([
      "Пользователь применил промокод",
      `${email} - ${user?.username} - ${chatId} - ${promoCode}`,
      `Реферал: записано в пользователя: ${refInfoId} (${refUser?.username || "не найден"})`,
    ]);
  }
  res.send({
    status: !!email,
    data: { email, language, isBalanceUpdated: response.status, balanceUpdateMessage: response.messages?.[0] },
  });
}
