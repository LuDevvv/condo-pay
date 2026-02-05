import { Quota } from '../entities/quota';

export interface IQuotaRepository {
    findById(id: string): Promise<Quota | null>;
    findByApartmentId(apartmentId: string): Promise<Quota[]>;
    save(quota: Quota): Promise<void>;
    create(quota: Quota): Promise<void>;
}
