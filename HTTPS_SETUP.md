# Настройка HTTPS для сервера

## 1. Установка зависимостей

Добавлены следующие пакеты в `package.json`:
```json
{
  "dependencies": {
    "fs": "^0.0.1-security",
    "https": "^1.0.0"
  }
}
```

## 2. Модификация сервера

В файле `src/index.ts` добавлены следующие изменения:

```typescript
import https from 'https';
import fs from 'fs';
import path from 'path';

// ... остальной код ...

function startApp() {
  // ... существующий код ...

  // SSL конфигурация
  const sslOptions = {
    key: fs.readFileSync(path.join(__dirname, '../ssl/private.key')),
    cert: fs.readFileSync(path.join(__dirname, '../ssl/certificate.crt'))
  };

  https.createServer(sslOptions, app).listen(PORT, () => {
    console.info(`HTTPS Server running on port ${PORT}`);
  });
}
```

## 3. Настройка SSL сертификатов

1. Создайте директорию `ssl` в корне проекта:
```bash
mkdir ssl
cd ssl
```

2. Сгенерируйте самоподписанный сертификат (для разработки):
```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout private.key -out certificate.crt
```

## Важные замечания

- В продакшене используйте реальные SSL сертификаты от доверенного центра сертификации
- Храните приватные ключи в безопасном месте
- Добавьте директорию `ssl` в `.gitignore`
- После настройки сервер будет доступен по HTTPS на том же порту 