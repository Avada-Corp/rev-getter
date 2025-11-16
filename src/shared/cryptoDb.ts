import * as CryptoJS from "crypto-js";
import { DB_PASS, REPORTS_PASS, STRING_PASS } from "../all-env";

export class cryptoDb {
  private static key = DB_PASS;
  private static siteKey = STRING_PASS;
  private static reportsKey = REPORTS_PASS;

  static decode(text: string = "", key = cryptoDb.key): string {
    return CryptoJS.AES.encrypt(text, key).toString();
  }
  static encode(text: string): string {
    let secret = text;
    try {
      const decrypted = CryptoJS.AES.decrypt(text, cryptoDb.key);
      const str = decrypted.toString(CryptoJS.enc.Utf8);
      if (str.length > 0) {
        secret = str;
      } else {
        console.error(`Can't encode string: str.length === 0 => '${text}'`);
      }
    } catch (e) {
      console.error(`Catch encode string '${text}'`, e);
    }
    return secret;
  }
  static decodeSite(text: string): string {
    const encoded = cryptoDb.encode(text);
    return cryptoDb.decode(encoded, cryptoDb.siteKey);
  }
  static decodeReports(text: string): string {
    const encoded = cryptoDb.encode(text);
    return cryptoDb.decode(encoded, cryptoDb.reportsKey);
  }
  static getSlicedString(text: string = ""): string {
    const encodedText = cryptoDb.encode(text);
    return encodedText.slice(0, 5) + "***" + encodedText.slice(-3);
  }
}
