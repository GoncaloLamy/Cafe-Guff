// test/integration/revenue.test.js
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from '../../src/app.js';
import createInMemoryUserRepository from '../../src/repositories/inMemoryUserRepository.js';

function createRevenueApp() {
    return createApp({
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
}

async function login(app, accessCode) {
    const agent = request.agent(app);
    await agent.post('/api/login').send({ accessCode });
    return agent;
}

describe('Story 15, owner sees todays revenue', () => {
    // Criterion: the owner sees the total revenue of todays finished orders
    it('getRevenueToday_paidAndClosedOrders_returnsTotal', async () => {
        // Arrange
        const admin = await login(createRevenueApp(), '1234');
        const first = await admin
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });
        const second = await admin
            .post('/api/orders')
            .send({ table: 4, dishIds: [1], notes: [''] });
        await admin.post(`/api/orders/${first.body.id}/close`);
        await admin.post(`/api/orders/${second.body.id}/close`);

        // Act
        const response = await admin.get('/api/revenue/today');

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.total).toBe(first.body.price + second.body.price);
    });

    // Decision: cancelled orders do not count
    it('getRevenueToday_cancelledOrder_isNotCounted', async () => {
        // Arrange
        const admin = await login(createRevenueApp(), '1234');
        const paid = await admin
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });
        const cancelled = await admin
            .post('/api/orders')
            .send({ table: 4, dishIds: [1], notes: [''] });
        await admin.post(`/api/orders/${paid.body.id}/close`);
        await admin.post(`/api/orders/${cancelled.body.id}/cancel`);

        // Act
        const response = await admin.get('/api/revenue/today');

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.total).toBe(paid.body.price);
    });

    // Decision: the amount uses the prices stored on the order, not the current menu
    it('getRevenueToday_menuPriceChangedAfterOrder_usesPriceFromOrder', async () => {
        // Arrange
        const admin = await login(createRevenueApp(), '1234');
        const created = await admin
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });
        await admin.post(`/api/orders/${created.body.id}/close`);
        const menuChange = await admin
            .put('/api/menu/1')
            .send({
                name: 'Soup of the day',
                price: 999,
                allergies: ['milk'],
                beverage: false,
            });

        // Act
        const response = await admin.get('/api/revenue/today');

        // Assert
        expect(menuChange.status).toBe(200);
        expect(response.status).toBe(200);
        expect(response.body.total).toBe(created.body.price);
    });

    // Decision: only admin can see the revenue, a waiter is denied
    it('getRevenueToday_waiter_isDenied', async () => {
        // Arrange
        const app = createRevenueApp();
        const waiter = await login(app, '9876');

        // Act
        const response = await waiter.get('/api/revenue/today');

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.message).toBe('Access denied');
    });

    it('getRevenueToday_splitBillsPaidAndClosed_returnsBillPrices', async () => {
        // Arrange
        const admin = await login(createRevenueApp(), '1234');
        const order = await admin
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });
        const split = await admin
            .post(`/api/orders/${order.body.id}/split`)
            .send({ bills: [[1], [2]] });

        await admin.post(`/api/bills/${split.body.bills[0].id}/close`);
        await admin.post(`/api/bills/${split.body.bills[1].id}/close`);

        // Act
        const response = await admin.get('/api/revenue/today');

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.total).toBe(150);
    });

});