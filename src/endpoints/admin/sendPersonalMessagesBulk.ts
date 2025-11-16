import axios from "axios";
import { API_URL } from "../../all-env";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { sendMessage, sendPersonalMessageToUser } from "../../telegram";
import { getUserNamesAsync, UserName } from "../../shared/getUserNameByEmail";

interface BulkMessageResult {
  email: string | null;
  username: string | null;
  status: boolean;
  errorMsg?: string;
}

function parseUserIdentifier(user: string): { type: "email" | "tg"; identifier: string } {
  if (user.includes("@tg.login")) {
    const chatId = user.replace("@tg.login", "");
    return { type: "tg", identifier: chatId };
  }
  return { type: "email", identifier: user };
}

async function getChatIdForUser(user: string): Promise<{ status: boolean; chatId?: string; email?: string }> {
  const parsed = parseUserIdentifier(user);

  if (parsed.type === "tg") {
    // Для tg.login формата, chatId уже есть в identifier
    // Нужно найти email по tgAccount
    const usernames = await getUserNamesAsync();
    const userData = usernames.find((u) => u.tgAccount === parsed.identifier);
    if (userData) {
      return { status: true, chatId: parsed.identifier, email: userData.email };
    }
    return { status: false };
  } else {
    // Для email используем API
    try {
      const url = API_URL + `/auth/getChatIdByEmail/${parsed.identifier}`;
      const response = await axios.get<{ status: boolean; data?: string }>(url);
      if (response.data.status && response.data.data) {
        return { status: true, chatId: response.data.data, email: parsed.identifier };
      }
      return { status: false };
    } catch (error) {
      console.error(`Error getting chatId for email ${parsed.identifier}:`, error);
      return { status: false };
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendPersonalMessagesBulk(req: RequestPost, res: ResponseGetter) {
  const { users, message } = req.body;

  console.log("sendPersonalMessagesBulk users: ", users);
  console.log("sendPersonalMessagesBulk message: ", message);

  if (!users || !Array.isArray(users) || users.length === 0) {
    return res.send({ status: false, errors: ["No users array received"] });
  }

  if (!message) {
    return res.send({ status: false, errors: ["No message received"] });
  }

  const results: BulkMessageResult[] = [];
  const usernames = await getUserNamesAsync();

  for (let i = 0; i < users.length; i++) {
    const user = users[i];

    // Пауза между отправками (кроме первой)
    if (i > 0) {
      await sleep(1000);
    }

    const chatIdResult = await getChatIdForUser(user);

    if (!chatIdResult.status || !chatIdResult.chatId) {
      // Не удалось получить chatId
      const userData = usernames.find((u) => u.email === user || u.tgAccount === user.replace("@tg.login", ""));
      results.push({
        email: userData?.email || user,
        username: userData?.username || null,
        status: false,
        errorMsg: "ChatId not found",
      });
      continue;
    }

    // Отправляем сообщение
    const { status, errorMsg } = await sendPersonalMessageToUser(message, chatIdResult.chatId);

    // Находим данные пользователя
    let userData: UserName | undefined;
    if (chatIdResult.email) {
      userData = usernames.find((u) => u.email === chatIdResult.email);
    }
    if (!userData && chatIdResult.chatId) {
      userData = usernames.find((u) => u.tgAccount === chatIdResult.chatId);
    }

    const email = chatIdResult.email || userData?.email || user;
    const username = userData?.username || null;

    // Сохраняем статус только если успешно
    if (status) {
      const messageLog = `Сообщение пользователю с текстом "${message}" в чат ${chatIdResult.chatId} - ${
        username || email
      } отправлено успешно`;
      await sendMessage(messageLog);
    } else {
      const messageLog = `Не удалось отправить сообщение пользователю с текстом "${message}" в чат ${
        chatIdResult.chatId
      } - ${username || email}`;
      await sendMessage(messageLog);
    }

    results.push({
      email,
      username,
      status,
      errorMsg: status ? undefined : errorMsg,
    });
  }

  return res.send({ status: true, data: results });
}
