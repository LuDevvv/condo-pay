export type FeeStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface Fee {
    id: string;
    apartmentId: string;
    month: string; // YYYY-MM
    amount: number; // In cents
    status: FeeStatus;
    dueDate: string; // ISO date
    createdAt?: string;
}

export interface GenerateFeeDTO {
    apartmentId: string;
    month: string; // YYYY-MM
    amount: number;
    dueDate: string; // ISO datetime
}

export interface GenerateBulkFeesDTO {
    month: string; // YYYY-MM
    amount: number;
    dueDate: string; // ISO datetime
}

export interface BulkFeeGenerationResult {
    generated: Fee[];
    skipped: string[]; // Apartment IDs
}

export interface PayFeeDTO {
    token: string;
    method?: 'card' | 'transfer' | 'cash';
}

// UI-specific types
export interface FeeWithApartment extends Fee {
    apartment?: {
        id: string;
        number: string;
        block?: string | null;
        residentName?: string | null;
    };
}
