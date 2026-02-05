export type PaymentStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface Quota {
    id: string;
    apartmentId: string;
    month: string; // ISO date string for the month
    amount: number; // In cents
    status: PaymentStatus;
    dueDate: Date;
    createdAt?: Date;
}
