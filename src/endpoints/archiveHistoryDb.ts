import { ResponseGetter } from "../shared/interfaces";
import { History } from "../models/history";
import { HistoryPnl } from "../models/historyPnl";

export async function archiveHistoryDb(_, res: ResponseGetter) {
  console.log("archiveHistoryDb: ");
  const tenDaysAgo = new Date();
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 60);
  console.log("~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~");
  const reports1 = await History.find().lean();
  console.log("reports1: ", reports1.length);
  // await History.deleteMany({ start: { $lt: tenDaysAgo.getTime() } });
  // console.log("~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~");
  // const reports2 = await History.find().lean();
  // console.log("reports2: ", reports2.length);
  // console.log("~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~");
  const reports11 = await HistoryPnl.find().lean();
  console.log("HistoryPnl1: ", reports11.length);
  // await HistoryPnl.deleteMany({ start: { $lt: tenDaysAgo.getTime() } });
  // console.log("~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~");
  // const reports21 = await HistoryPnl.find().lean();
  // console.log("HistoryPnl2: ", reports21.length);

  res.send({
    status: true,
  });
}
