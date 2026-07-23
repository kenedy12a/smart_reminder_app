import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  registerUser,
  loginUser,
  requestPasswordReset,
  resetPassword,
  deleteAccount,
} from '../services/authService';
import { verifyRefreshToken, signAccessToken } from '../utils/jwt';

export async function register(req: AuthRequest, res: Response) {
  try {
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    if ((err as Error).message === 'EMAIL_EXISTS') {
      return res.status(409).json({ error: 'EMAIL_EXISTS' });
    }
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
}

export async function login(req: AuthRequest, res: Response) {
  try {
    const result = await loginUser(req.body.email, req.body.password);
    res.json(result);
  } catch {
    res.status(401).json({ error: 'INVALID_CREDENTIALS' });
  }
}

export async function refresh(req: AuthRequest, res: Response) {
  try {
    const { refreshToken } = req.body;
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = signAccessToken({ userId: payload.userId, email: payload.email });
    res.json({ accessToken });
  } catch {
    res.status(401).json({ error: 'INVALID_TOKEN' });
  }
}

export async function forgotPassword(req: AuthRequest, res: Response) {
  const result = await requestPasswordReset(req.body.email);
  res.json(result);
}

export async function resetPasswordHandler(req: AuthRequest, res: Response) {
  try {
    await resetPassword(req.body.token, req.body.password);
    res.json({ success: true });
  } catch {
    res.status(400).json({ error: 'INVALID_TOKEN' });
  }
}

export async function deleteAccountHandler(req: AuthRequest, res: Response) {
  await deleteAccount(req.userId!);
  res.json({ success: true });
}
