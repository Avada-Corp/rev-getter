import express from "express";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import compression from "compression";
import { createRoutes } from "./endpoints";
import { resInterceptor } from "./shared/responseInterceptor";
import { checkBotsForRemove } from "./shared/removeBotsChecker";
import { processDelayedBots } from "./endpoints/actualization/processDelayedBots";
import { IS_MAIN_SERVER, MONGO_URL, PORT } from "./all-env";
import { logRequests } from "./log";
import { HttpCacheInterceptor } from "./services/HttpCacheInterceptor";
import { updateWallets } from "./utils/updateWallets";
import { activityLogger } from "./shared/activityLogger";

var cron = require("node-cron");
var cors = require("cors");
require("console-stamp")(console);
process.on("uncaughtException", (error) => {
  console.error("[UNCAUGHT EXCEPTION] Сервер не упал:", error);
});

process.on("unhandledRejection", (reason: any, promise: any) => {
  console.error("[UNHANDLED REJECTION] Promise отклонён:", reason?.config?.url, reason?.response?.data);
  console.error("В promise:", promise);
});

new HttpCacheInterceptor();

function startApp() {
  console.info("Main App Started");
  const app = express();
  app.use(activityLogger);

  logRequests(app);

  app.use(compression());
  app.use(cors());
  app.use(resInterceptor);
  app.use(express.urlencoded({ extended: true }));
  app.use(bodyParser.urlencoded({ extended: false }));
  app.use(bodyParser.json());

  createRoutes(app);

  // Middleware для обработки ошибок Express (должен быть последним)
  app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("[EXPRESS ERROR] Ошибка обработана middleware:", error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: "Внутренняя ошибка сервера",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  });

  // cron.schedule("*/15 * * * *", updateStatusesAsync);
  // Запуск обновления статусов по 1000 каждый час для главной серверной версии
  // Перенесено в отдельный процесс
  if (IS_MAIN_SERVER === "true") {
    // cron.schedule("*/15 * * * *", updateStatusesBy1000Async);
  }
  // Запуск обработки отложенных ботов каждый день в 1:00 ночи
  cron.schedule("0 1 * * *", processDelayedBots);
  // Запуск обновления кошельков каждые 2 часа
  cron.schedule("0 */2 * * *", updateWallets);
  // Запуск проверки удаления ботов каждые 10 минут
  cron.schedule("*/10 * * * *", checkBotsForRemove);

  app.listen(PORT, () => {
    console.info("Server was started on port", PORT);
  });
}

console.log("MONGO_URL: ", MONGO_URL);
mongoose.connect(MONGO_URL || "").then(async () => {
  console.info("MongoDb was connected!");
  startApp();
  // checkBotsForRemove();
  // updateStatusesBy100Async();
  // updateWallets();
  // dbWork();
  // decodeDb();
  // addBotIds();
  // const decoder = cryptoDb.decode("22TestStringForDecode");
  // console.log("decoder: ", decoder);
  // const encoder = cryptoDb.encode(decoder);
  // console.log("encoder: ", encoder);
});
