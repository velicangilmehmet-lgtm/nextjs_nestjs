import { z } from 'zod';

export const bookIdSchema = z.coerce.number().int().positive();
