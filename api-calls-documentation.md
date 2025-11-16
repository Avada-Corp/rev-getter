# Вызовы внешнего API

## Обзор

Все вызовы к внешнему API осуществляются через унифицированный механизм очереди в файле `src/endpoints/helpers/queue.ts`. Большинство запросов проходят через метод `queue.addQueueAsync()`, который обеспечивает управление очередью, логирование и обработку ошибок.

## Структура запросов

Все запросы к API содержат стандартные поля:
- `token` - токен аутентификации
- `extra` - дополнительные данные (обычно пустой объект)
- `action` - тип действия
- `lang` - язык ("ru")
- `version` - версия API ("1.0.0")
- `data` - данные запроса
- `build_timestamp` - временная метка сборки

## Случаи вызова API

### 1. Проверка валидности токена
**Описание:** Проверка валидности токена и cookie перед использованием API - делается простой запрос на данные
**Необходимость в новой апи** - нет
**Action:** `dashboard.getRefs`
**textRes:** "При проверке валидности токена"
```javascript
{
  token,
  extra: {},
  action: "dashboard.getRefs",
  data: {},
}
```

### 2. Запуск ботов
**Описание:** Групповой запуск ботов по их ID
**Action:** `bots.groupAction`
**textRes:** "При запуске ботов"
```javascript
{
  extra: {},
  action: "bots.groupAction",
  data: { ids: botIds, action: "start" },
}
```

### 3. Создание API ключей
**Описание:** Создание нового API ключа для биржи
**Action:** `apikeys.addNew`
**textRes:** `При создании апи ключей ${markets[exchange]}`
```javascript
{
  extra: {},
  action: "apikeys.addNew",
  data: {
    records: [{
      name: apiName,
      exchange,
      key,
      sign: secret,
      _formPath: "apikeys.addNew"
    }],
    pager: { ... }
  },
}
```

### 4. Получение ботов по API ключу
**Описание:** Получение списка ботов, связанных с конкретным API ключом
**Action:** `bots.get`
**textRes:** "При получении ботов по апи ключу"
```javascript
{
  extra: {},
  action: "bots.get",
  data: {
    pager: {
      query: "",
      filters: {
        tags: [-1],
        states: [-1],
        exchanges: [-1],
        apikeys: [apiId],
        wallets: [-1],
        presets: [-1],
        matrix: [-1],
        algos: [-1],
        statuses: [-1],
      },
      total: 1,
      sort_column: "",
      sort_dir: "asc",
      page: 2,
      perPage: "*",
    },
  },
}
```

### 5. Редактирование API ключей
**Описание:** Обновление существующих API ключей
**Action:** `apikeys.update`
**textRes:** "При редактировании существующих апи ключей"
```javascript
{
  extra: {},
  action: "apikeys.update",
  data: {
    record: {
      name,
      id: apiId,
      sign: secret,
      key,
      status: 1,
      exchange: market,
      _formPath: "apikeys.update",
    }
  },
  build_timestamp: BUILD_TIMESTAMP,
}
```

### 6. Запрос данных API ключа
**Описание:** Получение полной информации о API ключе для редактирования
**Action:** `apikeys.getFullInfo`
**textRes:** "При запросе данных ключа для редактирования"
```javascript
{
  extra: {},
  action: "apikeys.getFullInfo",
  data: { id: id },
}
```

### 7. Принудительная остановка ботов
**Описание:** Принудительная остановка ботов перед редактированием API ключа
**Action:** `bots.groupAction`
**textRes:** "При принудительной остановке"
```javascript
{
  extra: {},
  action: "bots.groupAction",
  data: { ids: botIds, action: "force_stop" },
}
```

### 8. Получение полного списка ботов
**Описание:** Получение полного списка всех ботов для получения 
из этих данных информации о статусах
**Доработка** - нужен просто эндпоинт для получения статусов, желательно в меру быстрый для, например, 5-10к ботов + отдельный эндпоинт для получения статусов по ботам для ключа и/или емейла
**Action:** `bots.get`
**textRes:** "При получении полного списка ботов"
```javascript
// Использует конфигурацию из allBotsRequest
{
  extra: {},
  action: "bots.get",
  data: { pager: { ... } },
}
```

### 9. Получение статусов ботов (постранично)
**Описание:** Получение статусов ботов по 100 штук за раз
**Action:** `bots.get`
**Необходимость в новой апи** - нет, если реализовано Получение полного списка ботов - их статусов
**textRes:** "При получении 100 ботов"
```javascript
// Использует конфигурацию из get1000BotsRequest(page)
```

