import { StatusSchema } from "../../models/statuses";
import { getAllBotsStatusesAsync } from "../getAllBots";
// import { queue } from "./queue";

// const botReq = {
//   extra: {},
//   action: "bots.get",
//   lang: "ru",
//   version: "1.0.0",
//   data: {
//     pager: {
//       total: 1,
//       filters: {
//         statuses: [-1],
//         presets: [-1],
//         matrix: [-1],
//         algos: [-1],
//         wallets: [-1],
//         tags: [-1],
//         apikeys: [-1],
//         states: [-1],
//         exchanges: [-1],
//       },
//       sort_dir: "asc",
//       sort_column: "",
//       query: "",
//       perPage: 10,
//       page: 1,
//     },
//   },
//   build_timestamp: BUILD_TIMESTAMP,
// };
// export async function getBotStatusAsyncOld(botId: string): Promise<{ status: number | null; state: number | null }> {
//   const req = { ...botReq };
//   req.data.pager.query = botId;
//   const res = await queue.addQueueAsync(req, "При получении статуса бота " + botId);
//   const { status = null, state = null } =
//     res.data?.records?.find((r) => r.id === Number(botId) || r.id === botId) || {};
//   return { status, state };
// }

export async function getBotStatusAsync(
  botId: string,
  userEmail: string,
  preloadedStatuses?: StatusSchema[],
): Promise<{ status: number | null; state: number | null }> {
  const allStatuses: StatusSchema[] = preloadedStatuses ?? (await getAllBotsStatusesAsync(userEmail));

  const { status = null, state = null } = allStatuses.find((s) => s.botId === botId) || {};
  // console.info("botId state && status: ", userEmail, botId, state, status);
  return { status, state };
}
