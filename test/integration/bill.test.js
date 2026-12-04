import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import createInMemoryMenuRepository from '../../src/repositories/inMemoryMenuRepository.js';
import createInMemoryUserRepository from '../../src/repositories/inMemoryUserRepository.js';

let app;

beforeEach(() => {
    app = createApp({
        menuRepository: createInMemoryMenuRepository(),
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
});

const adminCreds = {
    accessCode: '1234',
    role: 'admin'
}

describe('Bestillinger', () => {
    it('order_shouldBeCanceledAndShowCanseledNotDeleted_returnCanceled', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send(adminCreds);

        const order = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [1],
            notes: ['']
        });

        await agent.post(`/api/orders/${order.body.id}/cancel`);
        const fetchedCancel = await agent.get(`/api/orders/${order.body.id}`);

        expect(fetchedCancel.status).toBe(200)
        expect(fetchedCancel.body).toHaveProperty('status', 'cancelled');
    });

    it('order_shouldshowTableNumber_returnTableNumber', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send(adminCreds);

        const order = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [1],
            notes: ['']
        });

        const bill = await agent.get(`/api/orders/${order.body.id}`);

        expect(bill.status).toBe(200);
        expect(bill.body).toHaveProperty('table', 1);
    });

    it('order_shouldShowWaiterId_returnWaiterId', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send(adminCreds);

        const order = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [1],
            notes: ['']
        });

        const bill = await agent.get(`/api/orders/${order.body.id}`);

        expect(bill.status).toBe(200);
        expect(bill.body).toHaveProperty('waiterId', '1');
    });

    it('order_shouldShowDate_returnDate', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send(adminCreds);

        const order = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [1],
            notes: ['']
        });

        const bill = await agent.get(`/api/orders/${order.body.id}`);

        expect(bill.status).toBe(200);
        expect(bill.body).toHaveProperty('date');
    });

    it('order_shouldShowTotal_returnTotal', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send(adminCreds);

        const order = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [1],
            notes: ['']
        });

        const bill = await agent.get(`/api/orders/${order.body.id}`);

        expect(bill.status).toBe(200);
        expect(bill.body).toHaveProperty('total', 145);
    });

    it('order_shouldReturn404IfOrderNotFound_return404', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send(adminCreds);

        const bill = await agent.get(`/api/orders/999`);

        expect(bill.status).toBe(404);
    });

    it('order_shouldShowOrderFromSpecifiDate_returnDate', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send(adminCreds);

        const order = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [1],
            notes: ['']
        });

        const date = new Date(order.body.date).toISOString().split('T')[0];
        const orders = await agent.get(`/api/orders?date=${date}`);

        expect(orders.status).toBe(200);
        expect(orders.body.length).toBeGreaterThan(0);
        expect(orders.body[0]).toHaveProperty('date');
        const orderDate = new Date(orders.body[0].date).toISOString().split('T')[0];
        expect(orderDate).toBe(date);
    });
});