import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';
import Order from '../../src/models/Order.js';
import createMongoOrderRepository from '../../src/repositories/mongoOrderRepository.js';

const testUri = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/cafeguf_test';
const orderData = {
    tableNumber: 3,
    dishIds: ['1', '2'],
    notes: ['', 'Uden løg'],
    total: 160,
    createdAt: '2026-11-30T10:00:00.000Z',
};

describe('Mongo order repository', () => {
    let repository;

    beforeAll(async () => {
        await connectDatabase(testUri);
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await disconnectDatabase();
    });

    beforeEach(async () => {
        await Order.deleteMany({});
        repository = createMongoOrderRepository();
    });

    it('create_validOrder_returnsOrderWithIdAndNotPaid', async () => {
        // Arrange
        // Act
        const order = await repository.create(orderData);

        // Assert
        expect(order.id).toMatch(/^[a-f0-9]{24}$/);
        expect(order).toMatchObject({ ...orderData, paid: false });
    });

    it('findById_afterNewRepositoryInstance_returnsSavedOrder', async () => {
        // Arrange
        const created = await repository.create(orderData);

        // Act
        const found = await createMongoOrderRepository().findById(created.id);

        // Assert
        expect(found).toEqual(created);
    });

    it('create_orderItemsSnapshot_survivesRepositoryReload', async () => {
        // Arrange
        const orderWithItems = {
            ...orderData,
            items: [
                { id: '1', name: 'Soup of the day', price: 65, category: 'Food' },
                { id: '3', name: 'Cola', price: 35, category: 'Beverage' },
            ],
        };

        // Act
        const created = await repository.create(orderWithItems);
        const found = await createMongoOrderRepository().findById(created.id);

        // Assert
        expect(found.items).toEqual(orderWithItems.items);
    });

    it('findById_unknownOrInvalidId_returnsNull', async () => {
        // Arrange
        // Act
        const invalid = await repository.findById('999');
        const unknown = await repository.findById('aaaaaaaaaaaaaaaaaaaaaaaa');

        // Assert
        expect(invalid).toBeNull();
        expect(unknown).toBeNull();
    });

    it('update_newDishes_returnsUpdatedOrder', async () => {
        // Arrange
        const created = await repository.create(orderData);

        // Act
        const updated = await repository.update(created.id, {
            dishIds: ['1'],
            notes: [''],
            total: 125,
        });

        // Assert
        expect(updated).toMatchObject({ dishIds: ['1'], notes: [''], total: 125 });
    });

    it('close_existingOrder_marksOrderAsPaid', async () => {
        // Arrange
        const created = await repository.create(orderData);

        // Act
        const closed = await repository.close(created.id);

        // Assert
        expect(closed.paid).toBe(true);
    });

    it('findPaidAndClosedBetween_paidClosedOrder_returnsOrder', async () => {
        // Arrange
        const created = await repository.create(orderData);
        await repository.close(created.id);

        // Act
        const found = await repository.findPaidAndClosedBetween(
            new Date('2020-01-01T00:00:00.000Z'),
            new Date('2100-01-01T00:00:00.000Z'),
        );

        // Assert
        expect(found).toHaveLength(1);
        expect(found[0]).toMatchObject({ id: created.id, price: 160, paid: true });
    });

    it('send_newOrder_returnsStatusNew', async () => {
        // Arrange
        const created = await repository.create(orderData);

        // Act
        const sent = await repository.send(created.id);

        // Assert
        expect(sent.status).toBe('new');
    });

    it('send_alreadySentOrder_returnsError', async () => {
        // Arrange
        const created = await repository.create(orderData);
        await repository.send(created.id);

        // Act
        const result = await repository.send(created.id);

        // Assert
        expect(result).toEqual({ error: 'order-already-sent' });
    });

    it('findSent_twoOrdersSent_listsInTheOrderTheyWereSent', async () => {
        // Arrange
        const first = await repository.create(orderData);
        const second = await repository.create(orderData);
        await repository.send(second.id);
        await repository.send(first.id);

        // Act
        const sent = await repository.findSent();

        // Assert
        expect(sent.map((order) => order.id)).toEqual([second.id, first.id]);
    });

    it('split_byDish_returnsSeparateBillsAndCloseBillMarksOnePaid', async () => {
        // Arrange
        const created = await repository.create(orderData);
        const bills = [{ dishIds: ['1'], price: 125 }, { dishIds: ['2'], price: 35 }];

        // Act
        const split = await repository.split(created.id, bills);
        const closed = await repository.closeBill(split[0].id);
        const other = await repository.findBillById(split[1].id);

        // Assert
        expect(split).toHaveLength(2);
        expect(closed.paid).toBe(true);
        expect(other.paid).toBe(false);
    });

    it('findBillById_unknownBill_returnsNull', async () => {
        // Arrange
        // Act
        const bill = await repository.findBillById('9999');

        // Assert
        expect(bill).toBeNull();
    });
});
