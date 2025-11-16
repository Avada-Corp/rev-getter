import { getQueryString, markets } from "../shared/helpers";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import axios from "axios";
import { crmService } from "../shared/crmService";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import { API_URL, IS_WEEKLY_REPORTS_BY_DEFAULT } from "../all-env";
import { sendMessage } from "../telegram";

async function isUserInactiveAsync(email: string, lifeTime: number): Promise<boolean> {
  const isLifetimeBiggerThanHalfYear = lifeTime > 1000 * 60 * 60 * 24 * 180;
  if (isLifetimeBiggerThanHalfYear) {
    const users = await User.find();
    const userInDb = users.find((u) => {
      return u.email === email;
    });
    return userInDb ? userInDb.api.length === 0 : true;
  }
  return false;
}

export async function getUserByTg(req: any, res: ResponseGetter) {
  const { chatId, userName, refInfoId, refInfoSupportId, startPayload } = req.query;
  if (chatId == null) {
    res.send({ status: false, errors: ["No chatId received"] });
    return;
  }
  const url = API_URL + "/auth/getEmailByTg/" + `?${getQueryString({ chatId, userName, refInfoId, refInfoSupportId })}`;
  const { email, isCreated, language, refId, lifeTime } = await axios.get(url).then((d) => d.data);
  console.info("getTg: ", chatId, userName, "> isCreated:", email, isCreated, language, refId, "lifeTime", lifeTime);
  if (isCreated || (await isUserInactiveAsync(email, lifeTime))) {
    const usernames: UserName[] = await getUserNamesAsync();
    const refUser = usernames.find((u) => u.tgAccount === refId);
    const payloadUser = usernames.find((u) => u.tgAccount === startPayload);
    const refUserName = refUser?.username || refUser?.tgAccount || null;
    if (isCreated) {
      await sendMessage([
        "Новый пользователь через телеграм",
        `${userName} - ${chatId} - ${email}`,
        `Реферал: данные из команды старт: ${startPayload} (${
          payloadUser?.username || "не найден"
        }), записано в пользователя: ${refId} (${refUser?.username || "не найден"})`,
      ]);
      const newCommissionUser = await User.findOneAndUpdate(
        { email },
        { commissionType: IS_WEEKLY_REPORTS_BY_DEFAULT === "true" ? "weekly" : "monthly" },
        {
          new: true,
          upsert: true,
        },
      );
      console.log("newCommissionUser: ", newCommissionUser);
    }
    let refLink = "";
    if (refUserName != null) {
      refLink = `https://t.me/${refUserName.replace("@", "")}`;
    }
    const newUser = {
      chatId,
      username: userName,
      refLink,
    };
    try {
      const postNewUser = await crmService.postNewUser(newUser);
      const { status, leadId } = postNewUser;
      if (status) {
        const leadUser = await User.findOneAndUpdate(
          { email },
          { leadId },
          {
            new: true,
            upsert: true,
          },
        );

        const url = API_URL + "/auth/updateLifeTime";
        const { status } = await axios.post(url, { chatId }).then((d) => d.data);
        console.info("add leadId to User: ", leadUser, url, status);
      }
    } catch (error: any) {
      console.error("crmService.postNewUser error: ", error?.response?.data, error?.response?.status);
    }
  }
  res.send({
    status: !!email,
    data: {
      email,
      isCreated,
      language,
    },
  });
}

export async function addReferralId(req: RequestPost, res: ResponseGetter) {
  const { refInfo, email } = req.body;
  if (!email || !refInfo.id) {
    res.send({ status: false, errors: ["No full data received"] });
    return;
  }
  const url = API_URL + "/auth/addReferral";
  const isAddedRef: boolean = await axios.post(url, { refInfo, email }).then((d) => d.data);
  res.send({ status: isAddedRef });
}

export async function updateLanguageByUser(req: RequestPost, res: ResponseGetter) {
  const { language, chatId } = req.query;
  if (!chatId || !language) {
    res.send({ status: false, errors: ["No full data received"] });
    return;
  }
  const url = API_URL + "/auth/updateLanguage";
  const isLangUpdated: boolean = await axios.post(url, { language, chatId }).then((d) => d.data);
  res.send({ status: isLangUpdated });
}

export async function getTgInfoByRefId(req: RequestPost, res: ResponseGetter) {
  const refId = req.params.refId;
  if (refId == null) {
    res.send({ status: false, errors: ["No refId received"] });
    return;
  }
  const url = API_URL + "/auth/getTgInfoByRefId/" + refId;
  const refs = await axios.get(url).then((d) => d.data);
  res.send({
    status: true,
    data: refs,
  });
}

export async function checkUserByTg(req: any, res: ResponseGetter) {
  const { chatId } = req.query;
  if (chatId == null) {
    res.send({ status: false, errors: ["No chatId received"] });
    return;
  }
  const url = API_URL + "/auth/checkUserByTg/" + `?${getQueryString({ chatId })}`;
  const { isExistUser, email, language, refData } = await axios.get(url).then((d) => d.data);
  res.send({ status: isExistUser, data: { isExistUser, email, language, refData } });
}

export async function createUserByTg(req: any, res: ResponseGetter) {
  const { chatId, userName, baseRefId } = req.query;
  if (chatId == null) {
    res.send({ status: false, errors: ["No chatId received"] });
    return;
  }
  const url = API_URL + "/auth/createUserByTg/" + `?${getQueryString({ chatId, userName, baseRefId })}`;
  const { email, language, refId } = await axios.get(url).then((d) => d.data);
  const usernames: UserName[] = await getUserNamesAsync();
  const refUser = usernames.find((u) => u.tgAccount === refId);
  await sendMessage([
    "Новый пользователь через телеграм",
    `${userName} - ${chatId} - ${email}`,
    `Реферал: нет, записано в пользователя: ${refId} (получен ответ от сервера) (${refUser?.username || "не найден"})`,
  ]);
  res.send({ status: !!email, data: { email, language } });
}
