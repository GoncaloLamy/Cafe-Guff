import { describe, it, expect } from 'vitest';
import { getWaiterOrderStatus } from '../../public/js/pages/waiterView.js';

describe('getWaiterOrderStatus', () => {
    it('getWaiterOrderStatus_paidOrder_returnsPaidLabel', () => {
        // Arrange
        const order = { paid: true, status: undefined };

        // Act
        const status = getWaiterOrderStatus(order);

        // Assert
        expect(status).toBe('Betalt');
    });
});
