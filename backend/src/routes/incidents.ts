import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '../middleware/auth';
import Incident from '../models/Incident';

const router = Router();

const createSchema = z.object({
  type: z.string().min(1),
  description: z.string().min(1),
  location: z.object({ lat: z.number(), lng: z.number() }),
});

router.post('/', requireAuth, async (req: Request, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const incident = await Incident.create({
    userId: req.auth!.userId,
    ...parsed.data,
  });
  res.json(incident);
});

router.get('/', requireAuth, async (req: Request, res: Response) => {
  const list = await Incident.find({ userId: req.auth!.userId }).sort({ createdAt: -1 });
  res.json(list);
});

router.get('/admin', requireAuth, requireAdmin, async (_req: Request, res: Response) => {
  const list = await Incident.find().sort({ createdAt: -1 });
  res.json(list);
});

router.patch('/:id/status', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { id } = req.params;
  const status = req.body?.status as 'open' | 'reviewed' | 'closed';
  if (!['open', 'reviewed', 'closed'].includes(String(status))) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }
  const updated = await Incident.findByIdAndUpdate(id, { status }, { new: true });
  res.json(updated);
});

export default router;


