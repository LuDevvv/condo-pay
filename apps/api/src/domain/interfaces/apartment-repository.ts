import { Apartment } from '../entities/apartment';

export interface IApartmentRepository {
    findById(id: string): Promise<Apartment | null>;
    findAll(): Promise<Apartment[]>;
    save(apartment: Apartment): Promise<void>;
    delete(id: string): Promise<void>;
}
