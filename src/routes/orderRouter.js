import express from 'express';
import {
    validateCreateOrderInput,
    validateUpdateOrderInput,
} from '../middleware/validateOrderInput.js';

export default function createOrderRouter(controller, requireAuth, requireAdmin, optionalAuth) {
    const router = express.Router();
    router.get('/orders', requireAuth, requireAdmin, controller.history);
    router.get('/orders/mine', requireAuth, controller.ownOrders);
    router.get('/orders/:id', requireAuth, requireAdmin, controller.get);
    router.post('/orders', optionalAuth, validateCreateOrderInput, controller.create);
    router.post('/orders/:id/send', controller.send);
    router.post('/orders/:id/close', controller.close);
    router.post('/orders/:id/cancel', controller.cancel);
    router.post('/orders/:id/split', controller.split);
    router.patch('/orders/:id', validateUpdateOrderInput, controller.update);
    router.get('/kitchen/orders', controller.kitchenOrders);
    router.get('/kitchen/notifications', controller.kitchenNotifications);
    router.post('/kitchen/orders/:id/start', controller.start);
    router.post('/kitchen/orders/:id/ready', controller.ready);
    router.post('/kitchen/orders/:id/pickup', controller.pickup);
    router.post('/bills/:billId/close', controller.closeBill);
    return router;
}