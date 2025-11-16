import { synchronizeRevAndLocalAsync } from "../endpoints/admin/getBotsByApi";
import { User } from "../models/user";
import { cryptoDb } from "../shared/cryptoDb";

export async function editApiUserAsync({
  key,
  secret,
  name,
  exchange,
  email,
  apiId,
}: {
  key: string;
  secret: string;
  name: string;
  exchange: string;
  email: string;
  apiId: string;
}) {
  const curApi = (await User.findOne({ email, api: { $elemMatch: { rev_id: apiId } } }).lean())?.api.find(
    (a) => a.rev_id === apiId,
  );
  await User.findOneAndUpdate(
    { email, api: { $elemMatch: { rev_id: apiId } } },
    {
      $set: {
        "api.$": {
          key,
          secret: cryptoDb.decode(secret),
          name,
          market: exchange,
          rev_id: apiId,
          _id: curApi?._id,
          updatedAt: new Date(),
        },
      },
    },
  );
  await synchronizeRevAndLocalAsync(email, apiId);
}
