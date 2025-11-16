import { createApi } from "./createApi";
import { deleteAdminBots } from "./admin/deleteBots";
import { deleteApi } from "./deleteApi";
import { editApi } from "./editApi";
import { getAdminBots } from "./admin/getBots";
import { getAdminUsers } from "./admin/getUsers";
import { getBotStrategies } from "./admin/getBotStrategies";
import { getBotStrategyInfo } from "./admin/getBotStrategyInfo";
import { getAllApi, getAllApiByApi, updateTransferStatus } from "./getAllApi";
import { patchAdminBots } from "./admin/patchBots";
import { startBot } from "./startBot";
import { stopBot } from "./stopBot";
import { Express } from "express";
import { getBotSettingsInfo } from "./helpers/getMatrix";
import { getCountWalletSize } from "./helpers/getCountWalletSize";
import { saveAllBots } from "./admin/saveAllBots";
import { updateBotsDbByApiAsync } from "./admin/getBotsByApi";
import { updateAllBotsByAllApis } from "./admin/updateAllBotsByAllApis";
import { fullStopBot } from "./fullStopBot";
import { addExistingApi } from "./addExistingApi";
import { getApiBalance } from "./actualization/getApiBalance";
import { getApiData } from "./actualization/getApiData";
import { getWantedBots } from "./actualization/getWantedBots";
import { getBotsToStop } from "./actualization/getBotsToStop";
import { getBotsToAdd } from "./actualization/getBotsToAddAsync";
import { stopBots } from "./actualization/stopBots";
import { createBots } from "./actualization/createBots";
import { startBots } from "./actualization/startBots";
import { updateBots } from "./actualization/updateBot";
import { sendMessageToTg } from "./actualization/sendMessage";
import { getAllStatuses } from "./getAllStatuses";
import {
  addReferralId,
  checkUserByTg,
  createUserByTg,
  getTgInfoByRefId,
  getUserByTg,
  updateLanguageByUser,
} from "./tgUserInfo";
import { getUserByKey } from "./getUserByKey";
import { getReports } from "./getReports";
import { getUserNames } from "../shared/getUserNameByEmail";
import { updateRevApi } from "./actualization/updateRevApi";
import { getEmptyUsers } from "./getEmptyUsers";
import { getCommissions } from "./getCommissions";
import { updateApiPrivateCommission as updateApiPrivateCommission } from "./admin/updateApiPrivateCommission";
import { getUsersCommissions, getUsersCommissionsByType } from "./getUserCommissions";
import { getApiCommissions, getSoloApiCommissions } from "./getApiCommissions";
import { updateUserPrivateCommission } from "./admin/updateUserPrivateCommission";
import { updateUserRefPercents } from "./admin/updateUserRefPercents";
import { updateUserRole } from "./admin/updateUserRole";
import { getUserRefPercents } from "./getUserRefPercents";
import { createPayment } from "./createPayment";
import { getReferralsByEmail, getReferrer, getReferrersByEmail } from "./getReferrer";
import { updateCommissionFrequency } from "./admin/updateCommissionFrequency";
import { getAllFullBalances } from "./getAllFullBalances";
import { getPnlReports } from "./getPnlReports";
import { getAllTradePairs } from "./getAllTradePairs";
import { getWallets } from "./admin/getWallets";
import {
  getClearPnlReportsWithoutDoubts,
  getPnlReportsUsers,
  getSoloPnlReportsWithoutDoubts,
  getSoloPnlReportsWithoutDoubtsByUsername,
} from "./getClearPnlReportsWithoutDoubts";
import { getAllReferrers, getUserReferrers } from "./getAllReferrers";
import { sendCommission } from "./sendCommission";
import { topUpBalance } from "./admin/topUpBalance";
import { withdrawBalance } from "./admin/withdrawRefBalance";
import { checkBotsWallets } from "./checkBotsWallets";
import { getAllUsersCommissions } from "./getAllUsersCommissions";
import { crmSendToUser } from "./crmSendToUser";
import { getLastCommissions, getLastUserCommission } from "./getLastCommissions";
import { updateCommissionTypeMigration } from "./updateCommissionTypeMigration";
import { getLastReportCommissions } from "./admin/getLastReportCommissions";
import { getAllApiCommissions } from "./getAllApiCommissions";
import { getOpenPositionByApi } from "./admin/getOpenPosition";
import { closePosition } from "./admin/closePosition";
import { getWalletBalance } from "./getWalletBalance";
import { cancelOrder } from "./admin/cancelOrder";
import { updateUserRef } from "./updateUserRef";
import { addWalletPayment } from "./addWalletPayment";
import { cancelAllOrders } from "./admin/cancelAllOrders";
import { sendPersonalMessage } from "./admin/sendPersonalMessage";
import { sendPersonalMessagesBulk } from "./admin/sendPersonalMessagesBulk";
import { updateApiDates } from "./admin/updateApiDates";
import { getWalletHistory } from "./admin/getWalletHistory";
import { generateCommissionPdf } from "./admin/generateCommissionPdf";
import { getWalletDetails } from "./admin/getWalletDetails";
import { userCommissionReport } from "./admin/userCommissionReport";
import { sendWalletReportTemporary } from "./admin/sendWalletReportTemporary";
import { sendNegativeBalancesDataToUser } from "./admin/sendNegativeBalancesDataToUser";
import {
  getUserPnlReports,
  getUserPnlReportsByEmail,
  getUserPnlReportsNoDoubts,
  getUserPnlReportsNoDoubtsNikita,
} from "./getUserPnlReports";
import { generateCharts } from "./generateCharts";
import { sendKeyReminderMessage } from "./sendKeyReminderMessage";
// import { getWalletForUser } from "../shared/getWalletForUser";
import { postbackPayment } from "./postbackPayment";
import {
  getPromocodes,
  generatePromocodes,
  deactivatePromocode,
  deletePromocode,
  activatePromocode,
} from "./admin/getPromocodes";
import { getPromocodeInfo } from "../shared/getPromocodeInfo";
import { addPromoRefInfo } from "./addPromoRefInfo";
import { getUserWallets } from "./getUserWallets";
import { createWallet } from "./createWallet";
import { getBotStatus } from "./getBotStatus";
import { startExistingBotsAsync } from "./admin/startExistingBotsAsync";
import { bulkStartBots, bulkStopBots } from "./admin/bulk";
import { getPartners } from "./admin/getPartners";
import { createPartner } from "./admin/createPartner";
import { updatePartner } from "./admin/updatePartner";
import { deletePartner } from "./admin/deletePartner";
import { sendCommissionReport } from "./sendCommissionReport";
import { sendWalletReport } from "./sendWalletReport";
import { calculateCommission } from "./calculateCommission";
import { deleteUserResults } from "./deleteUserResults";
import {
  updateUserFreezePeriod,
  removeUserFreezePeriod,
  getDefaultFreezePeriod,
  updateDefaultFreezePeriod,
  setUserFreezeCreditStatus,
} from "./admin/freezeEndpoints";
import { IS_MAIN_SERVER, MAIN_PARTNER_URL } from "../all-env";
import { deleteTestUser } from "./deleteTestUser";
import { deleteTestUserTransactions } from "./deleteTestUserTransactions";
import { addTestUserAdminRight } from "./addTestUserAdminRight";
import { getCommissionText, updateCommissionText } from "./admin/commission-text";
import { sendXlsxReport } from "./sendXlsxReport";
import { sendPdfReport } from "./sendPdfReport";
import multer from "multer";
import { editBotStrategy } from "./admin/editBotStrategy";
import { getComplexBalanceInfoByRevIdAsync } from "./helpers/getBalance";
import { copyStrategySettings } from "./admin/copyStrategySettings";
import { setApiStrategy } from "./admin/setApiStrategy";
import { updateStrategyMoneyPolicy } from "./admin/updateStrategyMoneyPolicy";
import { getScenes } from "./admin/getScenes";
import { updateScenes } from "./admin/updateScenes";
import { updateScene } from "./admin/updateScene";
import { createScene } from "./admin/createScene";
import { deleteScene } from "./admin/deleteScene";
import { getAllInteractions } from "./getAllInteractions";
import { getInteractionsByChatId } from "./getInteractionsByChatId";

