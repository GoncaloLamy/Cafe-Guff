import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../../src/app.js';
import createInMemoryUserRepository from '../../../src/repositories/inMemoryUserRepository.js';

function createLoginApp() {
    return createApp({
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
}

describe('Login page route', () => {
    it('serves the login page at /login', async () => {
        const response = await request(createLoginApp()).get('/login');

        expect(response.status).toBe(200);
        expect(response.text).toContain('id="login-form"');
    });

    it('redirects the old login.html path to /login', async () => {
        const response = await request(createLoginApp()).get('/login.html');

        expect(response.status).toBe(301);
        expect(response.headers.location).toBe('/login');
    });

    it.each([
        ['1234', '/'],
        ['9876', '/waiter'],
        ['1111', '/kitchen'],
    ])('loginPage_loggedInAs%s_redirectsToRoleHome', async (accessCode, expectedPath) => {
        const app = createLoginApp();
        const agent = request.agent(app);
        await agent.post('/api/login').send({ accessCode });

        const response = await agent.get('/login');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe(expectedPath);
    });
});
