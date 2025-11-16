const mongoose = require('mongoose');

// Схема бота
const botSchema = new mongoose.Schema({
  orderIndex: Number,
  name: String,
  pair: String,
  algo: {
    type: String,
    enum: ["long", "short"],
    default: "long",
  },
  isAutoDepoCount: Boolean,
  depo_percent: String,
  depo_abs: String,
  positionmode: String,
  rate_cover: String,
  first_order_indent: String,
  rate_mode: String,
  order_matrix: Number,
  part_orders_enabled: Boolean,
  leverage: String,
  part_orders_value: String,
  profit: String,
  cycle_up: String,
  sleep_before_cancel: String,
  sleep_before_up: String,
  sleep_after_done: String,
  logarithmic_scale_for_orders: Boolean,
  logarithmic_factor: String,
  autorestart: String,
  startFilters: String,
  botRefsTags: [Object],
  isForStart: Boolean,
  start_filters_enabled: Boolean,
  sf__id_op: String,
  sf__value: String,
  sf__data: String,
  sf__pair: String,
  id: String,
  strategyId: String,
});

const Bot = mongoose.model("botsetting", botSchema);

async function addStrategyToBots() {
  try {
    // Подключение к MongoDB
    await mongoose.connect();
    console.log('Подключено к MongoDB');

    // Получаем количество ботов
    const totalBots = await Bot.countDocuments();
    console.log(`Найдено ботов: ${totalBots}`);

    if (totalBots === 0) {
      console.log('Ботов не найдено');
      return;
    }

    // Обновляем всех ботов, добавляя strategyId: "s2"
    console.log('Начинаем обновление...');
    const result = await Bot.updateMany(
      {}, // пустой фильтр = все документы
      { $set: { strategyId: "s2" } }
    );

    console.log('Результат updateMany:', result);
    console.log(`Обновлено ботов: ${result?.modifiedCount || 'неизвестно'}`);
    console.log(`Найдено ботов для обновления: ${result?.matchedCount || 'неизвестно'}`);

    // Альтернативный способ - используем updateOne для каждого бота
    if (!result || result.modifiedCount === undefined) {
      console.log('Пробуем альтернативный способ обновления...');
      const bots = await Bot.find({}, '_id');
      let updatedCount = 0;
      
      for (const bot of bots) {
        try {
          await Bot.findOneAndUpdate({ _id: bot._id }, { $set: { strategyId: "s2" } });
          updatedCount++;
        } catch (error) {
          console.log(`Ошибка при обновлении бота ${bot._id}:`, error.message);
        }
      }
      
      console.log(`Обновлено ботов альтернативным способом: ${updatedCount}`);
    }

    console.log('Все боты получили стратегию "s2"');

    // Проверяем результат
    const botsWithStrategy = await Bot.countDocuments({ strategyId: "s2" });
    console.log(`Ботов с стратегией "s2": ${botsWithStrategy}`);
    
    // Дополнительная проверка - посмотрим на один бот
    const sampleBot = await Bot.findOne({});
    console.log('Пример бота:', JSON.stringify(sampleBot, null, 2));
    
    // Проверим все поля ботов
    const allBots = await Bot.find({}).limit(3);
    console.log('Первые 3 бота:', JSON.stringify(allBots, null, 2));

  } catch (error) {
    console.error('Ошибка при обновлении ботов:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Отключено от MongoDB');
  }
}

// Запуск скрипта
addStrategyToBots();
