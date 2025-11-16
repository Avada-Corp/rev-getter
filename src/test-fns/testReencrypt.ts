import { reencryptString, decryptString } from "../shared/reencryptString";

// Пример использования
export function testReencryption() {
  // Твоя зашифрованная строка из базы
  const encryptedFromDb = "YOUR_ENCRYPTED_STRING_HERE";

  // Новый ключ для шифрования
  const newKey = "NEW_ENCRYPTION_KEY";

  try {
    // Расшифровываем строку для проверки
    const decrypted = decryptString(encryptedFromDb);
    console.log("Расшифрованная строка:", decrypted);

    // Перешифровываем с новым ключом
    const reencrypted = reencryptString(encryptedFromDb, newKey);
    console.log("Перешифрованная строка:", reencrypted);

    return reencrypted;
  } catch (error) {
    console.error("Ошибка при перешифровке:", error);
    return null;
  }
}

// Функция для массовой перешифровки
export function reencryptArray(encryptedStrings: string[], newKey: string): string[] {
  const results: string[] = [];

  for (const encryptedString of encryptedStrings) {
    try {
      const reencrypted = reencryptString(encryptedString, newKey);
      results.push(reencrypted);
    } catch (error) {
      console.error(`Ошибка при перешифровке строки "${encryptedString}":`, error);
      results.push(encryptedString); // оставляем исходную строку при ошибке
    }
  }

  return results;
}
