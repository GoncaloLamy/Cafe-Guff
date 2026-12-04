import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import createInMemoryMenuRepository from '../../src/repositories/inMemoryMenuRepository.js';
import createInMemoryOrderRepository from '../../src/repositories/inMemoryOrderRepository.js';
import createInMemoryUserRepository from '../../src/repositories/inMemoryUserRepository.js';


let app;

beforeEach(() => {
    app = createApp({
        menuRepository: createInMemoryMenuRepository(),
        userRepository: createInMemoryUserRepository(),
        authEnabled: true,
    });
});

const waiterCreds = {
    accessCode: '9876',
    role: 'waiter'

}

describe('kitchen test', () => {
    it('kitchen_shouldOnlyGetDisplayedFoodItems_returnFoodItems',async () => {
        const agent = request.agent(app);
         await agent.post('/api/login').send(waiterCreds);
        const order = await  agent.post('/api/orders').send({
            table: 1,
             dishIds: [1, 4, 5],
             notes: ['', '', ''],
        });

        expect(order.status).toBe(201);
        expect(order.body.id).toBeDefined();
        expect(order.body.total).toBe(150);
        expect(order.body.items).toHaveLength(3);

        const sendToKitchen = await agent.post(`/api/orders/${order.body.id}/send`)

        expect(sendToKitchen.status).toBe(200);
        const kitchenOrders = await agent.get('/api/kitchen/orders');
        expect(kitchenOrders.status).toBe(200);
        expect(kitchenOrders.body).toHaveLength(1);
        expect(kitchenOrders.body[0].items).toHaveLength(1);
        expect(kitchenOrders.body[0].items).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ id: '1', name: 'Soup of the day', price: 65, category: 'Food' }),
            ])
        );

    });

    it('kitchen_shouldNotDisplayPreviouslySentBeverageOnlyOrder_returnNoKitchenOrders', async () => {
        const orderRepository = createInMemoryOrderRepository();
        const order = await orderRepository.create({
            tableNumber: 4,
            dishIds: ['3'],
            items: [{ id: '3', name: 'Cola', price: 35, category: 'Beverage' }],
            notes: [''],
            total: 35,
            createdAt: new Date().toISOString(),
        });
        await orderRepository.send(order.id);
        const kitchenApp = createApp({
            menuRepository: createInMemoryMenuRepository(),
            orderRepository,
            userRepository: createInMemoryUserRepository(),
        });

        const kitchenOrders = await request(kitchenApp).get('/api/kitchen/orders');

        expect(kitchenOrders.status).toBe(200);
        expect(kitchenOrders.body).toHaveLength(0);
    });

    it('kitchen_shouldNotGetDesserts_returnNoKitchenOrders', async () => {
        const orderRepository = createInMemoryOrderRepository();
        const order = await orderRepository.create({
            tableNumber: 4,
            dishIds: ['5'],
            items: [{ id: '5', name: 'Sorbet', price: 50, category: 'Dessert' }],
            notes: [''],
            total: 50,
            createdAt: new Date().toISOString(),
        });
        await orderRepository.send(order.id);
        const kitchenApp = createApp({
            menuRepository: createInMemoryMenuRepository(),
            orderRepository,
            userRepository: createInMemoryUserRepository(),
        });

        const kitchenOrders = await request(kitchenApp).get('/api/kitchen/orders');
        expect(kitchenOrders.status).toBe(200);
        expect(kitchenOrders.body).toHaveLength(0);
    });

});