import { User } from "../models/user";
import { cryptoDb } from "../shared/cryptoDb";

export async function addApiToUserAsync({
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
  const api = {
    key,
    secret: cryptoDb.decode(secret),
    name,
    market: exchange,
    rev_id: apiId,
  };
  const user = await User.findOneAndUpdate(
    { email },
    {
      $push: { api },
      $set: { updatedAt: new Date() },
    },
    {
      new: true,
      upsert: true,
    },
  );
  return user;
}
