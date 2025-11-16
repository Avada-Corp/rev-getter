import { ResponseGetter } from "../shared/interfaces";

import { RequestPost } from "../shared/interfaces";
import axios from "axios";
import { CRM_URL } from "../all-env";
import { sendMessageToUserFromMainBot } from "../telegram";

  const chatIds = {
    my: '327277912',
    denis: '2044268809',
  };

export async function crmSendToUser(req: any, res: ResponseGetter) {
  try {
    console.log("req: ", JSON.stringify(req.body));
    const reqData = req.body;
    if (reqData?.leads?.note != null) {
      const text = reqData?.leads?.note[0]?.note?.text;
      const element_id = reqData?.leads?.note[0]?.note?.element_id;
      const userInfo = await axios
        .get<{ status: boolean; data?: string }>(`${CRM_URL}/chatIdByElementId/${element_id}`)
          .then((res) => res.data);
        if (userInfo.status) {
            const chatId = userInfo.data;
            console.log('chatId: ', chatId);
            if (chatId === chatIds.my || chatId === chatIds.denis) {
                await sendMessageToUserFromMainBot(chatId, text);
            }
        }
    }
    res.status(200).send({
      status: true,
    });
  } catch (error) {
    console.log("crmSendToUser error: ", error);
    res.status(200).send({
      status: true,
    });
  }
}