// Настройка multer для обработки файлов в памяти
const upload = multer({ storage: multer.memoryStorage() });

function actualizationRoutes(app: Express) {
  app.post("/actualization/createBots", createBots);
  // app.post("/actualization/getApiData", getApiData);
  app.post("/actualization/getApiBalance", getApiBalance);
  app.post("/actualization/getBotsToAdd", getBotsToAdd);
  app.post("/actualization/getBotsToStop", getBotsToStop);
  app.post("/actualization/updateBotsByDb", updateBotsDbByApiAsync);
  app.post("/actualization/startExistingBotsAsync", startExistingBotsAsync);
  app.post("/actualization/getWantedBots", getWantedBots);
  app.post("/actualization/startBots", startBots);
  app.post("/actualization/stopBots", stopBots);
  app.post("/actualization/updateBots", updateBots);
  app.post("/actualization/sendMessage", sendMessageToTg);
  // crypto-api
  app.post("/actualization/updateRevApi", updateRevApi);
}

function adminRoutes(app: Express) {
  // site
  app.get("/admin/getCommissions", getCommissions);
  // site
  app.get("/admin/getUsersCommissions", getUsersCommissionsByType);
  // site
  app.post("/admin/updateUserRef", updateUserRef);
  // Обновление дат API
  app.post("/admin/updateApiDates", updateApiDates);
  // Новый эндпоинт для редактирования стратегии
  app.post("/admin/botStrategy/edit", editBotStrategy);
  // Копирование настроек ботов между стратегиями
  app.post("/admin/copyStrategySettings", copyStrategySettings);
  // Установка стратегии для API ключа
  app.post("/admin/setApiStrategy", setApiStrategy);
  // Обновление money policy стратегии
  app.post("/admin/strategyMoneyPolicy/update", updateStrategyMoneyPolicy);
  // Получение списка сцен
  app.get("/admin/scenes", getScenes);
  // Обновление списка сцен
  app.post("/admin/scenes", updateScenes);
  // Обновление одной сцены
  app.post("/admin/scene", updateScene);
  // Создание новой сцены
  app.post("/admin/scenes/create", createScene);
  // Удаление сцены
  app.delete("/admin/scenes", deleteScene);
}

