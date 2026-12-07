import { describe, it, expect, vi } from 'vitest';
import createWaiterOrderSender from '../../public/js/modules/waiterOrderSender.js';

const orderLines = [{ dishId: 'dish-1', note: '' }];
const menuItems = [{ id: 'dish-1', category: 'Food' }];

describe('createWaiterOrderSender', () => {
    it('sendOrder_sendFails_retrySendsSameOrderWithoutCreatingDuplicate', async () => {
        // Arrange
        const fetchJson = vi.fn()
            .mockResolvedValueOnce({ id: 'order-1' })
            .mockRejectedValueOnce(new Error('Send failed'))
            .mockResolvedValueOnce({ id: 'order-1', status: 'sent' });
        const sender = createWaiterOrderSender(fetchJson);

        // Act
        await expect(sender.send(2, orderLines, menuItems)).rejects.toThrow('Send failed');
        expect(sender.hasPendingOrder()).toBe(true);
        const result = await sender.send(2, orderLines, menuItems);

        // Assert
        expect(result).toEqual({ id: 'order-1', status: 'sent' });
        expect(sender.hasPendingOrder()).toBe(false);
        expect(fetchJson.mock.calls.map(([url]) => url)).toEqual([
            '/api/orders',
            '/api/orders/order-1/send',
            '/api/orders/order-1/send',
        ]);
    });

    it('sendOrder_createFails_retryCreatesOrderNormally', async () => {
        // Arrange
        const fetchJson = vi.fn()
            .mockRejectedValueOnce(new Error('Create failed'))
            .mockResolvedValueOnce({ id: 'order-2' })
            .mockResolvedValueOnce({ id: 'order-2', status: 'sent' });
        const sender = createWaiterOrderSender(fetchJson);

        // Act
        await expect(sender.send(2, orderLines, menuItems)).rejects.toThrow('Create failed');
        expect(sender.hasPendingOrder()).toBe(false);
        const result = await sender.send(2, orderLines, menuItems);

        // Assert
        expect(result).toEqual({ id: 'order-2', status: 'sent' });
        expect(fetchJson.mock.calls.map(([url]) => url)).toEqual([
            '/api/orders',
            '/api/orders',
            '/api/orders/order-2/send',
        ]);
    });
});
