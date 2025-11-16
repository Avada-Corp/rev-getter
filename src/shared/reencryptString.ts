import * as CryptoJS from "crypto-js";
import { DB_PASS } from "../all-env";

/**
 * Перешифровывает строку с одного ключа на другой
 * @param encryptedText - зашифрованная строка (с DB_PASS)
 * @param newKey - новый ключ для шифрования
 * @returns строка зашифрованная с новым ключом
 */
export function reencryptString(encryptedText: string, newKey: string): string {
  // Расшифровываем строку с текущим ключом (DB_PASS)
  let decryptedText = "";
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedText, DB_PASS);
    const str = decrypted.toString(CryptoJS.enc.Utf8);
    console.log("str: ", str);
    if (str.length > 0) {
      decryptedText = str;
    } else {
      throw new Error(`Can't decrypt string: decrypted length === 0`);
    }
  } catch (e) {
    throw new Error(`Failed to decrypt string: ${e}`);
  }

  // Зашифровываем расшифрованную строку с новым ключом
  const reencryptedText = CryptoJS.AES.encrypt(decryptedText, newKey).toString();

  return reencryptedText;
}

/**
 * Просто расшифровывает строку для проверки
 * @param encryptedText - зашифрованная строка (с DB_PASS)
 * @returns расшифрованная строка
 */
export function decryptString(encryptedText: string): string {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedText, DB_PASS);
    const str = decrypted.toString(CryptoJS.enc.Utf8);
    if (str.length > 0) {
      return str;
    } else {
      throw new Error(`Can't decrypt string: decrypted length === 0`);
    }
  } catch (e) {
    throw new Error(`Failed to decrypt string: ${e}`);
  }
}
