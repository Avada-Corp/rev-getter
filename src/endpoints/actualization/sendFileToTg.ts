import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { sendFiles } from "../../telegram";

export async function sendFileToTg(req: RequestPost, res: ResponseGetter) {
  const { filePath } = req.body;
  if (filePath != null) {
    await sendFiles(`../../backupsDb/${filePath}`);
  }
  res.send({ status: true });
}
