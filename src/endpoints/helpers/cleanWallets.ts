// import { timeout } from "../../shared/helpers";
// import { getAllBotsAsync } from "../getAllBots";
// import { queue } from "./queue";

// interface Wallet {
//   exchange: 41;
//   comment: "";
//   currency: "usdt";
//   amount: 167;
//   date_updated: "2023-01-30 19:56:13";
//   status: 1;
//   id: 366304;
//   date_created: "2023-01-30 19:56:13";
//   name: "vaximus2021 Bybit SPOT DOT long 167 USDT";
//   type: 1;
// }

// export async function cleanWalletsAsync(): Promise<void> {
//   const res = await queue.addQueueAsync({
//     settings: {
//       token: "0fdd490d-5279-11eb-9ff2-f821b797c1d1",
//       extra: {},
//       action: "wallets.get",
//       lang: "ru",
//       version: "1.0.0",
//       data: {
//         pager: {
//           sort_column: "",
//           query: "",
//           perPage: "*",
//           total: 58,
//           filters: { exchanges: [-1], currencies: [-1], types: [-1], statuses: [-1], pairs: [-1], apikeys: [-1] },
//           page: 58,
//           sort_dir: "asc",
//         },
//       },
//       build_timestamp: BUILD_TIMESTAMP,
//     },
//     textRes: "При получении кошельков",
//     userEmail: "",
//   });
//   const allWallets: Wallet[] = res.data?.records || [];
//   const allBots: string[] = (await getAllBotsAsync("")).data.records.map((r) => r.wallet.match(/(.+) \(.+\)/)[1]);
//   const walletsWOBot = allWallets.filter((w) => !allBots.includes(w.name));
//   const array_size = 10;
//   const sliced_array: Wallet[][] = [];
//   for (let i = 0; i < walletsWOBot.length; i += array_size) {
//     sliced_array.push(walletsWOBot.slice(i, i + array_size));
//   }
//   for (const pack of sliced_array) {
//     const packIds = pack.map((p) => p.id);
//     await queue.addQueueAsync({
//       settings: {
//         token: "0fdd490d-5279-11eb-9ff2-f821b797c1d1",
//         extra: {},
//         action: "wallets.delete",
//         lang: "ru",
//         version: "1.0.0",
//         data: { ids: packIds },
//         build_timestamp: BUILD_TIMESTAMP,
//       },
//       textRes: "Удаление пачки кошельков",
//       userEmail: "",
//       reqTimeoutSec: 30,
//     });
//     await timeout(15000);
//   }
// }
