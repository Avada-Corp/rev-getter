import { Token, TokenSchema } from "./models/token";
import { checkIsTokenValid } from "./checkIsTokenValid";
import { getNewTokenAsync } from "./getNewToken";
import { sendMessage } from "../telegram";
import { MAIN_EMAIL } from "../all-env";

export async function getTokenAsync(): Promise<TokenSchema | null> {
  const dbToken = await Token.findOne({ email: MAIN_EMAIL });
  const { status, code } = await checkIsTokenValid(dbToken);
  if (code === 6665) {
    console.error("code: ", code);
    console.error("status: ", status);
    await sendMessage("Доступ временно заблокирован из-за подозрительной активности");
    return null;
  }
  return status ? dbToken : await getNewTokenAsync();
}
