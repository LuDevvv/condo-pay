export type PaymentMethod = 'card' | 'transfer' | 'cash';

export interface Payment {
    id: string;
    quotaId: string;
    amount: number; // In cents
    method: PaymentMethod;
    externalTransactionId?: string | null;
    voucherUrl?: string | null;
    voucherUploadedAt?: Date | null;
    confirmedAt?: Date | null;
    createdAt?: Date;
}
