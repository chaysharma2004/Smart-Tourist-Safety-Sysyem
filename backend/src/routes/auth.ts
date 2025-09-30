import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User';
import { requireAuth } from '../middleware/auth';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  idNumber: z.string().min(3),
});

router.post('/register', async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { name, email, password, idNumber } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400).json({ error: 'Email already in use' });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, idNumber });
  res.json({ id: user._id, name: user.name, email: user.email, idNumber: user.idNumber, role: user.role });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

router.post('/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email, password } = parsed.data;
  const user = await User.findOne({ email });
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }
  const accessToken = jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET || '', { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET || '', { expiresIn: '7d' });
  user.refreshToken = refreshToken;
  await user.save();
  res
    .cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json({ token: accessToken, user: { id: user._id, name: user.name, email: user.email, idNumber: user.idNumber, role: user.role } });
});

router.get('/me', requireAuth, async (req: Request, res: Response) => {
  const user = await User.findById(req.auth!.userId).select('-passwordHash');
  res.json(user);
});

// Stateless JWT logout: client should discard the token. This endpoint exists for parity.
router.post('/logout', async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken as string | undefined;
  if (token) {
    const user = await User.findOne({ refreshToken: token });
    if (user) {
      user.refreshToken = null as any;
      await user.save();
    }
  }
  res.clearCookie('refreshToken').json({ ok: true });
});

router.post('/refresh', async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken as string | undefined;
  if (!token) {
    res.status(401).json({ error: 'Missing refresh token' });
    return;
  }
  const user = await User.findOne({ refreshToken: token });
  if (!user) {
    res.status(401).json({ error: 'Invalid refresh token' });
    return;
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || '') as { userId: string; role: 'user'|'admin' };
    if (decoded.userId !== user._id.toString()) throw new Error('mismatch');
    const newAccess = jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET || '', { expiresIn: '15m' });
    res.json({ token: newAccess });
  } catch {
    user.refreshToken = null as any;
    await user.save();
    res.status(401).json({ error: 'Expired refresh token' });
  }
});

export default router;


