import { Resend } from 'resend';

export const createEmailClient = (apiKey: string) => new Resend(apiKey);

export const sendPaymentReceipt = async (resend: Resend, to: string, amount: number) => {
    return resend.emails.send({
        from: 'Condo Admin <no-reply@condo.com>',
        to,
        subject: 'Payment Confirmed',
        html: `<p>Thank you. We received your payment of <strong>$${(amount / 100).toFixed(2)}</strong>.</p>`
    });
};

export const sendAdminAlert = async (resend: Resend, adminEmail: string, message: string) => {
    return resend.emails.send({
        from: 'System <no-reply@condo.com>',
        to: adminEmail,
        subject: 'Admin Alert',
        html: `<p>${message}</p>`
    });
};
