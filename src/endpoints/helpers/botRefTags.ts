import { MAIN_PREFIX } from "../../all-env";
import { getUserNameByEmail } from "../../shared/getUserNameByEmail";
import { getRand } from "../../shared/helpers";
import { addTagAsync } from "../createBot/addTag";
import { getSettingsAsync } from "./getMatrix";
import { getObfString } from "./getNewBotName";

interface Tag {
  id: string | number;
  title: string;
}

export async function getBotTagsAsync(email: string, curTags: any[]): Promise<string[]> {
  const obfUserName = getObfString(await getUserNameByEmail(email));
  return [...curTags, `${MAIN_PREFIX}_${obfUserName}`];
}

export async function addBotRefTags(baseTags: string[], rev_id: string): Promise<void> {
  const tags: Tag[] = (await getSettingsAsync(""))?.data?.tags || [];
  const curTags: Tag[] = baseTags.map((t) => {
    const exTag = tags.find((tg) => tg.title === t);
    if (exTag != null) {
      return exTag;
    }
    return { id: "__new_tag_" + getRand(7), title: t };
  });

  await addTagAsync({ rev_id, curTags, userEmail: "" });
}
