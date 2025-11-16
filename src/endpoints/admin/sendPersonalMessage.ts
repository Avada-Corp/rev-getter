import axios from "axios";
import { API_URL } from "../../all-env";
import { getQueryString } from "../../shared/helpers";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { sendMessage, sendPersonalMessageToUser } from "../../telegram";
import { getUserNamesAsync } from "../../shared/getUserNameByEmail";

export async function sendPersonalMessage(req: RequestPost, res: ResponseGetter) {
  const { email, message } = req.body;
  console.log("sendPersonalMessage email: ", email);
  console.log("sendPersonalMessage message: ", message);
  if (message != null) {
    const url = API_URL + `/auth/getChatIdByEmail/${email}`;
    console.log("url: ", url);
    const chatId = await axios.get(url).then((d) => d.data);
    console.log("chatId: ", chatId);
    if (chatId.status) {
      const { status, errorMsg } = await sendPersonalMessageToUser(message, chatId.data);
      const usernames = await getUserNamesAsync();
      const username = usernames.find((user) => user.email === email)?.username;
      const messageLog = status
        ? `Сообщение пользователю с текстом "${message}" в чат ${chatId.data} - ${username} отправлено успешно`
        : `Не удалось отправить сообщение пользователю с текстом "${message}" в чат ${chatId.data} - ${username}`;
      await sendMessage(messageLog);
      return res.send({ status, errors: [errorMsg] });
    }
  }
  return res.send({ status: false });
}
