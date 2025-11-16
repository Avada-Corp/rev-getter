import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { guardRequestAsync } from "../../shared/guard";

export async function updateUserRefPercents(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("updateUserRefPercents is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { email, refPercent1, refPercent2, refPercent3 } = req.body;
  if (email == null || (refPercent1 == null && refPercent2 == null && refPercent3 == null)) {
    res.send({ status: false, errors: ["No email or one of percent received"] });
    return;
  }
  const user = await User.findOneAndUpdate(
    { email },
    {
      refLevels: {
        refPercent1,
        refPercent2,
        refPercent3,
      },
    },
  );
  res.send({ status: true, data: user });
}