function apiRoutes(app: Express) {
  // crypto-api-service
  app.get("/api/getAllApi", getAllApiByApi);
  // crypto-api-service
  app.get("/api/getAllTradePairs", getAllTradePairs);
  // crypto-api-service
  app.post("/api/updateTransferStatus", updateTransferStatus);
  // crypto-api-service
  app.post("/api/sendKeyReminderMessage", sendKeyReminderMessage);
  app.get("/api/getUserByKey/:key", getUserByKey);

  // site
  app.post("/api/getClearPnlReportsWithoutDoubts", getClearPnlReportsWithoutDoubts);

  // site
  app.post("/api/getPnlReportsUsers", getPnlReportsUsers);

  // site
  app.post("/api/getSoloPnlReportsWithoutDoubts", getSoloPnlReportsWithoutDoubts);

  // site
  app.post("/api/getSoloPnlReportsWithoutDoubtsByUsername", getSoloPnlReportsWithoutDoubtsByUsername);

  // site
  // crypto
  // payments
  app.get("/api/getUsernames", getUserNames);
  // crypto
  app.get("/api/getLastCommissions", getLastCommissions);
  // crypto
  app.get("/api/getLastUserCommissions/:email", getLastUserCommission);

  // site
  app.get("/api/getApiCommissions", getApiCommissions);
  // site
  app.get("/api/getUserCommissions", getUsersCommissions);
  // crypto-api-server NEW ROUTE
  app.get("/api/getAllUsersCommissions/:toDate", getAllUsersCommissions);
  // crypto-api-server NEW ROUTE
  app.get("/api/getAllApiCommissions/:toDate", getAllApiCommissions);
  // site
  app.get("/api/getUserRefPercents", getUserRefPercents);
  // site
  // crypto-api-server
  app.post("/api/getSoloApiCommissions", getSoloApiCommissions);
  // crypto-api-server
  app.post("/api/createPayment", createPayment);
  // crypto-api-server
  app.post("/api/getReferrer", getReferrer);
  // crypto-api-server
  app.post("/api/getReferrersByEmail", getReferrersByEmail);
  // crypto-api-server
  app.post("/api/getReferralsByEmail", getReferralsByEmail);
  // crypto-api-server
  app.get("/api/getAllReferrers", getAllReferrers);
  // crypto-api-server
  app.get("/api/getUserReferrers/:email", getUserReferrers);
  // crypto-api-server
  app.post("/api/sendCommission", sendCommission);
  // site
  app.post("/api/getCountWalletSize", getCountWalletSize);

  // interactions
  app.get("/api/getAllInteractions", getAllInteractions);
  app.get("/api/getInteractionsByChatId/:chatId", getInteractionsByChatId);
  app.post("/api/getInteractionsByChatId", getInteractionsByChatId);
}

