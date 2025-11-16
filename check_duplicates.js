const { MongoClient } = require('mongodb');
const fs = require('fs');

async function checkDuplicateBotIds() {
  const client = new MongoClient(ФФФФФФФФФФФФ);
  await client.connect();
  const db = client.db('revenue_copy');

  console.log('Ищу дубликаты bot_id...');

  const result = await db.collection('usersinfos').aggregate([
    { $unwind: '$api' },
    { $unwind: '$api.botIds' },
    {
      $group: {
        _id: {
          userId: '$_id',
          apiId: '$api._id',
          botId: '$api.botIds.bot_id'
        },
        count: { $sum: 1 }
      }
    },
    { $match: { count: { $gt: 1 } } },
    {
      $lookup: {
        from: 'usersinfos',
        localField: '_id.userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $project: {
        userId: '$_id.userId',
        email: '$user.email',
        apiId: '$_id.apiId',
        botId: '$_id.botId',
        count: 1
      }
    },
    { $sort: { email: 1, botId: 1 } }
  ]).toArray();

  console.log(`Найдено дубликатов: ${result.length}`);

  let output = 'Проверка дубликатов bot_id в коллекции userinfos\n';
  output += `Всего найдено: ${result.length} случаев дублирования\n\n`;

  if (result.length > 0) {
    // Группируем по email для лучшей читаемости
    const groupedByEmail = result.reduce((acc, item) => {
      if (!acc[item.email]) {
        acc[item.email] = [];
      }
      acc[item.email].push(item);
      return acc;
    }, {});

    Object.keys(groupedByEmail).sort().forEach(email => {
      output += `Пользователь: ${email}\n`;
      groupedByEmail[email].forEach((item, index) => {
        output += `  ${index + 1}. BotID: ${item.botId}, Количество: ${item.count}\n`;
      });
      output += '\n';
    });

    // Детальный список всех дубликатов
    output += '\n=== Детальный список всех дубликатов ===\n';
    result.forEach((item, index) => {
      output += `${index + 1}. Email: ${item.email}, BotID: ${item.botId}, Количество: ${item.count}\n`;
    });
  } else {
    output += 'Дубликатов bot_id в пределах одного api массива не найдено\n';
  }

  // Сохраняем в файл
  fs.writeFileSync('duplicates_report.txt', output, 'utf8');
  console.log('Результаты сохранены в файл duplicates_report.txt');

  await client.close();
}

checkDuplicateBotIds().catch(console.error);
