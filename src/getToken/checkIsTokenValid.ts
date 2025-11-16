import axios from "axios";
import { TokenSchema } from "./models/token";
import { sendMessageFromRes } from "../telegram";
import { BUILD_TIMESTAMP } from "../all-env";

export async function checkIsTokenValid(tokenSchema: TokenSchema | null): Promise<{ status: boolean; code: number }> {
  if (tokenSchema == null) {
    return { status: false, code: 0 };
  }
  const { token, cookie } = tokenSchema;
  if (token == null || cookie == null) {
    return { status: false, code: 0 };
  }
  const res = await axios
    .post(
      "https://app.revenuebot.io/private/api",
      {
        token,
        extra: {},
        action: "dashboard.getRefs",
        lang: "ru",
        version: "1.0.0",
        data: {},
        build_timestamp: BUILD_TIMESTAMP,
      },
      {
        headers: {
          Cookie: cookie,
          "Content-Type": "text/plain",
        },
      },
    )
    .then((v) => v.data)
    .catch((error) => {
      if (error.code === "ECONNABORTED") {
        console.error("Request timed out");
      } else {
        console.error(error.message);
      }
      return {
        status: false,
        code: 0,
      };
    });
  sendMessageFromRes(res, "При проверке валидности токена", "");
  return { status: res.status, code: res.code };
}
