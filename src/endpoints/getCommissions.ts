import { markets } from "../shared/helpers";
import { RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User } from "../models/user";
import { Commission } from "../models/commission";
import { guardRequestAsync } from "../shared/guard";

export async function getCommissions(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("getCommissions is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const commissions = await Commission.find();
  res.send({
    status: true,
    data: commissions,
  });
}
