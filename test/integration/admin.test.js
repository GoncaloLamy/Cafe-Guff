import { describe, it, expect, vi, beforeEach, afterAll, beforeAll,afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { randomCode } from '../../src/utils/randomCode.js';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from "mongoose";
import createMongoMenuRepository from '../../src/repositories/mongoMenuRepository.js';
import createMongoUserRepository from '../../src/repositories/mongoUserRepository.js';

const maxLoginAttempts = Number(process.env.MAX_LOGIN_ATTEMPTS ?? 5);

let mongoServer;
let app;

beforeAll(async () => {
    mongoServer = await  MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri())
}, 30000);

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
})

vi.mock('../../src/utils/randomCode.js',async(importOriginal) => {
        const actual = await importOriginal();
        return{...actual, randomCode: vi.fn(actual.randomCode)}
});

beforeEach(async () => {
    vi.mocked(randomCode).mockReset();
    await mongoose.connection.db.collection('users').insertMany([
        { accessCode: '1234', role: 'admin' },
        { accessCode: '9876', role: 'waiter' },
    ]);
    app = createApp({
        menuRepository: createMongoMenuRepository(),
        userRepository: createMongoUserRepository(),
        authEnabled: true,
    });
});

afterEach(async () => {
    const  collections  = await  mongoose.connection.db.collections();
    for (const key in collections) {
        await collections[key].deleteMany({});
    }
})

const dish = {
    name: 'Crap Fish',
    price: 120,
    allergies: ['shellfish']
}

