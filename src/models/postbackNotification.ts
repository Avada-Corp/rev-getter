export interface PostbackNotificationDto {
  provider: string; // 'cryptocloud' | 'heleket'
  userMongoId: string;
  currency: string;
  amount: number;
  paymentId: string; // invoice_id или payment_id
  orderId: string;
  status: string; // 'success'
  walletAddress?: string;
  network?: string;
  processedAt?: string;
  originalPostback?: any; // Оригинальные данные postback для дебага
}

export interface HeleketPostbackNotificationDto extends PostbackNotificationDto {
  uuid: string; // payment_id для Heleket
}

export interface CryptoCloudPostbackNotificationDto extends PostbackNotificationDto {
  invoice_id: string;
  amount_crypto: number;
  cryptoPrice: number;
  walletNotFound?: boolean;
}
