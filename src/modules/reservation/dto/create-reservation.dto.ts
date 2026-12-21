import { z } from 'zod';

export const createReservationSchema = z.strictObject({
    productId: z.string('Invalid product ID'),
    warehouseId: z.uuid('Invalid warehouse ID'),

    quantity: z
        .number()
        .int('Quantity must be an integer')
        .min(1, 'Quantity must be at least 1')
        .max(2_147_483_647, 'Quantity exceeds the maximum allowed value'),
});

export type CreateReservationDto = z.infer<typeof createReservationSchema>;