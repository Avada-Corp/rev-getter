# Документация API эндпоинтов

## POST эндпоинты

### 0. `/admin/generateCommissionPdf` 
**Функция:** Генерация PDF отчета по комиссиям пользователя

**Описание:** Создает PDF документ с таблицей комиссионных транзакций пользователя на английском языке. Данные получаются из payment service и обрабатываются согласно commission-table-instruction.md.

**Входящий интерфейс:**
```typescript
{
  email: string;    // Email пользователя для которого генерируется отчет
}
```

**Исходящий интерфейс:**
- **Успех:** PDF файл (binary data) с заголовками:
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="commission-report-{email}-{date}.pdf"`
- **Ошибка:** 
```typescript
{
  status: false,
  errors: string[]  // Массив описаний ошибок
}
```

**Возможные ошибки:**
- `403 Unauthorized request` - нет прав доступа
- `400 Email is required` - не указан email
- `400 Invalid email format` - неверный формат email  
- `404 User not found` - пользователь не найден
- `400 Failed to retrieve wallet history` - ошибка получения данных
- `500 Internal server error` - внутренняя ошибка сервера

**Авторизация:** Требуется Bearer token администратора

**Пример использования:**
```bash
curl -X POST http://localhost:3000/admin/generateCommissionPdf \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}' \
  --output commission-report.pdf
```

### 1. `/tg/stopBot`
**Функция:** Остановка ботов по API ID

**Описание:** Останавливает всех ботов, связанных с указанным API ключом. Процесс остановки происходит асинхронно - сначала отправляется команда на остановку, затем боты завершают свои циклы.

**Входящий интерфейс:**
```typescript
{
  email: string;    // Email пользователя
  apiId: string;    // ID API ключа
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  messages?: string[];  // Сообщения о статусе операции
  errors?: string[];    // Ошибки при выполнении
}
```

---

### 2. `/tg/fullStopBot`
**Функция:** Немедленная остановка ботов с отменой открытых ордеров

**Описание:** Выполняет полную остановку всех ботов с принудительной отменой всех открытых ордеров. Более радикальный метод остановки по сравнению с обычным stopBot.

**Входящий интерфейс:**
```typescript
{
  email: string;    // Email пользователя
  apiId: string;    // ID API ключа
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  messages?: string[];  // Сообщения о статусе операции
  errors?: string[];    // Ошибки при выполнении
}
```

---

### 3. `/tg/startBot`
**Функция:** Запуск ботов по API ID

**Описание:** Запускает торговых ботов для указанного API ключа. Если боты еще не созданы, то создает их автоматически. Проверяет баланс кошелька перед запуском.

**Входящий интерфейс:**
```typescript
{
  email: string;      // Email пользователя
  apiId: string;      // ID API ключа
  isRussian?: boolean; // Язык сообщений (по умолчанию true)
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  messages?: string[];  // Сообщения о статусе операции
  errors?: string[];    // Ошибки при выполнении
}
```

---

### 4. `/tg/createApi`
**Функция:** Создание нового API ключа

**Описание:** Создает новый API ключ в системе для указанной биржи. Выполняет валидацию ключа, проверяет права доступа и получает начальный баланс.

**Входящий интерфейс:**
```typescript
{
  key: string;        // Публичный ключ API
  secret: string;     // Секретный ключ API
  name: string;       // Название API ключа
  exchange: string;   // Название биржи
  email: string;      // Email пользователя
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  messages?: string[];  // Сообщения о статусе операции
  errors?: string[];    // Ошибки при выполнении
  data?: string;        // ID созданного API ключа
}
```

---

### 5. `/tg/editApi`
**Функция:** Редактирование существующего API ключа

**Описание:** Обновляет данные существующего API ключа: публичный ключ, секретный ключ и название.

**Входящий интерфейс:**
```typescript
{
  email: string;    // Email пользователя
  apiId: string;    // ID API ключа для редактирования
  key: string;      // Новый публичный ключ API
  secret: string;   // Новый секретный ключ API
  name: string;     // Новое название API ключа
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  messages?: string[];  // Сообщения о статусе операции
  errors?: string[];    // Ошибки при выполнении
  data?: string;        // ID обновленного API ключа
}
```

---

### 6. `/tg/deleteApi`
**Функция:** Удаление API ключа

**Описание:** Удаляет API ключ из системы и из пользовательской базы данных.

**Входящий интерфейс:**
```typescript
{
  email: string;    // Email пользователя
  apiId: string;    // ID API ключа для удаления
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  messages?: string[];  // Сообщения о статусе операции
  errors?: string[];    // Ошибки при выполнении
  data?: string;        // ID удаленного API ключа
}
```

---

### 7. `/tg/getUserPnlReports`
**Функция:** Получение отчетов P&L пользователя

**Описание:** Возвращает отчеты о прибыли и убытках (Profit & Loss) для указанного пользователя за определенный период.

**Входящий интерфейс:**
```typescript
{
  from: number;     // Начальная дата (timestamp)
  to: number;       // Конечная дата (timestamp)
  email?: string;   // Email пользователя (опционально для админов)
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: any;       // Данные отчетов P&L
  errors?: string[]; // Ошибки при выполнении
}
```

---

### 8. `/tg/getWalletBalance`
**Функция:** Получение баланса кошелька пользователя

**Описание:** Возвращает текущий баланс кошелька пользователя через внешний платежный сервис.

**Входящий интерфейс:**
```typescript
{
  email: string;    // Email пользователя
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: any;       // Данные баланса кошелька
  errors?: string[]; // Ошибки при выполнении
}
```

---

### 9. `/tg/generateCharts`
**Функция:** Генерация графиков статистики

**Описание:** Создает графики на основе данных торговли пользователя за указанный период. Может генерировать графики для конкретного пользователя или API.

**Входящий интерфейс:**
```typescript
{
  email: string;      // Email пользователя
  from: number;       // Начальная дата (timestamp)
  to: number;         // Конечная дата (timestamp)
  username?: string;  // Фильтр по имени пользователя
  apiName?: string;   // Фильтр по названию API
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: any;         // Данные графиков (изображения в base64)
  errors?: string[];  // Ошибки при выполнении
}
```

---

### 10. `/tg/addReferral`
**Функция:** Добавление реферальной связи

**Описание:** Добавляет реферальную связь для пользователя.

**Входящий интерфейс:**
```typescript
{
  refInfo: {
    id: string;     // ID реферала
  };
  email: string;    // Email пользователя
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  errors?: string[]; // Ошибки при выполнении
}
```

---

### 11. `/tg/addPromoRefInfo`
**Функция:** Добавление промокода и реферальной информации

**Описание:** Обрабатывает промокод и добавляет бонус на баланс пользователя, а также обновляет реферальную информацию.

**Входящий интерфейс:**
```typescript
{
  chatId: string;           // ID чата Telegram
  refInfoId?: string;       // ID реферальной информации
  refInfoSupportId?: string; // ID поддержки реферала
  amount: number;           // Сумма бонуса
  promoCode: string;        // Промокод
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: {
    email: string;
    language: string;
    isBalanceUpdated: boolean;
    balanceUpdateMessage: string;
  };
  errors?: string[];
}
```

---

## GET эндпоинты

### 1. `/tg/getTgInfoByRefId/:refId`
**Функция:** Получение информации о Telegram пользователе по реферальному ID

**Описание:** Возвращает информацию о пользователе Telegram по его реферальному идентификатору.

**Входящий интерфейс:**
```typescript
// URL параметр
refId: string;  // Реферальный ID
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: any;       // Информация о пользователе
  errors?: string[];
}
```

---

### 2. `/tg/getUser`
**Функция:** Получение информации о пользователе по Telegram данным

**Описание:** Получает или создает пользователя на основе данных из Telegram. Обрабатывает реферальные связи и регистрацию новых пользователей.

**Входящий интерфейс:**
```typescript
// Query параметры
{
  chatId: string;           // ID чата Telegram
  userName?: string;        // Имя пользователя в Telegram
  refInfoId?: string;       // ID реферальной информации
  refInfoSupportId?: string; // ID поддержки реферала
  startPayload?: string;    // Полезная нагрузка из команды /start
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: {
    email: string;      // Email пользователя
    isCreated: boolean; // Был ли создан новый пользователь
    language: string;   // Язык пользователя
  };
  errors?: string[];
}
```

---

### 3. `/tg/getUsernames`
**Функция:** Получение списка имен пользователей

**Описание:** Возвращает список всех пользователей с их именами и данными Telegram.

**Входящий интерфейс:**
```typescript
// Нет параметров
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: UserName[];  // Массив пользователей
  errors?: string[];
}

