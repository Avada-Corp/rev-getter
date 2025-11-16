import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { guardRequestAsync } from "../../shared/guard";

export async function updateCommissionFrequency(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("updateCommissionFrequency is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { email, commissionType } = req.body;
  if (email == null || (commissionType != "weekly" && commissionType != "monthly")) {
    res.send({ status: false, errors: ["No email or one of commission frequency received"] });
    return;
  }
  const user = await User.findOneAndUpdate(
    { email },
    {
      commissionType,
    },
  );
  res.send({ status: true, data: user });
}
