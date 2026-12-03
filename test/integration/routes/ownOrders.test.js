import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../../src/app.js';
import createInMemoryMenuRepository from '../../../src/repositories/inMemoryMenuRepository.js';
import createInMemoryUserRepository from '../../../src/repositories/inMemoryUserRepository.js';

let app;

beforeEach(() => {
    app = createApp({
        menuRepository: createInMemoryMenuRepository(),
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
});

async function loginAsNewWaiter(accessCode) {
    const admin = request.agent(app);
    await admin.post('/api/login').send({ accessCode: '1234', role: 'admin' });
    await admin.post('/api/register').send({ accessCode, role: 'waiter' });
    const waiter = request.agent(app);
    await waiter.post('/api/login').send({ accessCode, role: 'waiter' });
    return waiter;
}

describe('Own orders for waiter', () => {
    it('getOwnOrders_twoWaitersWithOneOrderEach_returnsOnlyOwnOrder', async () => {
        // Arrange
        const waiterOne = await loginAsNewWaiter('4321');
        const waiterTwo = await loginAsNewWaiter('5678');
        const own = await waiterOne.post('/api/orders').send({ table: 1, dishIds: [1], notes: [''] });
        await waiterTwo.post('/api/orders').send({ table: 2, dishIds: [1], notes: [''] });

        // Act
        const response = await waiterOne.get('/api/orders/mine');

        // Assert
        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0]).toHaveProperty('id', own.body.id);
        expect(response.body[0]).toHaveProperty('table', 1);
    });

    it('getOwnOrders_waiterWithNoOrders_returnsEmptyList', async () => {
        // Arrange
        const waiter = await loginAsNewWaiter('4321');

        // Act
        const response = await waiter.get('/api/orders/mine');

        // Assert
        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    it('getOwnOrders_paidOrder_stillReturnsIt', async () => {
        // Arrange
        const waiter = await loginAsNewWaiter('4321');
        const created = await waiter.post('/api/orders').send({ table: 1, dishIds: [1], notes: [''] });
        await waiter.post(`/api/orders/${created.body.id}/close`);

        // Act
        const response = await waiter.get('/api/orders/mine');

        // Assert
        expect(response.body).toHaveLength(1);
        expect(response.body[0]).toHaveProperty('paid', true);
    });

    it('getOwnOrders_notLoggedIn_returns401', async () => {
        // Arrange
        const anonymous = request.agent(app);

        // Act
        const response = await anonymous.get('/api/orders/mine');

        // Assert
        expect(response.status).toBe(401);
    });
});