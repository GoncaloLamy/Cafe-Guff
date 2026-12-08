// test/integration/menuAuth.test.js
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from '../../src/app.js';
import createInMemoryUserRepository from '../../src/repositories/inMemoryUserRepository.js';

function createMenuApp() {
    return createApp({
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
}

describe('Menu endpoints require login', () => {
    // Decision: not logged in gets 401 from the API, not a redirect to the login page
    it('createDish_notLoggedIn_returns401', async () => {
        // Arrange
        const app = createMenuApp();

        // Act
        const response = await request(app)
            .post('/api/menu')
            .send({ name: 'Pasta', price: 95, allergies: [], beverage: false });

        // Assert
        expect(response.status).toBe(401);
        expect(response.body.message).toBe('Not logged in');
    });
});