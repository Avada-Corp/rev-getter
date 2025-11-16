import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { guardRequestAsync } from "../shared/guard";

export async function getUserRefPercents(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  // console.info("getUserRefPercents is valid request: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const users = await User.find().lean();
    res.send({
      status: true,
      data: users.map((u) => ({ email: u.email, refLevels: u.refLevels || null })),
    });
  }
}
