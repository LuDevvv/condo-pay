import { IEmailService } from '../../domain/interfaces/email-service';
import { sendPaymentReceipt, sendAdminAlert } from '@condo/transactional';
import { Resend } from 'resend';

export class ResendEmailService implements IEmailService {
    constructor(private client: Resend, private adminEmail: string) { }

    async sendPaymentReceipt(to: string, amount: number): Promise<void> {
        await sendPaymentReceipt(this.client, to, amount);
    }

    async sendAdminAlert(message: string): Promise<void> {
        await sendAdminAlert(this.client, this.adminEmail, message);
    }
}
