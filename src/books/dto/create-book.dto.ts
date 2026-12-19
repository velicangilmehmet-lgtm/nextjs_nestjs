import { z } from 'zod';

export const createBookSchema = z.object({
  bookname: z.string().trim().min(1).max(255),
  bookdescription: z.string().trim().min(1),
});

export type CreateBookDto = z.infer<typeof createBookSchema>;
