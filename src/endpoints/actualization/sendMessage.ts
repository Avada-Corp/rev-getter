import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { sendMessage } from "../../telegram";

export async function sendMessageToTg(req: RequestPost, res: ResponseGetter) {
  const { text, isSilent } = req.body;
  if (text != null) {
    sendMessage(text, false, isSilent || false);
  }
  res.send({ status: true });
}
