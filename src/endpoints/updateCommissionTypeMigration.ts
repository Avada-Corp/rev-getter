import { User } from "../models/user";

export async function updateCommissionTypeMigration() { 
    // Получаем всех пользователей
    const users = await User.find().lean();
    
    console.log(`Всего найдено пользователей: ${users.length}`);
    
    let weeklyCount = 0;
    let monthlyCount = 0;
    let defaultCount = 0;
    let updatedEarlyCount = 0;
    
    // Определяем тип для problematicUsers
    interface ProblematicUser {
        email: string;
        id: string;
    }
    // Для информационных целей все еще будем отслеживать пользователей без полей
    const problematicUsers: ProblematicUser[] = [];
    
    // Проходимся по всем пользователям
    for (const user of users) {
        if (users.indexOf(user) % 15 === 0) {
            console.log(`Обрабатывается пользователь ${users.indexOf(user)} из ${users.length}`);
        }
        if (user.commissionType != null) { 
            updatedEarlyCount++;
        } else 
        if (user.isWeeklyCommission === true) {
            // Если пользователь имеет weekly комиссию
            await User.findOneAndUpdate(
                { email: user.email },
                { commissionType: "weekly" },
                {upsert: true}
            );
            weeklyCount++;
        } else if (user.isMonthlyCommission === true) {
            // Если пользователь имеет monthly комиссию
            await User.findOneAndUpdate({ email: user.email }, { commissionType: "monthly" }, { upsert: true });
            monthlyCount++;
        } else {
            // Пользователи без указания типа комиссии получают "weekly" по умолчанию
            await User.findOneAndUpdate({ email: user.email }, { commissionType: "weekly" }, { upsert: true });
            defaultCount++;
            
            // Для информации добавляем в список проблемных
            problematicUsers.push({
                email: user.email || "",
                id: user._id.toString()
            });
        }
    }
    
    // Выводим результаты миграции
    console.log(`Уже обновлено пользователей: ${updatedEarlyCount}`);
    console.log(`Обновлено пользователей с weekly комиссией: ${weeklyCount}`);
    console.log(`Обновлено пользователей с monthly комиссией: ${monthlyCount}`);
    console.log(`Установлено значение по умолчанию (weekly) для ${defaultCount} пользователей`);
    // if (problematicUsers.length > 0) {
    //     console.log("Пользователи, которым было установлено значение по умолчанию:");
    //     problematicUsers.forEach(user => {
    //         console.log(`- Email: ${user.email}, ID: ${user.id}`);
    //     });
    // }
    
    return {
        total: users.length,
        weekly: weeklyCount,
        monthly: monthlyCount,
        default: defaultCount,
        usersWithDefaultValue: problematicUsers
    };
}