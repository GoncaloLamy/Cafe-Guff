import { describe, expect, it, beforeEach } from 'vitest';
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

describe('kitchen authentication', () => {
    it('kitchenPage_withoutLogin_redirectsToLogin', async () => {
        const response = await request(app).get('/kitchen.html');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/login');
    });

    it('kitchenPage_chefLoggedIn_returnsKitchenPageAtShortPath', async () => {
        const agent = request.agent(app);
        const login = await agent.post('/api/login').send({ accessCode: '1111' });

        expect(login.status).toBe(200);
        expect(login.body.role).toBe('chef');

        const response = await agent.get('/kitchen');

        expect(response.status).toBe(200);
        expect(response.text).toContain('<h1 class="kitchen-header__title">Køkken</h1>');
    });

    it('kitchenPage_legacyPathLoggedIn_redirectsToShortPath', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send({ accessCode: '1111' });

        const response = await agent.get('/kitchen.html');

        expect(response.status).toBe(301);
        expect(response.headers.location).toBe('/kitchen');
    });

    it('register_chefAsAdmin_createsChefAccount', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send({ accessCode: '1234' });

        const response = await agent.post('/api/register').send({
            accessCode: '1122',
            role: 'chef',
        });

        expect(response.status).toBe(201);
        expect(response.body.role).toBe('chef');
    });
});
