// test/mongo/receiptRepository.test.js
import mongoose from 'mongoose';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';

const testUri = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/cafeguf_test';

describe('Story 17, receiptRepository (MongoDB)', () => {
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
        const { default: Receipt } = await import('../../src/models/Receipt.js');
        const { createReceiptRepository } = await import('../../src/repositories/mongoReceiptRepository.js');
        await Receipt.deleteMany({});
        repository = createReceiptRepository();
    });

    it('save_receipt_canBeFoundAgain', async () => {
        // Arrange
        const receipt = { orderId: 'abc', date: '2026-12-03', table: 3, dishIds: ['1', '2'], price: 150, waiter: 'Anna' };

        // Act
        await repository.save(receipt);
        const found = await repository.findByDateAndTable('2026-12-03', 3);

        // Assert
        expect(found).toHaveLength(1);
        expect(found[0]).toMatchObject(receipt);
    });

    it('findAll_receipts_returnsAllReceipts', async () => {
        // Arrange
        const receipt = { orderId: 'abc', date: '2026-12-03', table: 3, dishIds: ['1'], price: 150, waiter: 'Anna' };
        await repository.save(receipt);

        // Act
        const found = await repository.findAll();

        // Assert
        expect(found).toHaveLength(1);
        expect(found[0]).toMatchObject(receipt);
    });
});