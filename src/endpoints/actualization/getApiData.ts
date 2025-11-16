import { User } from "../../models/user";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";

export async function getApiData(req: RequestPost, res: ResponseGetter) {
  const apiArray = await User.find();
  const api = apiArray
    .map((a) => a.api)
    .flat()
    .map((a) => a.rev_id);
  res.send({ status: true, data: api });
}
