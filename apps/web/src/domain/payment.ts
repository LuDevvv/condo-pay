export interface Payment {
    id: string;
    quotaId: string;
    amount: number;
    method: 'card' | 'transfer' | 'cash';
    externalTransactionId?: string | null;
    voucherUrl?: string | null;
    voucherUploadedAt?: string | null;
    confirmedAt?: string | null;
    createdAt?: string;
}
