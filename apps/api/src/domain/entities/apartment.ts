export interface Apartment {
    id: string; // e.g. 'Apt-101'
    block?: string | null;
    number: string;
    residentName?: string | null;
    residentEmail?: string | null;
    createdAt?: Date;
}
