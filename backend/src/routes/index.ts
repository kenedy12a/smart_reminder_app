import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  personSchema,
  debtSchema,
  paymentSchema,
  syncPushSchema,
  deviceTokenSchema,
} from '../utils/schemas';
import * as authCtrl from '../controllers/authController';
import * as debtCtrl from '../controllers/debtController';
import * as syncCtrl from '../controllers/syncController';

const router = Router();

router.post('/auth/register', validateBody(registerSchema), authCtrl.register);
router.post('/auth/login', validateBody(loginSchema), authCtrl.login);
router.post('/auth/refresh', authCtrl.refresh);
router.post('/auth/forgot-password', validateBody(forgotPasswordSchema), authCtrl.forgotPassword);
router.post('/auth/reset-password', validateBody(resetPasswordSchema), authCtrl.resetPasswordHandler);
router.delete('/auth/account', authMiddleware, authCtrl.deleteAccountHandler);

router.get('/dashboard', authMiddleware, debtCtrl.getDashboard);
router.get('/people', authMiddleware, debtCtrl.getPeople);
router.post('/people', authMiddleware, validateBody(personSchema), debtCtrl.createPerson);
router.put('/people/:id', authMiddleware, validateBody(personSchema.partial()), debtCtrl.updatePerson);
router.delete('/people/:id', authMiddleware, debtCtrl.deletePerson);
router.get('/people/:id/score', authMiddleware, debtCtrl.getPersonScore);

router.get('/debts', authMiddleware, debtCtrl.getDebts);
router.get('/debts/:id', authMiddleware, debtCtrl.getDebt);
router.post('/debts', authMiddleware, validateBody(debtSchema), debtCtrl.createDebt);
router.put('/debts/:id', authMiddleware, validateBody(debtSchema.partial()), debtCtrl.updateDebt);
router.delete('/debts/:id', authMiddleware, debtCtrl.deleteDebt);
router.post('/debts/:id/payments', authMiddleware, validateBody(paymentSchema), debtCtrl.recordPayment);

router.get('/search', authMiddleware, debtCtrl.search);
router.get('/reports/:period', authMiddleware, debtCtrl.getReport);
router.get('/calendar', authMiddleware, debtCtrl.getCalendar);
router.get('/activities', authMiddleware, debtCtrl.getActivities);
router.post('/ai/insights', authMiddleware, debtCtrl.getInsights);

router.post('/sync/push', authMiddleware, validateBody(syncPushSchema), syncCtrl.push);
router.get('/sync/pull', authMiddleware, syncCtrl.pull);
router.get('/sync/status', authMiddleware, syncCtrl.status);

router.post('/notifications/register-device', authMiddleware, validateBody(deviceTokenSchema), debtCtrl.registerDevice);

export default router;
