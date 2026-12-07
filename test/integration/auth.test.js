import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { randomCode } from '../../src/utils/randomCode.js';
import createInMemoryMenuRepository from '../../src/repositories/inMemoryMenuRepository.js';
import createInMemoryUserRepository from '../../src/repositories/inMemoryUserRepository.js';

const maxLoginAttempts = Number(process.env.MAX_LOGIN_ATTEMPTS ?? 5);

let app;

vi.mock('../../src/utils/randomCode.js',async(importOriginal) => {
        const actual = await importOriginal();
        return{...actual, randomCode: vi.fn(actual.randomCode)}
});

beforeEach(() => {
    vi.mocked(randomCode).mockReset();
    app = createApp({
        menuRepository: createInMemoryMenuRepository(),
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
});

const dish = {
    name: 'Crap Fish',
    price: 120,
    allergies: ['shellfish'],
    category: 'Food',
}

describe('Admin Permissions', () => {
    it('register_adminCreatesWaiter_returns201', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' });

        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.body.message).toBe('Login successful');

        const createWaiterResponse = await agent.post('/api/register').send({ accessCode: randomCode(), role: 'waiter' });

        expect(createWaiterResponse.status).toBe(201);
        expect(createWaiterResponse.body.message).toBe('Registration successful');
    })

    it('register_adminShouldGenerateANewCodeIfTheRandomCodeIsAlreadyInUse_returns201', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' });

        vi.mocked(randomCode)
            .mockReturnValueOnce('9876')
            .mockReturnValueOnce('1236');
        const createWaiterResponse = await agent.post('/api/register').send({  role: 'waiter' });

        expect(createWaiterResponse.status).toBe(201);
        expect(createWaiterResponse.body).not.toHaveProperty('accessCode');
        expect(randomCode).toHaveBeenCalledTimes(2);
        expect(createWaiterResponse.body.message).toBe('Registration successful');
    })

    it('createMenuItem_adminShouldBeAbleToAddNewDishesToMenu_returns201', async () => {
        const agent = request.agent(app);

        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.status).toBe(200);

        const createDishResponse = await agent.post('/api/menu').send(dish);

        expect(createDishResponse.status).toBe(201);
        expect(createDishResponse.body).toMatchObject(dish);
    })


    it('updateMenuItem_adminShouldBeAbleToUpdateDishesOnMenu_returns200', async () => {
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

    it('deleteUser_adminShouldBeAbleToDeleteWaiters_returns204', async () => {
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

    it('deleteMenuItem_adminShouldBeAbleToDeleteDishesFromMenu_returns204', async () => {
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

    it('deleteMenuItem_orderHistoryPreservesDishSnapshot_returns200', async () => {
        const agent = request.agent(app);
        await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        const menuItemResponse = await agent.post('/api/menu').send(dish);
        const orderResponse = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [menuItemResponse.body.id],
        });

        await agent.delete(`/api/menu/${menuItemResponse.body.id}`);

        const historyResponse = await agent.get('/api/orders');

        expect(historyResponse.status).toBe(200);
        expect(historyResponse.body).toContainEqual(expect.objectContaining({
            id: orderResponse.body.id,
            items: [{
                id: menuItemResponse.body.id,
                name: dish.name,
                price: dish.price,
                category: dish.category,
            }],
        }));
    })

    it('view_restaurantOrders_return200', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');
        expect(loginResponse.body.message).toBe('Login successful');

        const ordersResponse = await agent.get('/api/orders');

        expect(ordersResponse.status).toBe(200);
        expect(Array.isArray(ordersResponse.body)).toBe(true);
    })

    it('view_restaurantOrders_byDate_return200', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const createOrderResponse = await agent.post('/api/orders').send({
            table: 1,
            dishIds: [1],
            notes: ['']
        });

        expect(createOrderResponse.status).toBe(201);

        const { id, createdAt} = createOrderResponse.body;
        const date = createdAt.slice(0, 10);

        const ordersResponse = await agent.get(`/api/orders?date=${date}`);

        expect(ordersResponse.status).toBe(200);
        expect(Array.isArray(ordersResponse.body)).toBe(true);
        expect(ordersResponse.body).toContainEqual(expect.objectContaining({ id }));
    })

    /*
    it('view_restaurantOrders_byWaiter_return200', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' })
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const ordersResponse = await agent.get('/api/orders?waiter=1');
        expect(ordersResponse.status).toBe(200);
        expect(Array.isArray(ordersResponse.body)).toBe(true);
    })
    */

    it('view_restaurantOrders_byDate_return200', async () => {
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

    it('register_adminShouldCreateANewAdminWithTheSameRandomCode_return201', async () => {
        const adminAgent = request.agent(app);
        const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const createAdminResponse = await adminAgent.post('/api/register').send({ accessCode: randomCode(), role: 'admin' });
        expect(createAdminResponse.status).toBe(201);
        expect(createAdminResponse.body.role).toBe('admin');
    })

    it('register_waiterShouldNotBeAbleToCreateANewAdmin_return403', async () => {
        const waiterAgent = request.agent(app);
        const loginResponse = await waiterAgent.post('/api/login').send({ accessCode: '9876', role: 'waiter' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('waiter');

        const createAdminResponse = await waiterAgent.post('/api/register').send({ accessCode: randomCode(), role: 'admin' });
        expect(createAdminResponse.status).toBe(403);
    })

    it('register_waiterShouldNotBeAbleToCreateANewWaiter_return403', async () => {
        const waiterAgent = request.agent(app);
        const loginResponse = await waiterAgent.post('/api/login').send({ accessCode: '9876', role: 'waiter' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('waiter');

        const createWaiterResponse = await waiterAgent.post('/api/register').send({ accessCode: randomCode(), role: 'waiter' });
        expect(createWaiterResponse.status).toBe(403);
    })

    it('login_repeatedlyTypingTheWrongPasswordShouldLockTheUserOutForAPeriodOfTimeAndGiveANoticeToOtherUsers_return423', async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/login').send({ accessCode: '1234', role: 'admin' });

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const waiter = { accessCode: randomCode(), role: 'waiter' }
        const createWaiterResponse = await agent.post('/api/register').send(waiter);

        expect(createWaiterResponse.status).toBe(201);

        let userLoginResponse;
        for (let i = 0; i < maxLoginAttempts - 1; i++) {
            userLoginResponse = await agent.post('/api/login').send({ ...waiter, accessCode: '6543' });
            expect(userLoginResponse.status).toBe(401);
        }

        userLoginResponse = await agent.post('/api/login').send({ ...waiter, accessCode: '6543' });

        expect(userLoginResponse.body.message).toBe(`Unable to login, max retry attempts reached (${maxLoginAttempts})`);
        expect(userLoginResponse.status).toBe(423);
    })

    it('login_aDeletedWaiterShouldNotBeAbleToLogIn_return401', async () => {
        const adminAgent = request.agent(app);
        const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const waiterAccessCode = '5678';
        const createWaiterResponse = await adminAgent.post('/api/register').send({
            accessCode: waiterAccessCode,
            role: 'waiter',
        });
        expect(createWaiterResponse.status).toBe(201);
        expect(createWaiterResponse.body.role).toBe('waiter');

        const waiterIdToDelete = createWaiterResponse.body.id;
        expect(waiterIdToDelete).toBeDefined();

        const deleteWaiterResponse = await adminAgent.delete(`/api/users/${waiterIdToDelete}`);
        expect(deleteWaiterResponse.status).toBe(204);

        const waiterAgent = request.agent(app);
        const waiterLoginResponse = await waiterAgent.post('/api/login').send({
            accessCode: waiterAccessCode,
            role: 'waiter',
        });
        expect(waiterLoginResponse.status).toBe(401);
        expect(waiterLoginResponse.body.message).toBe('Invalid access code');

    })

    it('login_aDeletedDishShouldNotBeAbleToBeOrdered_return404', async () => {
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

    it('login_theLastAdminShouldNotBeAbleToDeleteThemselves_return403', async () => {
        const adminAgent = request.agent(app);
        const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('admin');

        const deleteAdminResponse = await adminAgent.delete(`/api/users/${loginResponse.body.id}`);
        expect(deleteAdminResponse.status).toBe(403);
        expect(deleteAdminResponse.body.message).toBe('Unable to delete the last admin');
    })
   it('register_waiterNotToHaveAccessCode', async () => {
       const adminAgent = request.agent(app);
       const loginResponse = await adminAgent.post('/api/login').send({ accessCode: '1234', role: 'admin' });
       expect(loginResponse.status).toBe(200);
       expect(loginResponse.body.role).toBe('admin');

       const createWaiterResponse = await adminAgent.post('/api/register').send({
           accessCode: '5678',
           role: 'waiter',
       });
       expect(createWaiterResponse.status).toBe(201);
       expect(createWaiterResponse.body).toMatchObject({
           id: expect.any(String),
           role: 'waiter',
           message: 'Registration successful',
       });
       expect(createWaiterResponse.body).not.toHaveProperty('accessCode');
   });
});
describe('kitchen chef tests', () => {
    it('login_aKitchenChefShouldBeAbleToViewTheMenu_return200', async () => {
        const chefAgent = request.agent(app);
        const loginResponse = await chefAgent.post('/api/login').send({accessCode: '1111', role: 'chef'});
        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.role).toBe('chef');

        const menuResponse = await chefAgent.get('/api/menu');
        expect(menuResponse.status).toBe(200);
    })


    it('login_ifNotLoggedInShouldNotBeAbleToViewTheKitchenOrders_returnToLogin', async () => {
        const loginResponse = await request(app).get('/kitchen.html');
        expect(loginResponse.status).toBe(302);
        expect(loginResponse.headers.location).toBe('/login');

    });

});

