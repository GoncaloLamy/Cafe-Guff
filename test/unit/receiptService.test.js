// test/unit/receiptService.test.js
import { describe, it, expect } from 'vitest';
import { createReceipt, findReceipts } from '../../src/services/receiptService.js'; // assumption: adjust path and names

// Fake repository: remembers what is saved and can find it again
const createFakeReceiptRepository = (receipts = []) => {
    const fake = {
        saved: [],
        save: async (receipt) => {
            fake.saved.push(receipt);
            return receipt;
        },
        findByDateAndTable: async (date, table) =>
            receipts.filter(r => r.date === date && r.table === table)
    };
    return fake;
};

describe('Story 17, receiptService', () => {
    it('createReceipt_paidBill_storesDateDishesPriceAndWaiter', async () => {
        // Arrange
        const repository = createFakeReceiptRepository();
        const order = { id: 'abc', table: 3, dishIds: ['1', '2'], price: 150, waiter: 'Anna' };

        // Act
        await createReceipt(order, repository);

        // Assert
        expect(repository.saved).toHaveLength(1);
        expect(repository.saved[0]).toEqual(
            expect.objectContaining({
                date: expect.any(String),
                dishIds: ['1', '2'],
                price: 150,
                waiter: 'Anna'
            })
        );
    });

    it('findReceipts_dateAndTable_returnsMatchingReceipt', async () => {
        // Arrange
        const receipt = { orderId: 'abc', date: '2026-12-03', table: 3, dishIds: ['1', '2'], price: 150, waiter: 'Anna' };
        const repository = createFakeReceiptRepository([receipt]);

        // Act
        const result = await findReceipts('2026-12-03', 3, repository);

        // Assert
        expect(result).toEqual([receipt]);
    });
});