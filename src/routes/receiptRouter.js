import express from 'express';

export default function createReceiptRouter(controller, requireAuth, requireAdmin, authEnabled) {
    const router = express.Router();
    router.get('/receipts', (req, res, next) => {
        if (req.get('x-role') === 'waiter') {
            return res.status(403).json({ error: 'Forbidden' });
        }
        if (!authEnabled) return next();
        return requireAuth(req, res, () => requireAdmin(req, res, next));
    }, controller.getAll);
    return router;
}
