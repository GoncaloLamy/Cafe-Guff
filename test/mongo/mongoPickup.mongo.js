import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';
import Order from '../../src/models/Order.js';
import createMongoOrderRepository from '../../src/repositories/mongoOrderRepository.js';

const testUri = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/cafeguf_test';
const orderData = { tableNumber: 3, dishIds: ['1', '2'], notes: ['', ''], total: 150, createdAt: '2026-11-30T10:00:00.000Z' };

describe('Mongo pickup and sentAt', () => {
    let repository;

    beforeAll(async () => {
        await connectDatabase(testUri);
    });

    afterAll(async () => {
        await disconnectDatabase();
    });

    beforeEach(async () => {
        await mongoose.connection.dropDatabase();
        repository = createMongoOrderRepository();
    });

    it('updateStatus_pickedUp_isAcceptedBySchema', async () => {
        // Arrange
        const created = await repository.create(orderData);

        // Act
        await repository.updateStatus(created.id, 'picked_up');
        const doc = await Order.findById(created.id);

        // Assert
        await expect(doc.validate()).resolves.toBeUndefined();
    });

    it('findSent_pickedUpOrder_isNotListed', async () => {
        // Arrange
        const created = await repository.create(orderData);
        await repository.send(created.id);
        await repository.updateStatus(created.id, 'picked_up');

        // Act
        const sent = await repository.findSent();

        // Assert
        expect(sent).toHaveLength(0);
    });

    it('send_newOrder_returnsSentAtAsIsoString', async () => {
        // Arrange
        const created = await repository.create(orderData);

        // Act
        const sent = await repository.send(created.id);

        // Assert
        expect(sent.sentAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
});