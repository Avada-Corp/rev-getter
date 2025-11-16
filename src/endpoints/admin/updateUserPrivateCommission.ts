import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { guardRequestAsync } from "../../shared/guard";

export async function updateUserPrivateCommission(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("updatePrivateCommission is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { email, percent, absolute } = req.body;
  if (email == null || (percent == null && absolute == null)) {
    res.send({ status: false, errors: ["No email or commission received"] });
    return;
  }
  const user = await User.findOneAndUpdate(
    { email },
    {
      privateCommission: {
        percent,
        absolute,
      },
    },
  );
  res.send({ status: true, data: user });
}
