const mongoose = require('mongoose');

// Схема стратегии
const botStrategySchema = new mongoose.Schema({
  strategyId: String,
  name: String,
  description: String,
  nameEn: String,
  descriptionEn: String,
  minDeposit: Number,
  actualLeverage: Number,
});

const BotStrategy = mongoose.model("botStrategy", botStrategySchema);

// Стратегии от безопасной до рисковой
const strategies = [
  {
    strategyId: "s1",
    name: "Консервативная",
    description: "Минимальный риск, стабильная прибыль. Использует только проверенные торговые пары с низкой волатильностью. Максимальная защита капитала.",
    nameEn: "Conservative",
    descriptionEn: "Minimum risk, stable profit. Uses only proven trading pairs with low volatility. Maximum capital protection.",
    minDeposit: 100,
    actualLeverage: 3
  },
  {
    strategyId: "s2",
    name: "Сбалансированная", 
    description: "Умеренный риск и доходность. Комбинирует стабильные и среднерискованные инструменты. Оптимальный баланс между безопасностью и прибылью.",
    nameEn: "Balanced",
    descriptionEn: "Moderate risk and return. Combines stable and moderately risky instruments. Optimal balance between safety and profit.",
    minDeposit: 100,
    actualLeverage: 5
  },
  {
    strategyId: "s3",
    name: "Агрессивная",
    description: "Высокий риск, высокая потенциальная доходность. Использует волатильные активы и быстрые сделки. Подходит для опытных трейдеров.",
    nameEn: "Aggressive",
    descriptionEn: "High risk, high potential profit. Uses volatile assets and fast trades. Suitable for experienced traders.",
    minDeposit: 100,
    actualLeverage: 7
  },
  {
    strategyId: "s4",
    name: "Спекулятивная",
    description: "Максимальный риск, максимальная потенциальная прибыль. Торговля высокорискованными активами и экзотическими парами. Только для профессионалов.",
    nameEn: "Speculative",
    descriptionEn: "Maximum risk, maximum potential profit. Trades volatile assets and exotic pairs. Only for professionals.",
    minDeposit: 100,
    actualLeverage: 10
  }
];

async function addStrategies() {
  try {
    // Подключение к MongoDB
    await mongoose.connect();
    console.log('Подключено к MongoDB');

    // Очистка существующих стратегий
    await BotStrategy.deleteMany({});
    console.log('Существующие стратегии удалены');

    // Добавление новых стратегий
    const insertedStrategies = await BotStrategy.insertMany(strategies);
    console.log(`Добавлено ${insertedStrategies.length} стратегий:`);
    
    insertedStrategies.forEach(strategy => {
      console.log(`- ${strategy.name} (${strategy.strategyId})`);
    });

    console.log('Стратегии успешно добавлены!');
    
  } catch (error) {
    console.error('Ошибка при добавлении стратегий:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Отключено от MongoDB');
  }
}

// Запуск скрипта
addStrategies();

