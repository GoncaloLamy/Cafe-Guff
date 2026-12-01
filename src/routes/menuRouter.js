import express from 'express';

export default function createMenuRouter(controller, requireAuth, requireAdmin) {
    const router = express.Router();
    router.get('/', controller.getMenu);
    router.post('/', requireAuth, requireAdmin, controller.createMenuItem);
    router.put('/:id', requireAuth, requireAdmin, controller.updateMenuItem);
    router.delete('/:id', requireAuth, requireAdmin, controller.deleteMenuItem);
    return router;
}
