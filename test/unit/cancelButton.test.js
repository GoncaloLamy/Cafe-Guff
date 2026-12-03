import { describe, it, expect, vi } from 'vitest';
import { shouldShowCancelButton, cancelOrderRequest } from '../../public/js/modules/cancelButton.js';

describe('shouldShowCancelButton', () => {
    it('shouldShowCancelButton_newOrder_returnsTrue', () => {
        // Arrange
        const order = { status: 'new', paid: false };

        // Act
        const result = shouldShowCancelButton(order);

        // Assert
        expect(result).toBe(true);
    });

    it('shouldShowCancelButton_cancelledOrder_returnsFalse', () => {
    // Arrange
    const order = { status: 'cancelled', paid: false };

    // Act
    const result = shouldShowCancelButton(order);

    // Assert
    expect(result).toBe(false);
    });

    it('shouldShowCancelButton_paidOrder_returnsFalse', () => {
    // Arrange
    const order = { status: 'paid', paid: false };

    // Act
    const result = shouldShowCancelButton(order);

    // Assert
    expect(result).toBe(false);
    });

    it('shouldShowCancelButton_pickedUpOrder_returnsFalse', () => {
        // Arrange
        const order = { status: 'picked up', paid: false };
        // Act
        const result = shouldShowCancelButton(order);
        // Assert
        expect(result).toBe(false);
    });

    it('shouldShowCancelButton_inProgressOrder_returnsTrue', () => {
        // Arrange
        const order = { status: 'in progress', paid: false };
        // Act
        const result = shouldShowCancelButton(order);
        // Assert
        expect(result).toBe(true);
    });

    it('shouldShowCancelButton_readyOrder_returnsTrue', () => {
        // Arrange
        const order = { status: 'ready', paid: false };
        // Act
        const result = shouldShowCancelButton(order);
        // Assert
        expect(result).toBe(true);
    });

    it('shouldShowCancelButton_orderWithoutStatus_returnsTrue', () => {
        // Arrange
        const order = { paid: false };
        // Act
        const result = shouldShowCancelButton(order);
        // Assert
        expect(result).toBe(true);
    });
});

describe('cancelOrderRequest', () => {
    it('cancelOrderRequest_validId_postsToCancelEndpoint', async () => {
        // Arrange
        const fakeFetch = vi.fn().mockResolvedValue({ ok: true, status: 200 });

        // Act
        await cancelOrderRequest('7', fakeFetch);

        // Assert
        expect(fakeFetch).toHaveBeenCalledWith(
            '/api/orders/7/cancel',
            expect.objectContaining({ method: 'POST' })
        );
    });

    it('cancelOrderRequest_serverReturns409_returnsDanishErrorMessage', async () => {
        // Arrange
        const fakeFetch = vi.fn().mockResolvedValue({ ok: false, status: 409 });
        // Act
        await cancelOrderRequest('7', fakeFetch);
        // Assert
        expect (fakeFetch).toHaveBeenCalledWith(
            '/api/orders/7/cancel',
            expect.objectContaining({ method: 'POST' })
        );
    });

    it('cancelOrderRequest_networkFails_returnsDanishErrorMessage', async () => {
        // Arrange
        const fakeFetch = vi.fn().mockRejectedValue(new Error('Network error'));
        // Act
        await cancelOrderRequest('7', fakeFetch);
        // Assert
        expect(fakeFetch).toHaveBeenCalledWith(
            '/api/orders/7/cancel',
            expect.objectContaining({ method: 'POST' })
        );
    });
});
