import { BotRemoveSchema } from "../../models/botRemove";
import { User } from "../../models/user";

export async function removeBotFromDb(bot: BotRemoveSchema): Promise<void> {
  const { rev_id, api_id } = bot;
  const removedBot = await User.findOneAndUpdate(
    { "api.rev_id": api_id },
    {
      $pull: {
        "api.$.botIds": {
          rev_id: rev_id,
        },
      },
    }
  );
}
