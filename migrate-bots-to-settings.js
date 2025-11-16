const mongoose = require('mongoose');
require('dotenv').config({ path: './local.env' });

// Схема старой коллекции bots
const oldBotSchema = new mongoose.Schema({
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
  // Старые поля фильтров
  sf__id_op: String,
  sf__value: String,
  sf__data: String,
  sf__pair: String,
  id: String,
  strategyId: String,
}, { collection: 'bots' });

// Схема новой коллекции botSettings
const newBotSchema = new mongoose.Schema({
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
  // Новая структура фильтров
  filters: [
    {
      type: {
        type: String,
        enum: ["rsi", "bb_l", "bb_u"],
        required: true,
      },
      id: {
        type: String,
        required: true,
      },
      pair: {
        type: String,
        required: false,
      },
      // Для RSI
      value: Number,
      operation: {
        type: String,
        enum: ["<", "==", ">"],
      },
      data: String,
      // Для Bollinger Bands
      period: {
        type: String,
        enum: ["1d", "4h", "2h", "1h", "30m", "15m", "5m", "1m"],
      },
      length: {
        type: Number,
        min: 1,
        max: 144,
      },
    },
  ],
  // Старые поля (deprecated, для обратной совместимости)
  sf__id_op: String,
  sf__value: String,
  sf__data: String,
  sf__pair: String,
  id: String,
  strategyId: String,
}, { collection: 'botsettings' });

const OldBot = mongoose.model("OldBot", oldBotSchema);
const NewBotSettings = mongoose.model("NewBotSettings", newBotSchema);

async function migrateBots() {
  try {
    console.log('Подключение к MongoDB...');
    await mongoose.connect();
    console.log('Подключено к MongoDB');

    // Получаем все боты из старой коллекции
    const oldBots = await OldBot.find({});
    console.log(`Найдено ботов для миграции: ${oldBots.length}`);

    let migratedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    for (const oldBot of oldBots) {
      try {
        // Проверяем, не существует ли уже бот в новой коллекции
        const existingBot = await NewBotSettings.findOne({ _id: oldBot._id });
        if (existingBot) {
          console.log(`Бот ${oldBot._id} уже существует в botSettings, пропускаем`);
          skippedCount++;
          continue;
        }

        // Создаем новый объект бота
        const newBotData = {
          _id: oldBot._id, // Сохраняем оригинальный ID
          orderIndex: oldBot.orderIndex,
          name: oldBot.name,
          pair: oldBot.pair,
          algo: oldBot.algo,
          isAutoDepoCount: oldBot.isAutoDepoCount,
          depo_percent: oldBot.depo_percent,
          depo_abs: oldBot.depo_abs,
          positionmode: oldBot.positionmode,
          rate_cover: oldBot.rate_cover,
          first_order_indent: oldBot.first_order_indent,
          rate_mode: oldBot.rate_mode,
          order_matrix: oldBot.order_matrix,
          part_orders_enabled: oldBot.part_orders_enabled,
          leverage: oldBot.leverage,
          part_orders_value: oldBot.part_orders_value,
          profit: oldBot.profit,
          cycle_up: oldBot.cycle_up,
          sleep_before_cancel: oldBot.sleep_before_cancel,
          sleep_before_up: oldBot.sleep_before_up,
          sleep_after_done: oldBot.sleep_after_done,
          logarithmic_scale_for_orders: oldBot.logarithmic_scale_for_orders,
          logarithmic_factor: oldBot.logarithmic_factor,
          autorestart: oldBot.autorestart,
          startFilters: oldBot.startFilters,
          botRefsTags: oldBot.botRefsTags,
          isForStart: oldBot.isForStart,
          start_filters_enabled: oldBot.start_filters_enabled,
          id: oldBot.id,
          strategyId: oldBot.strategyId,
          filters: [],
        };

        // Проверяем, есть ли заполненные поля старого фильтра
        const hasOldFilter = oldBot.sf__value || oldBot.sf__id_op || oldBot.sf__data;
        
        if (hasOldFilter) {
          console.log(`Бот ${oldBot._id} (${oldBot.name}) имеет старый фильтр, мигрируем...`);
          
          // Создаем новый фильтр типа RSI
          const rsiFilter = {
            type: "rsi",
            id: "rsi:rsi 6h-15m:value",
            pair: null, // В старых ботах pair не было в фильтре, только в самом боте
            value: oldBot.sf__value ? parseFloat(oldBot.sf__value) : undefined,
            operation: oldBot.sf__id_op || undefined,
            data: oldBot.sf__data || undefined,
          };

          // Удаляем undefined поля
          Object.keys(rsiFilter).forEach(key => {
            if (rsiFilter[key] === undefined) {
              delete rsiFilter[key];
            }
          });

          newBotData.filters.push(rsiFilter);
          
          console.log(`  - Создан RSI фильтр:`, JSON.stringify(rsiFilter, null, 2));
        }

        // Сохраняем в новую коллекцию
        const newBot = new NewBotSettings(newBotData);
        await newBot.save();
        
        migratedCount++;
        console.log(`✓ Бот ${oldBot._id} (${oldBot.name}) успешно мигрирован`);
      } catch (error) {
        errorCount++;
        console.error(`✗ Ошибка при миграции бота ${oldBot._id}:`, error.message);
      }
    }

    console.log('\n=== Результаты миграции ===');
    console.log(`Всего ботов: ${oldBots.length}`);
    console.log(`Успешно мигрировано: ${migratedCount}`);
    console.log(`Пропущено (уже существуют): ${skippedCount}`);
    console.log(`Ошибок: ${errorCount}`);

  } catch (error) {
    console.error('Критическая ошибка при миграции:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Соединение с MongoDB закрыто');
  }
}

// Запуск миграции
migrateBots();

