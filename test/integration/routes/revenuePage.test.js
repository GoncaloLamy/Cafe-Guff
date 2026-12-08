import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../../src/app.js';
import createInMemoryUserRepository from '../../../src/repositories/inMemoryUserRepository.js';

function createRevenueApp() {
    return createApp({
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
}

describe('Owner revenue page', () => {
    it('adminOpensRevenuePage_returnsRevenuePage', async () => {
        const app = createRevenueApp();
        const admin = request.agent(app);
        await admin.post('/api/login').send({ accessCode: '1234' });

        const response = await admin.get('/revenue.html');

        expect(response.status).toBe(200);
        expect(response.text).toContain('Dagens omsætning');
        expect(response.text).toContain('inkl. moms');
    });

    it('waiterOpensRevenuePage_redirectsToWaiterHome', async () => {
        const app = createRevenueApp();
        const waiter = request.agent(app);
        await waiter.post('/api/login').send({ accessCode: '9876' });

        const response = await waiter.get('/revenue.html');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/waiter');
    });

    it('chefOpensRevenuePage_redirectsToKitchenHome', async () => {
        const app = createRevenueApp();
        const chef = request.agent(app);
        await chef.post('/api/login').send({ accessCode: '1111' });

        const response = await chef.get('/revenue.html');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/kitchen');
    });

    it('waiterOpensAdminHome_redirectsToWaiterHome', async () => {
        const app = createRevenueApp();
        const waiter = request.agent(app);
        await waiter.post('/api/login').send({ accessCode: '9876' });

        const response = await waiter.get('/');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/waiter');
    });

    it('chefOpensAdminHome_redirectsToKitchenHome', async () => {
        const app = createRevenueApp();
        const chef = request.agent(app);
        await chef.post('/api/login').send({ accessCode: '1111' });

        const response = await chef.get('/');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/kitchen');
    });

    it('adminOpensAdminHome_returnsPage', async () => {
        const app = createRevenueApp();
        const admin = request.agent(app);
        await admin.post('/api/login').send({ accessCode: '1234' });

        const response = await admin.get('/');

        expect(response.status).toBe(200);
        expect(response.text).toContain('id="menu-admin"');
    });

    it('anonymousOpensRevenuePage_redirectsToLogin', async () => {
        const response = await request(createRevenueApp()).get('/revenue.html');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/login');
    });
});
