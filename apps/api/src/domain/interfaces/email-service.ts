export interface IEmailService {
    sendPaymentReceipt(to: string, amount: number): Promise<void>;
    sendAdminAlert(message: string): Promise<void>;
}