function tgBotRoutes(app: Express) {
  // bot AccountService
  app.get("/tg/getUser", getUserByTg);
  app.get("/tg/checkUser", checkUserByTg);
  app.get("/tg/createUser", createUserByTg);
  app.get("/tg/updateLanguageByUser", updateLanguageByUser);
  app.get("/tg/getUsernames", getUserNames);
  // app.get("/tg/getWalletForUser", getWalletForUser);
  app.get("/tg/getPromocodeInfo/:promocode", getPromocodeInfo);
  app.post("/tg/addPromoRefInfo", addPromoRefInfo);
  app.post("/tg/getUserWallets", getUserWallets);
  app.post("/tg/createWallet", createWallet);
  app.post("/tg/getComplexBalanceInfoByRevId", getComplexBalanceInfoByRevIdAsync);
  app.get("/tg/getAllStrategies", getBotStrategies);

  // bot ControlApiService
  app.post("/tg/getAllStatuses", getAllStatuses);
  // proxy-nikita
  app.post("/tg/stopBot", stopBot);
  // proxy-nikita
  app.post("/tg/fullStopBot", fullStopBot);
  // proxy-nikita
  app.post("/tg/startBot", startBot);
  // proxy-nikita
  app.post("/tg/createApi", createApi);
  // proxy-nikita
  app.post("/tg/editApi", editApi);
  // proxy-nikita
  app.post("/tg/deleteApi", deleteApi);

  // bot StatisticsService
  app.post("/tg/getReports", getReports);
  // proxy-nikita
  app.post("/tg/getUserPnlReports", getUserPnlReportsNoDoubtsNikita);
  app.post("/tg/getUserPnlReportsNoDoubts", getUserPnlReportsNoDoubts);
  app.post("/tg/getPnlReportsByEmail", getUserPnlReportsByEmail);

  app.post("/tg/generateCharts", generateCharts);
  // proxy-nikita
  app.post("/tg/getWalletBalance", getWalletBalance);
  // proxy-nikita
  app.post("/tg/getBotStatus", getBotStatus);
  app.post("/tg/setApiStrategy", setApiStrategy);

  // bot ReferralService
  app.post("/tg/addReferral", addReferralId);
  app.get("/tg/getTgInfoByRefId/:refId/:ownerId", getTgInfoByRefId);

  // bot InteractionService
  app.get("/tg/getAllInteractions", getAllInteractions);
  app.get("/tg/getInteractionsByChatId/:chatId", getInteractionsByChatId);
  app.post("/tg/getInteractionsByChatId", getInteractionsByChatId);
}
function siteRoutes(app: Express) {
  // UserService
  app.post("/createApi", createApi);
  app.post("/addExistingApi", addExistingApi);
  app.post("/editApi", editApi);
  app.post("/getAllApi", getAllApi);
  app.post("/getAllStatuses", getAllStatuses);
  app.post("/deleteApi", deleteApi);
  app.post("/startBot", startBot);
  app.post("/stopBot", stopBot);
  app.post("/fullStopBot", fullStopBot);
  app.post("/api/getReports", getReports);
  app.post("/api/getPnlReports", getPnlReports);
  app.post("/api/generateCharts", generateCharts);
  app.get("/api/getTgInfoByRefId/:refId", getTgInfoByRefId);
  app.get("/admin/getWallets", getWallets);
}
function suRoutes(app: Express) {
  // AdminService
  // SuperAdmin
  app.get("/admin/bots", getAdminBots);
  app.get("/admin/botStrategies", getBotStrategies);
  // ВНИМАНИЕ: Endpoint пока никем не используется
  app.post("/admin/botStrategyInfo", getBotStrategyInfo);
  app.get("/admin/botSettingsInfo", getBotSettingsInfo);
  app.patch("/admin/bots/:id", patchAdminBots);
  app.delete("/admin/bots/:id", deleteAdminBots);
  app.post("/admin/saveBots", saveAllBots);
  app.post("/admin/updateBots", updateBotsDbByApiAsync);
  app.post("/admin/updateAllBotsByAllApis", updateAllBotsByAllApis);
  app.post("/admin/bulk/startBots", bulkStartBots);
  app.post("/admin/bulk/stopBots", bulkStopBots);
  app.get("/admin/getLastReportCommissions", getLastReportCommissions);
  app.post("/admin/getOpenPositionByApi", getOpenPositionByApi);
  app.post("/admin/closePosition", closePosition);
  app.post("/admin/cancelOrder", cancelOrder);
  app.post("/admin/cancelAllOrders", cancelAllOrders);
  app.post("/admin/sendPersonalMessage", sendPersonalMessage);
  app.post("/admin/sendPersonalMessagesBulk", sendPersonalMessagesBulk);
  app.get("/admin/promocodes", getPromocodes);
  app.post("/admin/promocodes/generate", generatePromocodes);
  app.patch("/admin/promocodes/:promocodeId/deactivate", deactivatePromocode);
  app.patch("/admin/promocodes/:promocodeId/activate", activatePromocode);
  app.delete("/admin/promocodes/:promocodeId", deletePromocode);

  // Partners endpoints
  app.get("/admin/partners", getPartners);
  app.post("/admin/partners", createPartner);
  app.put("/admin/partners/:id", updatePartner);
  app.delete("/admin/partners/:id", deletePartner);

  // Admin
  app.post("/admin/users", getAdminUsers);
  app.get("/admin/getAllFullBalances", getAllFullBalances);
  app.post("/admin/updateApiPrivateCommission", updateApiPrivateCommission);
  app.post("/admin/updateUserPrivateCommission", updateUserPrivateCommission);
  app.post("/admin/updateUserRefPercents", updateUserRefPercents);
  app.post("/admin/updateUserRole", updateUserRole);
  // app.get("/api/getApiCommissions", getApiCommissions); #92
  app.get("/api/getUserRefPercents", getUserRefPercents);
  // app.get("/api/getUserCommissions", getUsersCommissions); #94
  app.post("/admin/updateCommissionFrequency", updateCommissionFrequency);
  app.get("/api/getEmptyUsers", getEmptyUsers);
  app.post("/admin/topUpBalance", topUpBalance);
  app.post("/admin/withdrawBalance", withdrawBalance);
  app.post("/admin/getWalletHistory", getWalletHistory);
  app.post("/admin/generateCommissionPdf", generateCommissionPdf);
  app.get("/admin/getWalletDetails/:email", getWalletDetails);
  app.post("/admin/userCommissionReport", userCommissionReport);
  app.post("/admin/send-wallet-report-temporary", sendWalletReportTemporary);
  app.post("/admin/send-negative-balances-data-to-user/:period", sendNegativeBalancesDataToUser);

  // Freeze period endpoints
  app.post("/admin/updateUserFreezePeriod", updateUserFreezePeriod);
  app.post("/admin/removeUserFreezePeriod", removeUserFreezePeriod);
  app.get("/admin/getDefaultFreezePeriod", getDefaultFreezePeriod);
  app.post("/admin/updateDefaultFreezePeriod", updateDefaultFreezePeriod);
  app.post("/admin/setUserFreezeCreditStatus", setUserFreezeCreditStatus);

  // Commission text endpoint
  app.get("/admin/settings/commission-text", getCommissionText);
  app.post("/admin/settings/commission-text", updateCommissionText);
}