### 10. Создание кошелька
**Описание:** Создание нового кошелька для торговли
**Action:** Из `newWalletRequest.ts`
**textRes:** `При создании кошелька - ${name}`
**Доработка** -надо обсуждать логику работы кошельков в целом по всем запросам по кошелькам
### 11. Получение списка кошельков
**Описание:** Получение всех существующих кошельков
**Action:** `wallets.get`
**textRes:** `При получении кошельков`
```javascript
{
  extra: {},
  action: "wallets.get",
  data: {
    records: [],
    pager: { ... }
  },
}
```

### 12. Получение информации о кошельке
**Описание:** Получение подробной информации о конкретном кошельке
**Action:** `wallets.getFullInfo`
**textRes:** `При получении подробной информации кошелька`
```javascript
{
  extra: {},
  action: "wallets.getFullInfo",
  data: { id: walletId },
}
```

### 13. Остановка ботов
**Описание:** Остановка работы ботов
**Action:** `bots.groupAction`
**textRes:** "При остановке ботов"
```javascript
{
  extra: {},
  action: "bots.groupAction",
  data: { ids: botsForStop.map(id => Number(id) || ""), action: "stop" },
}
```

### 14. Немедленная остановка бота
**Описание:** Немедленная остановка конкретного бота с отменой ордеров
**Action:** `stats.mng.cancelOrders`
**textRes:** "При немедленной остановке"
```javascript
{
  extra: {},
  action: "stats.mng.cancelOrders",
  data: { id: botId, stop_bot_after_operation: true },
}
```

### 15. Удаление API ключей
**Описание:** Удаление API ключей из системы
**Action:** `apikeys.delete`
**textRes:** "При удалении апи ключей"
```javascript
{
  extra: {},
  action: "apikeys.delete",
  data: { ids: [id] },
}
```

### 16. Создание бота
**Описание:** Создание нового торгового бота
**textRes:** "При создании бота"
### 17. Получение информации о боте
**Описание:** Получение полной информации о конкретном боте
**Action:** `bots.getFullInfo`
**textRes:** "Запрос данных о боте"
```javascript
{
  extra: {},
  action: "bots.getFullInfo",
  data: { id: bot.id },
}
```

### 18. Получение информации о кошельке бота
**Описание:** Получение информации о кошельке, привязанном к боту
**Action:** `wallets.getFullInfo`
**textRes:** "Запрос данных о кошельке"
```javascript
{
  extra: {},
  action: "wallets.getFullInfo",
  data: { id: walletId },
}
```

### 19. Удаление бота
**Описание:** Удаление бота из системы
**Action:** `bots.groupAction`
**textRes:** "При удалении бота с сервера"
```javascript
{
  extra: {},
  action: "bots.groupAction",
  data: { action: "delete", ids: [Number(bot)] },
}
```

### 20. Обновление бота
**Описание:** Обновление настроек существующего бота
**Action:** Из `getUpdateBotRequest()`
**textRes:** "При обновлении бота"
### 21. Добавление тега к боту
**Описание:** Добавление тегов к боту для категоризации
**Action:** `bots.updateTags`
**textRes:** "При добавлении тега"
```javascript
{
  extra: {},
  action: "bots.updateTags",
  data: { id: id, tags: curTags },
}
```

### 22. Получение матриц и тегов
**Описание:** Получение доступных матриц ордеров и тегов для настройки ботов
**Action:** `bots.getRefs`
**textRes:** "При получении матриц и тегов"
```javascript
{
  extra: {},
  action: "bots.getRefs",
  data: {},
}
```

### 23. Поиск существующих API ключей
**Описание:** Поиск существующих API ключей по ключу
**Action:** `apikeys.get`
**textRes:** "При поиске существующих апи ключей"
```javascript
{
  extra: {},
  action: "apikeys.get",
  data: { pager: { ... } },
}
```

## Механизм очереди

Все запросы (кроме проверки токена) проходят через систему очереди в `queue.ts`:

- **Ограничение частоты:** 0.5 секунд между запросами
- **Логирование:** Время выполнения, статус, количество данных
- **Обработка ошибок:** Автоматическое повторение и уведомления
- **Приоритезация:** Важные сообщения отправляются в Telegram

## Типы действий (Actions)

- `dashboard.getRefs` - получение справочных данных
- `bots.groupAction` - групповые операции с ботами (старт/стоп/удаление)
- `bots.get` - получение списка ботов
- `bots.getFullInfo` - детальная информация о боте
- `bots.updateTags` - обновление тегов бота
- `apikeys.addNew` - создание API ключа
- `apikeys.get` - получение API ключей
- `apikeys.update` - обновление API ключа
- `apikeys.delete` - удаление API ключа
- `apikeys.getFullInfo` - детальная информация об API ключе
- `wallets.get` - получение кошельков
- `wallets.getFullInfo` - детальная информация о кошельке
- `stats.mng.cancelOrders` - отмена ордеров и остановка бота
