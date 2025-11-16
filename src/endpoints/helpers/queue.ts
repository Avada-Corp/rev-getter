import axios from "axios";
import { getTokenAsync } from "../../getToken";
import { BullResponse } from "../../shared/interfaces";
import { timeout } from "../../shared/helpers";
import { sendMessageFromRes } from "../../telegram";
import { getUserNameByEmail } from "../../shared/getUserNameByEmail";
import { IS_SEND_UNIMPORTANT_MESSAGE } from "../../all-env";

interface Task {
  request: any;
  resolve: (value: unknown) => void;
  timeout: number;
  isNotWaitingEnd: boolean;
  isImportantMessage: boolean;
  isShowServerMessage: boolean;
  textRes: string;
  userEmail: string;
}

interface AddQueue {
  settings: any;
  textRes: string;
  reqTimeoutSec?: number;
  isNotWaitingEnd?: boolean;
  isLog?: boolean;
  isShowServerMessage?: boolean;
  isImportantMessage: boolean;
  userEmail: string;
}
class Queue {
  private lastRequestTime: number = 0;
  private tasks: Task[] = [];

  constructor(private requestTimeoutSec: number) {
    this.tasksChecker();
  }

  async tasksChecker() {
    do {
      const task: Task | null = this.tasks.shift() || null;
      if (task != null) {
        const {
          request,
          resolve,
          timeout: timeoutMs,
          isNotWaitingEnd,
          textRes,
          userEmail,
          isImportantMessage,
          isShowServerMessage,
        } = task;
        const timeDiff = new Date().getTime() - this.lastRequestTime;
        const reqTimeout = timeoutMs - timeDiff;
        await timeout(reqTimeout);
        this.lastRequestTime = new Date().getTime();
        if (isNotWaitingEnd) {
          this.makeJobAsync(request, textRes).then(async (res) => {
            sendMessageFromRes(res, textRes, await getUserNameByEmail(userEmail));
            resolve(res);
          });
        } else {
          try {
            const res: any = await this.makeJobAsync(request, textRes);
            if (isShowServerMessage) {
              console.log("res: ", res);
            }
            if ((res as any).code === 9999 && (res as any).msg?.includes("Неверные данные")) {
              res.postMessages = ["Неверные данные"];
            }
            if (IS_SEND_UNIMPORTANT_MESSAGE || (!IS_SEND_UNIMPORTANT_MESSAGE && isImportantMessage)) {
              await sendMessageFromRes(res, textRes, await getUserNameByEmail(userEmail));
            }
            resolve(res);
          } catch (error) {
            console.error(task.textRes + "makeJobAsync error: ", error);
            resolve({
              status: false,
              data: null,
            });
          }
        }
      } else {
        await timeout(this.requestTimeoutSec * 1000);
      }
    } while (true);
  }

  async makeJobAsync<T>(settings: any, textRes: string): Promise<BullResponse<T>> {
    const { token, cookie } = (await getTokenAsync()) || {};
    if (cookie == null || token == null) {
      return {
        status: false,
        data: null,
      };
    }
    const req = { ...settings, token };
    try {
      const res = await axios
        .post("https://app.revenuebot.io/private/api", req, {
          headers: {
            Cookie: cookie,
            "Content-Type": "text/plain",
          },
        })
        .then((v) => v.data);
      return res;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error(
          "Axios request error: ",
          textRes,
          error.response?.status,
          error.response?.config?.url,
          error.response?.config?.data?.action,
        );
      } else {
        console.error("makeJobAsync error: ", error);
      }
      return {
        status: false,
        data: null,
      };
    }
  }

  async addQueueAsync({
    settings,
    textRes,
    reqTimeoutSec = this.requestTimeoutSec,
    isNotWaitingEnd = false,
    userEmail,
    isLog = true,
    isImportantMessage,
    isShowServerMessage = false,
  }: AddQueue): Promise<any> {
    if (isLog) {
      console.info(">>>>>>>>>>>>> ", textRes, " <<<<<<<<<<");
    }
    return new Promise(async (resolve) => {
      const startTime = Date.now();
      this.tasks.push({
        request: settings,
        resolve: async (value) => {
          const executionTime = Date.now() - startTime;
          const response = value as BullResponse<any>;

          if (isLog) {
            const status = response?.status ? "SUCCESS" : "FAILED";
            const dataSummary = response?.data
              ? typeof response.data === "object"
                ? Object.keys(response.data).length > 0
                  ? `Data: ${Object.keys(response.data).length} fields`
                  : "Empty data"
                : `Data: ${typeof response.data}`
              : response;

            console.info(`[${textRes}] ${status} | Time: ${executionTime}ms | ${dataSummary}`);
          }

          resolve(value);
        },
        textRes,
        timeout: reqTimeoutSec * 1000,
        isNotWaitingEnd,
        userEmail,
        isImportantMessage,
        isShowServerMessage,
      });
    });
  }
}

export const queue = new Queue(0.5);
