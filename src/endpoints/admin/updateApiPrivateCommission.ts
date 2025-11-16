import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { guardRequestAsync } from "../../shared/guard";

export async function updateApiPrivateCommission(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("updatePrivateCommission is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { apiKey, percent, absolute } = req.body;
  if (apiKey == null || (percent == null && absolute == null)) {
    res.send({ status: false, errors: ["No apiId or commission received"] });
    return;
  }
  const api = (await User.findOne({ "api.key": apiKey }))?.api.find((a) => a.key === apiKey);
  if (api != null) {
    const newApiVal = {
      key: api.key,
      secret: api.secret,
      name: api.name,
      market: api.market,
      rev_id: api.rev_id,
      _id: api._id,
      isCreating: api.isCreating,
      isCreatingUntil: api.isCreatingUntil,
      botIds: api.botIds,
      privateCommission: {
        percent,
        absolute,
      },
    };
    const data = await User.updateOne(
      {
        "api.key": apiKey,
      },
      {
        $set: {
          "api.$": newApiVal,
        },
      },
    );
    res.send({ status: true, data });
    return;
  }
  res.send({ status: false, errors: ["Can't find api by key"] });
}
