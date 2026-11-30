import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';
import createMongoOrderRepository from '../../src/repositories/mongoOrderRepository.js';

const testUri = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/cafeguf_test';
const cancelled = { type: 'ORDER_CANCELLED', orderId: '1', table: 3, dishIds: ['1', '2'] };
const removed = { type: 'DISH_REMOVED', orderId: '1', table: 3, dishId: '1' };
const orderData = {
    tableNumber: 3,
    dishIds: ['1', '2'],
    notes: ['', ''],
    total: 150,
    createdAt: '2026-11-30T10:00:00.000Z',
};

describe('Mongo kitchen notifications', () => {
    let repository;

    beforeAll(async () => {
        await connectDatabase(testUri);
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await disconnectDatabase();
    });

    beforeEach(async () => {
        await mongoose.connection.dropDatabase();
        repository = createMongoOrderRepository();
    });

    it('findKitchenNotifications_noNotifications_returnsEmptyList', async () => {
        // Arrange
        // Act
        const notifications = await repository.findKitchenNotifications();

        // Assert
        expect(notifications).toEqual([]);
    });

    it('addKitchenNotification_orderCancelled_isReturnedExactlyAsAdded', async () => {
        // Arrange
        await repository.addKitchenNotification(cancelled);

        // Act
        const notifications = await repository.findKitchenNotifications();

        // Assert
        expect(notifications).toEqual([cancelled]);
    });

    it('findKitchenNotifications_twoNotifications_returnsOldestFirst', async () => {
        // Arrange
        await repository.addKitchenNotification(removed);
        await repository.addKitchenNotification(cancelled);

        // Act
        const notifications = await repository.findKitchenNotifications();

        // Assert
        expect(notifications).toEqual([removed, cancelled]);
    });

    it('addKitchenNotification_afterNewRepositoryInstance_notificationIsStillThere', async () => {
        // Arrange
        await repository.addKitchenNotification(cancelled);

        // Act
        const notifications = await createMongoOrderRepository().findKitchenNotifications();

        // Assert
        expect(notifications).toEqual([cancelled]);
    });

    it('updateStatus_cancelled_returnsOrderWithCancelledStatus', async () => {
        // Arrange
        const order = await repository.create(orderData);

        // Act
        const updated = await repository.updateStatus(order.id, 'cancelled');

        // Assert
        expect(updated.status).toBe('cancelled');
    });
});