import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from '../../../src/app.js';

describe('Story 22, kitchen notified when dish is removed or order is cancelled', () => {
    it('patchOrder_removeDish_returnsOrderWithoutThatDish', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });

        // Act
        const response = await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ dishIds: [2], notes: [''] });

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.dishIds).toEqual(['2']);
        expect(response.body.notes).toEqual(['']);
    });

    it('patchOrder_removeDish_notifiesKitchenImmediately', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });

        // Act
        await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ dishIds: [2], notes: [''] });
        const notifications = await request(app).get('/api/kitchen/notifications');

        // Assert
        expect(notifications.status).toBe(200);
        expect(notifications.body).toContainEqual(
            expect.objectContaining({
                type: 'DISH_REMOVED',
                orderId: created.body.id,
                table: 3,
                dishId: '1'
            })
        );
    });

    it('patchOrder_removeOneOfSameDishTwice_notifiesKitchenOnce', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 1], notes: ['no onions', 'extra cheese'] });

        // Act
        await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ dishIds: [1], notes: ['extra cheese'] });
        const notifications = await request(app).get('/api/kitchen/notifications');

        // Assert
        const removed = notifications.body.filter(n => n.type === 'DISH_REMOVED');
        expect(removed).toHaveLength(1);
        expect(removed[0].dishId).toBe('1');
    });

    it('patchOrder_changeOnlyNote_doesNotNotifyKitchenOfRemoval', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });

        // Act
        await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ notes: ['', 'extra cheese'] });
        const notifications = await request(app).get('/api/kitchen/notifications');

        // Assert
        const removed = notifications.body.filter(n => n.type === 'DISH_REMOVED');
        expect(removed).toHaveLength(0);
    });

    it('patchOrder_dishIdsLengthDiffersFromNotes_returns400AndDoesNotNotifyKitchen', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });

        // Act
        const response = await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ dishIds: [2], notes: ['', 'extra cheese'] });
        const notifications = await request(app).get('/api/kitchen/notifications');

        // Assert
        expect(response.status).toBe(400);
        const removed = notifications.body.filter(n => n.type === 'DISH_REMOVED');
        expect(removed).toHaveLength(0);
    });

    it('patchOrder_removeDish_cancelledOrder_returns409', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });
        await request(app).post(`/api/orders/${created.body.id}/cancel`);

        // Act
        const response = await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ dishIds: [2], notes: [''] });

        // Assert
        expect(response.status).toBe(409);
    });

    it('cancelOrder_activeOrder_returnsCancelledStatus', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });

        // Act
        const response = await request(app).post(`/api/orders/${created.body.id}/cancel`);

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.status).toBe('cancelled');
    });

    it('cancelOrder_activeOrder_notifiesKitchenImmediately', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });

        // Act
        await request(app).post(`/api/orders/${created.body.id}/cancel`);
        const notifications = await request(app).get('/api/kitchen/notifications');

        // Assert
        expect(notifications.status).toBe(200);
        expect(notifications.body).toContainEqual(
            expect.objectContaining({
                type: 'ORDER_CANCELLED',
                orderId: created.body.id,
                table: 3,
                dishIds: ['1', '2']
            })
        );
    });

    it('cancelOrder_alreadyCancelled_returns409AndNotifiesKitchenOnlyOnce', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });
        await request(app).post(`/api/orders/${created.body.id}/cancel`);

        // Act
        const response = await request(app).post(`/api/orders/${created.body.id}/cancel`);
        const notifications = await request(app).get('/api/kitchen/notifications');

        // Assert
        expect(response.status).toBe(409);
        const cancelled = notifications.body.filter(n => n.type === 'ORDER_CANCELLED');
        expect(cancelled).toHaveLength(1);
    });

    it('cancelOrder_closedOrder_returns409', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });
        await request(app).post(`/api/orders/${created.body.id}/close`);

        // Act
        const response = await request(app).post(`/api/orders/${created.body.id}/cancel`);

        // Assert
        expect(response.status).toBe(409);
        expect(response.body.error).toBe('Order already paid');
    });

    it('sendOrder_cancelledOrder_returns409AndKitchenDoesNotSeeIt', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''] });
        await request(app).post(`/api/orders/${created.body.id}/cancel`);

        // Act
        const response = await request(app).post(`/api/orders/${created.body.id}/send`);
        const kitchenOrders = await request(app).get('/api/kitchen/orders');

        // Assert
        expect(response.status).toBe(409);
        expect(response.body.error).toBe('Order already cancelled');
        expect(kitchenOrders.body).toHaveLength(0);
    });
});