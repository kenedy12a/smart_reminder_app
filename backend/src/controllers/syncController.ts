import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { pushChanges, pullChanges, getSyncStatus } from '../services/syncService';

export async function push(req: AuthRequest, res: Response) {
  const result = await pushChanges(req.userId!, req.body.changes);
  res.json(result);
}

export async function pull(req: AuthRequest, res: Response) {
  const result = await pullChanges(req.userId!, req.query.since as string);
  res.json(result);
}

export async function status(req: AuthRequest, res: Response) {
  const result = await getSyncStatus(req.userId!);
  res.json(result);
}
