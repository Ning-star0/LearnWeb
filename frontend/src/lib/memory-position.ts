import { z } from 'zod';

export const memoryPositionSchema = z.object({
  sourcePage: z.number().int().min(1).max(99999).nullable().optional(),
  pageOrder: z.number().int().min(0).max(9999).optional(),
});

export function memoryPositionFromForm(form: FormData, suffix = '') {
  const page = String(form.get(`sourcePage${suffix}`) ?? '').trim();
  const order = String(form.get(`pageOrder${suffix}`) ?? '').trim();
  return memoryPositionSchema.parse({ sourcePage: page ? Number(page) : null, pageOrder: order ? Number(order) : 0 });
}
