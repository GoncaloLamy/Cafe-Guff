import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';
import createMongoOrderRepository from '../../src/repositories/mongoOrderRepository.js';
import createOrderService from '../../src/services/orderService.js';

const testUri = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/cafeguf_test';
const orderData = { tableNumber: 3, dishIds: ['1', '2'], notes: ['', ''], total: 150, createdAt: '2026-11-30T10:00:00.000Z' };

describe('Mongo cancel order', () => {
    let repository;
    let service;

    beforeAll(async () => {
        await connectDatabase(testUri);
    });

    afterAll(async () => {
        await disconnectDatabase();
    });

    beforeEach(async () => {
        await mongoose.connection.dropDatabase();
        repository = createMongoOrderRepository();
        service = createOrderService(repository, null);
    });

    it('cancelOrder_activeOrder_returnsCancelledStatus', async () => {
        // Arrange
        const order = await repository.create(orderData);

        // Act
        const result = await service.cancelOrder(order.id);

        // Assert
        expect(result.order.status).toBe('cancelled');
    });

    it('cancelOrder_activeOrder_storesOrderCancelledNotification', async () => {
        // Arrange
        const order = await repository.create(orderData);

        // Act
        await service.cancelOrder(order.id);
        const notifications = await repository.findKitchenNotifications();

        // Assert
        expect(notifications).toEqual([
            { type: 'ORDER_CANCELLED', orderId: order.id, table: 3, dishIds: ['1', '2'] },
        ]);
    });

    it('cancelOrder_unknownOrder_returnsErrorAndStoresNoNotification', async () => {
        // Arrange
        const unknownId = '999';

        // Act
        const result = await service.cancelOrder(unknownId);
        const notifications = await repository.findKitchenNotifications();

        // Assert
        expect(result.error).toBeDefined();
        expect(notifications).toEqual([]);
    });
});