// test/integration/receipts.test.js
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from '../../src/app.js';
import createInMemoryReceiptRepository from "../../src/repositories/inMemoryReceiptRepository.js";


function createFailingReceiptRepository() {
    return {
        ...createInMemoryReceiptRepository(),
        save: () => Promise.reject(new Error('Receipt save failed')),
    };
}


describe('Story 17, owner documents receipts', () => {
    it('closeOrder_paidBill_savesReceipt', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });

        // Act
        await request(app).post(`/api/orders/${created.body.id}/close`);
        const receipts = await request(app).get('/api/receipts');

        // Assert
        expect(receipts.status).toBe(200);
        expect(receipts.body).toContainEqual(
            expect.objectContaining({ orderId: created.body.id })
        );
    });

    // Criterion: the receipt has date, dishes, price and waiter
    it('closeOrder_paidBill_receiptHasDateDishesPriceAndWaiter', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''], waiter: 'Anna' });

        // Act
        await request(app).post(`/api/orders/${created.body.id}/close`);
        const receipts = await request(app).get('/api/receipts');

        // Assert
        const receipt = receipts.body.find(r => r.orderId === created.body.id);
        expect(receipt.date).toEqual(expect.any(String));
        expect(receipt.dishIds).toEqual(['1', '2']);
        expect(receipt.price).toEqual(expect.any(Number));
        expect(receipt.waiter).toBe('Anna');
    });

    // Criterion + decision: the owner can find the receipt later by date and table
    it('getReceipts_adminFiltersByDateAndTable_returnsReceipt', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''], waiter: 'Anna' });
        await request(app).post(`/api/orders/${created.body.id}/close`);
        const today = new Date().toISOString().slice(0, 10);

        // Act
        const response = await request(app)
            .get('/api/receipts')
            .query({ date: today, table: 3 });

        // Assert
        expect(response.status).toBe(200);
        expect(response.body).toContainEqual(
            expect.objectContaining({ orderId: created.body.id })
        );
    });
    // Decision: only the fields in the criteria, no guest information
    it('closeOrder_paidBill_receiptContainsNoGuestInformation', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['no onions', ''], waiter: 'Anna' });

        // Act
        await request(app).post(`/api/orders/${created.body.id}/close`);
        const receipts = await request(app).get('/api/receipts');

        // Assert
        const receipt = receipts.body.find(r => r.orderId === created.body.id);
        expect(Object.keys(receipt).sort()).toEqual(
            ['date', 'dishIds', 'orderId', 'price', 'table', 'waiter']
        );
    });

    // Decision: only admin can find receipts, a waiter is denied
    it('getReceipts_waiter_isDenied', async () => {
        // Arrange
        const app = createApp({ authEnabled: true });
        const waiter = request.agent(app);
        await waiter.post('/api/login').send({ accessCode: '9876', role: 'waiter' });
        const created = await waiter
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''], waiter: 'Anna' });
        await waiter.post(`/api/orders/${created.body.id}/close`);

        // Act
        const response = await waiter.get('/api/receipts');

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.message).toBe('Access denied');
    });
});

describe('Issue 135, receipt saves before order closes', () => {
    it('closeOrder_receiptCannotBeSaved_returns500', async () => {
        // Arrange
        const app = createApp({ receiptRepository: createFailingReceiptRepository() });
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });

        // Act
        const response = await request(app).post(`/api/orders/${created.body.id}/close`);

        // Assert
        expect(response.status).toBe(500);
    });
    it('closeOrder_receiptCannotBeSaved_orderIsNotClosed', async () => {
        // Arrange
        const app = createApp({ receiptRepository: createFailingReceiptRepository() });
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });
        await request(app).post(`/api/orders/${created.body.id}/close`);

        // Act
        const response = await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ dishIds: [1] });

        // Assert
        expect(response.status).toBe(200);
    });
    it('closeOrder_receiptSaves_returns200AndSavesReceipt', async () => {
        // Arrange
        const app = createApp();
        const created = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2], notes: ['', ''] });
        // Act
        const response = await request(app).post(`/api/orders/${created.body.id}/close`);
        const receipts = await request(app).get('/api/receipts');

        // Assert
        expect(response.status).toBe(200);
        expect(receipts.body).toContainEqual(
            expect.objectContaining({ orderId: created.body.id })
        );
    });
    it('closeBill_receiptCannotBeSaved_returns500', async () => {
        // Arrange
        const app = createApp({ receiptRepository: createFailingReceiptRepository() });
        const order = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2] });
        const split = await request(app)
            .post(`/api/orders/${order.body.id}/split`)
            .send({ bills: [[1], [2]] });

        // Act
        const response = await request(app)
            .post(`/api/bills/${split.body.bills[0].id}/close`);

        // Assert
        expect(response.status).toBe(500);
    });
    it('closeBill_receiptCannotBeSaved_billIsNotClosed', async () => {
        // Arrange
        const app = createApp({ receiptRepository: createFailingReceiptRepository() });
        const order = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2] });
        const split = await request(app)
            .post(`/api/orders/${order.body.id}/split`)
            .send({ bills: [[1], [2]] });
        const billId = split.body.bills[0].id;
        await request(app).post(`/api/bills/${billId}/close`);

        // Act
        const response = await request(app).post(`/api/bills/${billId}/close`);

        // Assert
        expect(response.status).toBe(500);
    });
    it('closeBill_receiptSaves_returns200AndSavesReceipt', async () => {
        // Arrange
        const app = createApp();
        const order = await request(app)
            .post('/api/orders')
            .send({ table: 3, dishIds: [1, 2] });
        const split = await request(app)
            .post(`/api/orders/${order.body.id}/split`)
            .send({ bills: [[1], [2]] });
        const bill = split.body.bills[0];

        // Act
        const response = await request(app)
            .post(`/api/bills/${bill.id}/close`);
        const receipts = await request(app).get('/api/receipts');

        // Assert
        expect(response.status).toBe(200);
        expect(receipts.body).toContainEqual(
            expect.objectContaining({
                orderId: order.body.id,
                dishIds: bill.dishIds,
                price: bill.price,
                table: bill.table,
            })
        );
    });
});