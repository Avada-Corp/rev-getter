import { BotSchema } from "../../models/bot";
import { getSettingsAsync } from "../helpers/getMatrix";

enum RangePercent {
  First = 0.2,
  Second = 0.5,
  Third = 0.5,
  Fourth = 0.5,
  Fifth = 0.5,
}

export async function getShortBotsByCount(baseCount: number, bots: BotSchema[]): Promise<BotSchema[]> {
  const range1 = Math.floor(baseCount * RangePercent.First) || 1;
  const range2 = Math.floor(range1 * RangePercent.Second) || 1;
  const range3 = Math.floor((range1 + range2) * RangePercent.Second) || 1;
  const range4 = Math.floor((range1 + range2 + range3) * RangePercent.Second) || 1;
  const range5 = Math.floor((range1 + range2 + range3 + range4) * RangePercent.Second) || 1;
  return bots
    .map((bot, index) => {
      let title: any = null;
      if (index < range1) {
        title = "1 очередь";
      } else if (index < range1 + range2) {
        title = "2 очередь";
      } else if (index < range1 + range2 + range3) {
        title = "3 очередь";
      } else if (index < range1 + range2 + range3 + range4) {
        title = "4 очередь";
      } else if (index < range1 + range2 + range3 + range4 + range5) {
        title = "5 очередь";
      }
      if (bot.botRefsTags == null) {
        bot.botRefsTags = [];
      }
      bot.botRefsTags.push(title);
      return title == null ? null : bot;
    })
    .filter((b): b is BotSchema => b != null)
    .slice(0, baseCount);
}
