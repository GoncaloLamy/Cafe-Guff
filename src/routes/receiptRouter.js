import express from 'express';

export default function createReceiptRouter(controller, requireAuth, requireAdmin, authEnabled) {
    const router = express.Router();
    router.get('/receipts', (req, res, next) => {
        if (!authEnabled) return next();
        return requireAuth(req, res, () => requireAdmin(req, res, next));
    }, controller.getAll);
    router.get('/revenue/today', (req, res, next) => {
        if (!authEnabled) return next();
        return requireAuth(req, res, () => requireAdmin(req, res, next));
    }, controller.getTodayRevenue);
    return router;
}
