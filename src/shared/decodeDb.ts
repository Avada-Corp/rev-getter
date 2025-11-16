import { User } from "../models/user";
import { cryptoDb } from "./cryptoDb";

export async function decodeDb(): Promise<void> {
  const allUsers = await User.find().lean();
  // console.log("allUsers: ", allUsers.length);
  // console.log("allUsers: ", allUsers.filter((u) => u.api.length).length);
  for (const user of allUsers.filter((u) => u.api.length > 100000)) {
    const apis = user.api;
    for (const api of apis) {
      //   console.log("api: ", api);
      const newSecret = cryptoDb.decode(api.secret);
      //   console.log("api.secret: ", api.secret);
      console.log("newSecret: ", newSecret);
      const updatedUser = await User.findOneAndUpdate(
        { email: user.email, api: { $elemMatch: { rev_id: api.rev_id } } },
        {
          $set: {
            "api.$": {
              key: api.key,
              secret: newSecret,
              name: api.name,
              market: api.market,
              rev_id: api.rev_id,
              _id: api._id,
              isTransferHistoryAvailable: api.isTransferHistoryAvailable,
              isCreating: api.isCreating,
              isCreatingUntil: api.isCreatingUntil,
              botIds: api.botIds,
            },
          },
        },
      );
      //   console.log("updatedUser", updatedUser);
    }
  }
  console.log("FINISH");
}
