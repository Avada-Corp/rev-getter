import { BUILD_TIMESTAMP } from "../all-env";
import { timeout } from "../shared/helpers";
import { sendMessage } from "../telegram";
import { getAllBotsAsync } from "./getAllBots";
import { queue } from "./helpers/queue";


export async function checkBotsWallets(): Promise<void> {
  console.log('checkBotsWallets: ');
  const res = await getAllBotsAsync("");
  const length = res.data?.records.length;
  let counter = 0;
  for (const bot of res.data?.records
    // .filter(bot => bot.id === 783920 || bot.id === "783920")
  ) {
    await timeout(2000);
    counter++;
    console.log(`${counter} of ${length}`);
    if (counter % 50 === 0) {
      sendMessage([
        `Проверено ${counter} из ${length} ботов`,
      ]);
    }
    const getFullInfoReq = {
      extra: {},
      action: "bots.getFullInfo",
      lang: "ru",
      version: "1.0.0",
      data: { id: bot.id },
      build_timestamp: BUILD_TIMESTAMP,
    };
    const res = await queue.addQueueAsync({
      settings: getFullInfoReq,
      textRes: "Запрос данных о боте",
      userEmail: "",
      isImportantMessage: false,
    });
    const apiKeyId = res.data.record.api_key;
    const walletId = res.data.record.wallet;
    
    const getWalletInfoReq = {
      extra: {},
      action: "wallets.getFullInfo",
      lang: "ru",
      version: "1.0.0",
      data: { id: walletId },
      build_timestamp: BUILD_TIMESTAMP,
    };
    const resWalletInfo = await queue.addQueueAsync({
      settings: getWalletInfoReq,
      textRes: "Запрос данных о кошельке",
      userEmail: "",
      isImportantMessage: false,
    });
    const apiKeyInWallet = resWalletInfo.data.api_key;
    console.log('!!!!apiKeyInWallet: ', apiKeyInWallet);
    console.log('!!!!!!!!!!!!!apiKeyId: ', apiKeyId);
    if (apiKeyInWallet === apiKeyId) {
      console.log('OK');
    } else { 
      sendMessage([
        `ERROR apiKeyInWallet !== apiKeyId`,
        `bot.id: ${bot.id}`,
        `apiKeyInWallet: ${apiKeyInWallet}`,
        `apiKeyId: ${apiKeyId}`,
      ]);
      console.log('ERROR apiKeyInWallet !== apiKeyId', bot.id, apiKeyInWallet, apiKeyId);
    }
  }

  
  sendMessage([
        `Проверено ${length} ботов`,
      ]);
}