interface UserName {
  email: string;
  username: string | null;
  tgAccount: string | null;
  _id: string | null;
  parentRef: string | null;
}
```

---

### 4. `/tg/updateLanguageByUser`
**Функция:** Обновление языка пользователя

**Описание:** Обновляет предпочитаемый язык пользователя в системе.

**Входящий интерфейс:**
```typescript
// Query параметры
{
  language: string;  // Новый язык пользователя
  chatId: string;    // ID чата Telegram
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  errors?: string[];
}
```

---

### 5. `/tg/checkUser`
**Функция:** Проверка существования пользователя

**Описание:** Проверяет, существует ли пользователь в системе по его Telegram ID.

**Входящий интерфейс:**
```typescript
// Query параметры
{
  chatId: string;  // ID чата Telegram
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: {
    isExistUser: boolean;  // Существует ли пользователь
    email: string;         // Email пользователя
    language: string;      // Язык пользователя
    refData: any;          // Реферальные данные
  };
  errors?: string[];
}
```

---

### 6. `/tg/getPromocodeInfo/:promocode`
**Функция:** Получение информации о промокоде

**Описание:** Возвращает информацию о промокоде через внешний API промокодов.

**Входящий интерфейс:**
```typescript
// URL параметр
promocode: string;  // Промокод
```

**Исходящий интерфейс:**
```typescript
// Прокси к внешнему API - структура зависит от внешнего сервиса
```

---

### 7. `/tg/getWalletForUser`
**Функция:** Получение кошелька для пользователя

**Описание:** Создает или получает существующий статический кошелек для пользователя в указанной валюте.

**Входящий интерфейс:**
```typescript
// Query параметры
{
  email: string;     // Email пользователя
  currency: string;  // Код валюты
  network?: string;  // Сеть блокчейна (опционально)
}
```

**Исходящий интерфейс:**
```typescript
{
  status: boolean;
  data?: {
    address: string;  // Адрес кошелька
    network: any;     // Информация о сети
    isNew: boolean;   // Был ли создан новый кошелек
  };
  errors?: string[];
}
```

---

## Общие интерфейсы

### ResponseInterface
```typescript
interface ResponseInterface {
  status: boolean;
  messages?: string[];
  errors?: string[];
  data?: any;
}
```

### RequestPost
```typescript
interface RequestPost {
  body: any;
  headers: any;
  query: any;
  params: any;
  method: string;
}
```

### ResponseGetter
```typescript
interface ResponseGetter {
  send(data: any): void;
  status(code: number): ResponseGetter;
  sendStatus(code: number): void;
}
``` 