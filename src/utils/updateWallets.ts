import { BUILD_TIMESTAMP } from "../all-env";
import { queue } from "../endpoints/helpers/queue";
import { getAllRevWalletsAsync, getWalletInfoAsync } from "../getWallet/getExistingWallet";
import { Wallet } from "../getWallet/models/wallet";
import { WalletNew } from "../getWallet/models/walletNew";

function toWalletDb(wallet: any) {
  const amount = wallet.type === 2 ? Number(wallet.amount.replace("%", "")) : wallet.amount;
  return {
    amount: amount,
    walletId: wallet.id,
    // email: String,
    apiId: wallet.api_key,
    name: wallet.name,
    isShort: wallet.type === 1,
    coinName: wallet.currency,
  };
}

interface RevWallet {
  amount: number | string;
  // amount: "7.16 %";
  currency: string;
  type: 1 | 2;
  name: string;
  exchange: number;
  id: number;
}

interface WalletInfo extends RevWallet {
  api_key: 99772;
}

export async function updateWallets() {
  const allWallets: RevWallet[] = ((await getAllRevWalletsAsync()) || []).sort((a, b) => a.id - b.id);

  // Получаем все существующие ID кошельков из базы данных одним запросом
  console.log("Получаем существующие ID кошельков из базы данных...");
  const existingWalletIds = await WalletNew.distinct("id");
  console.log(`Найдено ${existingWalletIds.length} существующих кошельков в базе данных`);

  // Создаем Set для быстрого поиска
  const existingIdsSet = new Set(existingWalletIds);

  // Фильтруем только новые кошельки
  const newWallets = allWallets.filter((wallet) => !existingIdsSet.has(wallet.id));
  console.log(`Из ${allWallets.length} кошельков ${newWallets.length} являются новыми`);

  let newWalletsCount = 0;
  let existingWalletsCount = allWallets.length - newWallets.length;

  console.log(`\n=== ОБРАБОТКА НОВЫХ КОШЕЛЬКОВ ===`);
  for (let i = 0; i < newWallets.length; i++) {
    const wallet = newWallets[i];
    console.log(`Обрабатываем кошелек ${i + 1} из ${newWallets.length} (ID: ${wallet.id})`);

    const walletInfo: WalletInfo = await getWalletInfoAsync(wallet.id);
    const walletDb = await new WalletNew({
      currency: walletInfo.currency,
      amount: walletInfo.amount,
      type: walletInfo.type,
      name: walletInfo.name,
      exchange: walletInfo.exchange,
      id: walletInfo.id,
      api_key: walletInfo.api_key,
    }).save();
    console.log("walletDb: ", walletDb);
    newWalletsCount++;
  }

  console.log(`\n=== ИТОГОВАЯ СТАТИСТИКА ===`);
  console.log(`Всего кошельков получено: ${allWallets.length}`);
  console.log(`Новых кошельков добавлено: ${newWalletsCount}`);
  console.log(`Уже существовало в базе: ${existingWalletsCount}`);
  console.log(`================================\n`);
}
