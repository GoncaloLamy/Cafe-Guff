// test/mongo/revenueRepository.mongo.js
import mongoose from 'mongoose';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';

const testUri = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/cafeguf_test';

describe('Story 15, revenue queries (MongoDB)', () => {
    let Order;
    let repository;

    beforeAll(async () => {
        await connectDatabase(testUri);
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await disconnectDatabase();
    });

    beforeEach(async () => {
        // Dynamic import: missing files fail the test instead of crashing the whole file
        ({ default: Order } = await import('../../src/models/Order.js')); // assumption: adjust path and name
        const { createOrderRepository } = await import('../../src/repositories/mongoOrderRepository.js'); // assumption: adjust path and name
        await Order.deleteMany({});
        repository = createOrderRepository();
    });

    it('findPaidAndClosedBetween_ordersInRange_returnsThem', async () => {
        // Arrange
        const from = new Date('2026-12-03T23:00:00.000Z');
        const to = new Date('2026-12-04T23:00:00.000Z');
        await Order.create({
            tableNumber: 3,
            dishIds: ['1', '2'],
            total: 150,
            createdAt: new Date('2026-12-04T10:00:00.000Z'),
            paid: true,
            closedAt: new Date('2026-12-04T10:00:00.000Z')
        });

        // Act
        const found = await repository.findPaidAndClosedBetween(from, to);

        // Assert
        expect(found).toHaveLength(1);
        expect(found[0].price).toBe(150);
    });

    it('findPaidAndClosedBetween_cancelledOrder_excludesIt', async () => {
        await Order.create({
            tableNumber: 3,
            dishIds: ['1'],
            total: 65,
            createdAt: new Date('2026-12-04T10:00:00.000Z'),
            paid: true,
            closedAt: new Date('2026-12-04T10:00:00.000Z'),
            status: 'cancelled',
        });

        const found = await repository.findPaidAndClosedBetween(
            new Date('2026-12-03T23:00:00.000Z'),
            new Date('2026-12-04T23:00:00.000Z'),
        );

        expect(found).toHaveLength(0);
    });

    it('findPaidAndClosedBetween_paidSplitBills_returnsBillPrices', async () => {
        await Order.create({
            tableNumber: 3,
            dishIds: ['1', '2'],
            total: 150,
            createdAt: new Date('2026-12-04T10:00:00.000Z'),
            paid: false,
            status: 'new',
            bills: [
                {
                    tableNumber: 3,
                    dishIds: ['1'],
                    price: 65,
                    paid: true,
                    closedAt: new Date('2026-12-04T10:00:00.000Z'),
                },
                {
                    tableNumber: 3,
                    dishIds: ['2'],
                    price: 85,
                    paid: true,
                    closedAt: new Date('2026-12-04T11:00:00.000Z'),
                },
            ],
        });

        const found = await repository.findPaidAndClosedBetween(
            new Date('2026-12-03T23:00:00.000Z'),
            new Date('2026-12-04T23:00:00.000Z'),
        );

        expect(found.map((entry) => entry.price).sort((a, b) => a - b))
            .toEqual([65, 85]);
    });
});