function utilsRoutes(app: Express) {
  app.get("/utils/checkBotsWallets", checkBotsWallets);
  app.get("/utils/updateCommissionTypeMigration", updateCommissionTypeMigration);
  app.post("/crm/send-to-user", crmSendToUser);
}

function walletRoutes(app: Express) {
  app.post("/wallet/addWalletPayment", addWalletPayment);
}

function paymentsRoutes(app: Express) {
  app.post("/payments/postback", postbackPayment);
  app.post("/payments/deleteUserResults", deleteUserResults);
}

function partnersRoutes(app: Express) {
  console.log("IS_MAIN_SERVER: ", IS_MAIN_SERVER);
  if (IS_MAIN_SERVER === "true") {
    app.post("/admin/partners/commission-report", sendCommissionReport);
    app.post("/admin/send-wallet-report", sendWalletReport);
  }
  console.log("MAIN_PARTNER_URL: ", MAIN_PARTNER_URL);
  if (MAIN_PARTNER_URL != null) {
    app.post("/admin/partners/commission-calculation", calculateCommission);
  }
}

function qaRoutes(app: Express) {
  app.post("/qa/deleteTestUser", deleteTestUser);
  app.post("/qa/deleteTestUserTransactions", deleteTestUserTransactions);
  app.post("/qa/addTestUserAdminRight", addTestUserAdminRight);
}

function reportsRoutes(app: Express) {
  app.post("/reports/send-xlsx", upload.single("file"), sendXlsxReport);
  app.post("/reports/send-pdf", upload.single("file"), sendPdfReport);
}

export function createRoutes(app: Express) {
  adminRoutes(app);
  actualizationRoutes(app);
  apiRoutes(app);
  tgBotRoutes(app);
  siteRoutes(app);
  suRoutes(app);
  utilsRoutes(app);
  walletRoutes(app);
  paymentsRoutes(app);
  partnersRoutes(app);
  qaRoutes(app);
  reportsRoutes(app);
}
