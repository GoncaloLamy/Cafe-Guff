import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../../src/app.js';

const orderBody = { table: 3, dishIds: [1, 2], notes: ['no onions', ''] };

async function createSentOrder(app) {
    const created = await request(app).post('/api/orders/').send(orderBody);
    await request(app).post(`/api/orders/${created.body.id}/send`);
    return created.body.id;
}

async function createReadyOrder(app) {
    const orderId = await createSentOrder(app);
    await request(app).post(`/api/kitchen/orders/${orderId}/start`);
    await request(app).post(`/api/kitchen/orders/${orderId}/ready`);
    return orderId;
}

describe('Story 5, Ventetid for bord', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('getKitchenOrders_orderSent90SecondsAgo_waitingSecondsIs90', async () => {
        // Arrange
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-01-15T12:30:00.000Z'));
        const app = createApp();
        await createSentOrder(app);
        vi.setSystemTime(new Date('2026-01-15T12:31:30.000Z'));

        // Act
        const res = await request(app).get('/api/kitchen/orders');

        // Assert
        expect(res.body[0].waitingSeconds).toBe(90);
    });

    it('getKitchenOrders_orderJustSent_waitingSecondsIsZero', async () => {
        // Arrange
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-01-15T12:30:00.000Z'));
        const app = createApp();
        const orderId = await createSentOrder(app);

        // Act
        const res = await request(app).get('/api/kitchen/orders');

        // Assert
        expect(res.body.find((order) => order.id === orderId).waitingSeconds).toBe(0);
    });

    it('getKitchenOrders_readyOrderNotPickedUp_waitingSecondsKeepsCounting', async () => {
        // Arrange
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-01-15T12:30:00.000Z'));
        const app = createApp();
        const orderId = await createReadyOrder(app);
        vi.setSystemTime(new Date('2026-01-15T12:32:00.000Z'));

        // Act
        const res = await request(app).get('/api/kitchen/orders');

        // Assert
        expect(res.body.find((order) => order.id === orderId).waitingSeconds).toBe(120);
    });

    it('getKitchenOrders_twoOrdersSentAtDifferentTimes_eachHasOwnWaitingSeconds', async () => {
        // Arrange
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-01-15T12:30:00.000Z'));
        const app = createApp();
        const firstId = await createSentOrder(app);
        vi.setSystemTime(new Date('2026-01-15T12:31:00.000Z'));
        const secondId = await createSentOrder(app);
        vi.setSystemTime(new Date('2026-01-15T12:32:00.000Z'));

        // Act
        const res = await request(app).get('/api/kitchen/orders');

        // Assert
        expect(res.body.find((order) => order.id === firstId).waitingSeconds).toBe(120);
        expect(res.body.find((order) => order.id === secondId).waitingSeconds).toBe(60);
    });

    it('getKitchenOrders_cancelledOrder_waitingSecondsIsNull', async () => {
        // Arrange
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-01-15T12:30:00.000Z'));
        const app = createApp();
        const orderId = await createSentOrder(app);
        await request(app).post(`/api/orders/${orderId}/cancel`);
        vi.setSystemTime(new Date('2026-01-15T12:35:00.000Z'));

        // Act
        const res = await request(app).get('/api/kitchen/orders');

        // Assert
        expect(res.body.find((order) => order.id === orderId).waitingSeconds).toBeNull();
    });
});