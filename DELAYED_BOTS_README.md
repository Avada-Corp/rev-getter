# Система отложенных ботов

## Описание
Система позволяет откладывать создание ботов на ночное время (1:00) для ботов с `isForStart === false`.

## Изменения

### 1. Новая модель `DelayedBot`
- Файл: `src/models/delayedBot.ts`
- Содержит все поля оригинальной модели `Bot` + дополнительные поля для отложенного создания
- Дополнительные поля: `email`, `apiId`, `balance`, `market`, `apiName`, `createdAt`

### 2. Модифицированная функция `createBots`
- Файл: `src/endpoints/actualization/createBots.ts`
- Теперь проверяет поле `isForStart` у каждого бота
- Боты с `isForStart === true` создаются немедленно
- Боты с `isForStart === false` сохраняются в коллекцию `delayedBot`

### 3. Новая функция `processDelayedBots`
- Файл: `src/endpoints/actualization/processDelayedBots.ts`
- Запускается каждый день в 1:00 ночи через cron
- Обрабатывает всех отложенных ботов
- Группирует боты по API и создает их
- Удаляет созданные боты из отложенной коллекции

### 4. Cron задача
- Файл: `src/index.ts`
- Добавлена задача: `cron.schedule("0 1 * * *", processDelayedBots)`
- Запускается каждый день в 1:00 ночи

## Логика работы

1. **Создание ботов**: 
   - Если `botSetting.isForStart === true` → бот создается сразу
   - Если `botSetting.isForStart === false` → бот сохраняется в `delayedBot` коллекцию

2. **Ночная обработка**:
   - В 1:00 ночи запускается `processDelayedBots`
   - Функция получает всех отложенных ботов
   - Группирует их по API и email
   - Создает боты для каждой группы
   - Удаляет успешно созданные боты из отложенной коллекции

## Важные моменты

- **botRefsTags сохраняется**: В отложенной коллекции обязательно сохраняется `botRefsTags: bot.tags`
- **Группировка по API**: Боты группируются по `apiId` и `email` для эффективного создания
- **Логирование**: Все операции логируются в консоль
- **Обработка ошибок**: Ошибки создания ботов логируются, но не прерывают процесс

## Структура данных

```typescript
interface DelayedBotSchema extends BotSchema {
  email: string;
  apiId: string;
  balance: string;
  market: string;
  apiName: string;
  createdAt: Date;
}
```
