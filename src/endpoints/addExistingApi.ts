import { addApiToUserAsync } from "../apiCreator/addApiToUser";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { sendMessage } from "../telegram";
import { findExistingApiAsync } from "../apiCreator/addExistingApi";
import { User } from "../models/user";
import { synchronizeRevAndLocalAsync } from "./admin/getBotsByApi";

export async function addExistingApi(req: RequestPost, res: ResponseGetter) {
  const { key, secret, name, exchange, email } = req.body;
  if (key == null || secret == null || name == null || exchange == null || email == null) {
    res.send({ status: false, errors: ["No full info received"] });
    return;
  }

  const isApiInBase = (await User.findOne({ "api.key": key })) != null;
  if (isApiInBase) {
    res.send({ status: false, errors: ["Api already in database"] });
    return;
  }
  const exApi = await findExistingApiAsync(key, email);
  const { apiId = null, status } = exApi || {};
  if (status && apiId != null) {
    sendMessage([
      "New api added",
      `email - ${email}`,
      `name - ${name}`,
      `key - ${key}`,
      `secret - ${secret?.slice(0, 5)}...`,
    ]);
    await addApiToUserAsync({ key, secret, name, exchange, email, apiId: `${apiId}` });
    await synchronizeRevAndLocalAsync(email, `${apiId}`);
    // TODO send all api data
    res.send({ status: true, messages: ["Api added to database successfully"], data: apiId });
  } else if (status) {
    res.send({ status: false, errors: ["Cant get api from base"] });
  } else {
    res.send({ status: false, errors: ["Cant get api from base"] });
  }
}
