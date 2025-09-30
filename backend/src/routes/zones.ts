import { Router, Request, Response } from 'express';
import { z } from 'zod';
import Zone from '../models/Zone';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

const ringSchema = z
  .array(z.tuple([z.number(), z.number()]))
  .refine((ring) => ring.length >= 4, 'Polygon ring must have at least 4 points')
  .refine(
    (ring) =>
      ring.length > 0 &&
      ring[0][0] === ring[ring.length - 1][0] &&
      ring[0][1] === ring[ring.length - 1][1],
    'Polygon ring must be closed (first and last point equal)'
  );

const zoneSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['safe', 'unsafe']),
  polygon: z.array(ringSchema).min(1),
});

router.get('/', requireAuth, async (_req: Request, res: Response) => {
  const zones = await Zone.find().sort({ createdAt: -1 });
  res.json(zones);
});

router.post('/', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const parsed = zoneSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const created = await Zone.create(parsed.data);
  res.json(created);
});

router.delete('/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { id } = req.params;
  await Zone.findByIdAndDelete(id);
  res.json({ ok: true });
});

export default router;


