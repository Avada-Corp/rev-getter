// import { User } from "../models/user";
// // import { users } from "./users";

// export async function addBotIds() {
//   let counter = 0;
//   for (const u of users.filter((a) => a.api.length > 100000)) {
//     for (const api of u.api.filter((r) => r.botIds.length > 0)) {
//       //   const newApi = {
//       //     ...api,
//       //     botIds: api.botIds,
//       //   };
//       for (const b of api.botIds) {
//         counter++;
//         // const upUs2 = await User.findOneAndUpdate(
//         //   { email: u.email, api: { $elemMatch: { rev_id: api.rev_id } } },
//         //   {
//         //     $push: {
//         //       "api.$.botIds": {
//         //         bot_id: b.bot_id,
//         //         rev_id: b.rev_id,
//         //         algo: b.algo,
//         //         tags: b.tags,
//         //       },
//         //     },
//         //   },
//         // );
//       }
//     }
//   }
// }