describe('Admin Permissions', () => {
    it('should be able to create waiters with a random 4 digit password', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' });

        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.body.message).toBe('Login successful');

        const createWaiterResponse = await agent.post('/api/register').send({ accessCode: randomCode(), role: 'waiter' });

        expect(createWaiterResponse.status).toBe(201);
        expect(createWaiterResponse.body.message).toBe('Registration successful');
    })

    it('should be able to return a new 4 digit password if the random password is already in use', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' });


        vi.mocked(randomCode)
            .mockReturnValueOnce('9876')
            .mockReturnValueOnce('1236');
        const createWaiterResponse = await agent.post('/api/register').send({  role: 'waiter' });

        expect(createWaiterResponse.status).toBe(201);
        expect(createWaiterResponse.body.accessCode).toBe('1236');
        expect(randomCode).toHaveBeenCalledTimes(2);
        expect(createWaiterResponse.body.message).toBe('Registration successful');
    })

    it('should be able to add new dishes to menu', async () => {
        const agent = request.agent(app);

        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.status).toBe(200);

        const createDishResponse = await agent.post('/api/menu').send(dish);

        expect(createDishResponse.status).toBe(201);
        expect(createDishResponse.body).toMatchObject(dish);
    })


    it('should be able to update dishes on menu', async () => {
        const agent = request.agent(app);

        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.status).toBe(200);

        const createDishResponse = await agent.post('/api/menu').send(dish);

        expect(createDishResponse.status).toBe(201);
        expect(createDishResponse.body).toMatchObject(dish);

        const updateDishResponse = await agent.put(`/api/menu/${createDishResponse.body.id}`).send({
            ...dish,
            price: 99
        });

        expect(updateDishResponse.status).toBe(200);
        expect(updateDishResponse.body.price).toEqual(99);
    })

    it('should be able to delete waiters', async () => {
        const agent = request.agent(app);

        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.status).toBe(200);

        const createResponse = await agent.post('/api/register').send({ accessCode: '5678', role: 'waiter' });
        expect(createResponse.status).toBe(201);

        const idToDelete = createResponse.body.id;
        expect(idToDelete).toBeDefined();

        const deleteWaiterResponse = await agent.delete(`/api/users/${idToDelete}`);

        expect(deleteWaiterResponse.status).toBe(204);
        expect(deleteWaiterResponse.body).toEqual({});

        const listResponse = await agent.get('/api/users');
        expect(listResponse.body.some(w => w.id === idToDelete)).toBe(false);
    })

    it('should be able to delete dishes from menu', async () => {
        const agent = request.agent(app);

        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.status).toBe(200);

        const createDishResponse = await agent.post('/api/menu').send(dish)

        expect(createDishResponse.status).toBe(201);
        expect(createDishResponse.body).toMatchObject(dish);

        const deleteDishResponse = await agent.delete(`/api/menu/${createDishResponse.body.id}`);

        expect(deleteDishResponse.status).toBe(204);
        expect(deleteDishResponse.body).toEqual({});
    })

    it('view all orders history', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.body.message).toBe('Login successful');

        const ordersResponse = await agent.get('/api/orders');
        expect(ordersResponse.status).toBe(200);
        expect(Array.isArray(ordersResponse.body)).toBe(true);
    })

    it('view all orders history by date', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const ordersResponse = await agent.get('/api/orders?date=2023-10-01');
        expect(ordersResponse.status).toBe(200);
        expect(Array.isArray(ordersResponse.body)).toBe(true);
    })

    it('view all orders history by waiter', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const ordersResponse = await agent.get('/api/orders?waiter=1');
        expect(ordersResponse.status).toBe(200);
        expect(Array.isArray(ordersResponse.body)).toBe(true);
    })

    it('view all waiters ', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const registerResponse = await agent.post('/api/register').send({ accessCode: randomCode(), role: 'waiter' });
        expect(registerResponse.status).toBe(201);
        expect(registerResponse.body.role).toBe('waiter');

        const getWaitersResponse = await agent.get('/api/users');

        expect(getWaitersResponse.status).toBe(200);
        expect(getWaitersResponse.body.length).toBe(2);
    })

    it('admin should create a new admin with the same random code', async () => {
        const adminAgent = request.agent(app);
        const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const createAdminResponse = await adminAgent.post('/api/register').send({ accessCode: randomCode(), role: 'admin' });
        expect(createAdminResponse.status).toBe(201);
        expect(createAdminResponse.body.role).toBe('admin');
    })

    it('waiter should not be able to create a new admin', async () => {
        const waiterAgent = request.agent(app);
        const loginResponse = await waiterAgent.post('/api/login').send({ accessCode: '9876', role: 'waiter' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('waiter');

        const createAdminResponse = await waiterAgent.post('/api/register').send({ accessCode: randomCode(), role: 'admin' });
        expect(createAdminResponse.status).toBe(403);
    })

    it('waiter should not be able to create a new waiter', async () => {
        const waiterAgent = request.agent(app);
        const loginResponse = await waiterAgent.post('/api/login').send({ accessCode: '9876', role: 'waiter' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('waiter');

        const createWaiterResponse = await waiterAgent.post('/api/register').send({ accessCode: randomCode(), role: 'waiter' });
        expect(createWaiterResponse.status).toBe(403);
    })

    it('repeatedly typing the wrong password should  lock the user out for a period of time and give a notice to other users', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' });

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const waiter = { accessCode: randomCode(), role: 'waiter' }
        const createWaiterResponse = await agent.post('/api/register').send(waiter);

        expect(createWaiterResponse.status).toBe(201);

        for (let i = 0; i < maxLoginAttempts - 1; i++) {
            const userLoginResponse = await agent.post('/api/login').send({ ...waiter, accessCode: randomCode() });
            expect(userLoginResponse.status).toBe(401);
        }

        const userLoginResponse = await agent.post('/api/login').send({ ...waiter, accessCode: randomCode() });
        expect(userLoginResponse.body.message).toBe(`Unable to login, max retry attempts reached (${maxLoginAttempts})`);
    })

    it('a deleted waiter should not be able to log in', async () => {
        const adminAgent = request.agent(app);
        const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const createWaiterResponse = await adminAgent.post('/api/register').send({ accessCode: randomCode(), role: 'waiter' });
        expect(createWaiterResponse.status).toBe(201);
        expect(createWaiterResponse.body.role).toBe('waiter');

        const waiterIdToDelete = createWaiterResponse.body.id;
        expect(waiterIdToDelete).toBeDefined();

        const deleteWaiterResponse = await adminAgent.delete(`/api/users/${waiterIdToDelete}`);
        expect(deleteWaiterResponse.status).toBe(204);

        const waiterAgent = request.agent(app);
        const waiterLoginResponse = await waiterAgent.post('/api/login').send({ accessCode: createWaiterResponse.body.accessCode, role: 'waiter' });
        expect(waiterLoginResponse.status).toBe(401);
        expect(waiterLoginResponse.body.message).toBe('Invalid access code');

    })

    it('a deleted dish should not be able to be ordered', async () => {
        const adminAgent = request.agent(app);
        const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const dishToDelete = await adminAgent.post('/api/menu').send(dish);
        expect(dishToDelete.status).toBe(201);

        const dishIdToDelete = dishToDelete.body.id;
        expect(dishIdToDelete).toBeDefined();

        const deleteDishResponse = await adminAgent.delete(`/api/menu/${dishIdToDelete}`);
        expect(deleteDishResponse.status).toBe(204);

        const waiterLoginResponse = await adminAgent.post('/api/login').send({ accessCode: '9876', role: 'waiter' });
        expect(waiterLoginResponse.status).toBe(200);
        expect(waiterLoginResponse.body.role).toBe('waiter');

        const orderResponse = await adminAgent.post('/api/orders').send({ table: 1, dishIds: [dishIdToDelete], notes: ['test order'] });
        expect(orderResponse.status).toBe(404);
        expect(orderResponse.body.error).toBe('Menu item not found');
    })

    it('the last admin should not be able to delete themselves', async () => {
        const adminAgent = request.agent(app);
        const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const deleteAdminResponse = await adminAgent.delete(`/api/users/${loginResponse.body.id}`);
        expect(deleteAdminResponse.status).toBe(403);
        expect(deleteAdminResponse.body.message).toBe('Unable to delete the last admin');
    })
});
