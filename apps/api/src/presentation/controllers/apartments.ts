import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { DbClient } from '@condo/db';
import { DrizzleApartmentRepository } from '../../infrastructure/repositories/apartment-repository';

const apartments = new Hono<{ Variables: { db: DbClient } }>();

const ApartmentSchema = z.object({
    id: z.string().min(3),
    block: z.string().optional(),
    number: z.string().min(1),
    residentName: z.string().optional(),
    residentEmail: z.string().email().optional(),
});

apartments.get('/', async (c) => {
    const repo = new DrizzleApartmentRepository(c.get('db'));
    const all = await repo.findAll();
    return c.json(all);
});

apartments.get('/:id', async (c) => {
    const repo = new DrizzleApartmentRepository(c.get('db'));
    const apartment = await repo.findById(c.req.param('id'));
    if (!apartment) return c.json({ error: 'Not found' }, 404);
    return c.json(apartment);
});

apartments.post(
    '/',
    zValidator('json', ApartmentSchema),
    async (c) => {
        const data = c.req.valid('json');
        const repo = new DrizzleApartmentRepository(c.get('db'));
        await repo.save(data);
        return c.json({ status: 'ok' }, 201);
    }
);

export default apartments;
