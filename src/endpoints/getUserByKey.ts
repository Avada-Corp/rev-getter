import { markets } from "../shared/helpers";
import { RequestGetter, RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User } from "../models/user";
import axios from "axios";

export async function getUserByKey(req: any, res: ResponseGetter) {
  const key = req.params.key;
  if (key == null) {
    res.send({ status: false, errors: ["No key received"] });
    return;
  }
  const user = await User.findOne({ api: { $elemMatch: { key } } });
  res.send({
    status: !!user,
    data: user?.email || "",
  });
}
