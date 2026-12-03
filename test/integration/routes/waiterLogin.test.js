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

describe('Login required on waiter pages', () => {
    it('waiterPage_notLoggedIn_redirectsToLogin', async () => {
        // Arrange
        const anonymous = request.agent(app);

        // Act
        const response = await anonymous.get('/waiter.html');

        // Assert
        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/login');
    });

    it('myOrdersPage_notLoggedIn_redirectsToLogin', async () => {
        // Arrange
        const anonymous = request.agent(app);

        // Act
        const response = await anonymous.get('/my-orders.html');

        // Assert
        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/login');
    });

    it('waiterPage_loggedInAsWaiter_returns200', async () => {
        // Arrange
        const waiter = await loginAsNewWaiter('4321');

        // Act
        const response = await waiter.get('/waiter.html');

        // Assert
        expect(response.status).toBe(200);
    });

    it('createOrder_notLoggedIn_returns401', async () => {
        // Arrange
        const anonymous = request.agent(app);

        // Act
        const response = await anonymous.post('/api/orders').send({ table: 1, dishIds: [1], notes: [''] });

        // Assert
        expect(response.status).toBe(401);
    });

    it('createOrder_loggedInAsWaiter_returns201WithWaiterId', async () => {
        // Arrange
        const waiter = await loginAsNewWaiter('4321');

        // Act
        const response = await waiter.post('/api/orders').send({ table: 1, dishIds: [1], notes: [''] });

        // Assert
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('waiterId');
    });
});