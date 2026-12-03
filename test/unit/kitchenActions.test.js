import { describe, it, expect } from 'vitest';
import { describe, it, expect, vi } from 'vitest';
import { getKitchenAction, groupOrdersByStatus, buildNotificationMessage, findNewNotifications, advanceOrderRequest } from '../../public/js/modules/kitchenActions.js';

describe('getKitchenAction', () => {
    it('getKitchenAction_newOrder_returnsStartAction', () => {
        // Arrange
        const order = { id: '1', status: 'new' };

        // Act
        const action = getKitchenAction(order);

        // Assert
        expect(action).toEqual({ label: 'Sæt i gang', action: 'start' });
    });

    it('getKitchenAction_inProgressOrder_returnsReadyAction', () => {
        // Arrange
        const order = { id: '1', status: 'in_progress' };

        // Act
        const action = getKitchenAction(order);

        // Assert
        expect(action).toEqual({ label: 'Klar', action: 'ready' });
    });

    it('getKitchenAction_readyOrder_returnsPickupAction', () => {
        // Arrange
        const order = { id: '1', status: 'ready' };

        // Act
        const action = getKitchenAction(order);

        // Assert
        expect(action).toEqual({ label: 'Hentet', action: 'pickup' });
    });

    it('getKitchenAction_pickedUpOrder_returnsNull', () => {
        // Arrange
        const order = { id: '1', status: 'picked_up' };

        // Act
        const action = getKitchenAction(order);

        // Assert
        expect(action).toBeNull();
    });

    it('getKitchenAction_cancelledOrder_returnsNull', () => {
        // Arrange
        const order = { id: '1', status: 'cancelled' };

        // Act
        const action = getKitchenAction(order);

        // Assert
        expect(action).toBeNull();
    });
});

describe('groupOrdersByStatus', () => {
    it('groupOrdersByStatus_mixedOrders_splitsIntoNewInProgressReady', () => {
        // Arrange
        const orders = [
            { id: '1', status: 'new' },
            { id: '2', status: 'in_progress' },
            { id: '3', status: 'ready' },
            { id: '4', status: 'new' }
        ];

        // Act
        const groups = groupOrdersByStatus(orders);

        // Assert
        expect(groups).toEqual({
            newOrders: [orders[0], orders[3]],
            inProgressOrders: [orders[1]],
            readyOrders: [orders[2]]
        });
    });

    it('groupOrdersByStatus_pickedUpAndCancelled_areLeftOut', () => {
        // Arrange
        const orders = [
            { id: '1', status: 'picked_up' },
            { id: '2', status: 'cancelled' }
        ];

        // Act
        const groups = groupOrdersByStatus(orders);

        // Assert
        expect(groups).toEqual({
            newOrders: [],
            inProgressOrders: [],
            readyOrders: []
        });
    });
});

describe('buildNotificationMessage', () => {
    const menu = [{ id: 'd1', name: 'Pasta' }];

    it('buildNotificationMessage_dishRemoved_returnsTableAndDishName', () => {
        // Arrange
        const notification = { type: 'DISH_REMOVED', orderId: '1', table: 4, dishId: 'd1' };

        // Act
        const message = buildNotificationMessage(notification, menu);

        // Assert
        expect(message).toBe('Bord 4: Pasta er fjernet fra bestillingen');
    });

    it('buildNotificationMessage_orderCancelled_returnsTableAndCancelledText', () => {
        // Arrange
        const notification = { type: 'ORDER_CANCELLED', orderId: '1', table: 4, dishIds: ['d1'] };

        // Act
        const message = buildNotificationMessage(notification, menu);

        // Assert
        expect(message).toBe('Bord 4: Bestillingen er annulleret');
    });

    it('buildNotificationMessage_unknownDish_returnsFallbackName', () => {
        // Arrange
        const notification = { type: 'DISH_REMOVED', orderId: '1', table: 4, dishId: 'finderikke' };

        // Act
        const message = buildNotificationMessage(notification, menu);

        // Assert
        expect(message).toBe('Bord 4: Ukendt ret er fjernet fra bestillingen');
    });
});

describe('findNewNotifications', () => {
    it('findNewNotifications_threeSeenFiveTotal_returnsLastTwo', () => {
        // Arrange
        const notifications = [
            { type: 'DISH_REMOVED', orderId: '1', table: 1, dishId: 'd1' },
            { type: 'DISH_REMOVED', orderId: '2', table: 2, dishId: 'd1' },
            { type: 'ORDER_CANCELLED', orderId: '3', table: 3, dishIds: ['d1'] },
            { type: 'DISH_REMOVED', orderId: '4', table: 4, dishId: 'd1' },
            { type: 'ORDER_CANCELLED', orderId: '5', table: 5, dishIds: ['d1'] }
        ];

        // Act
        const newOnes = findNewNotifications(notifications, 3);

        // Assert
        expect(newOnes).toEqual([notifications[3], notifications[4]]);
    });

    it('findNewNotifications_noNewOnes_returnsEmptyList', () => {
        // Arrange
        const notifications = [
            { type: 'DISH_REMOVED', orderId: '1', table: 1, dishId: 'd1' },
            { type: 'ORDER_CANCELLED', orderId: '2', table: 2, dishIds: ['d1'] }
        ];

        // Act
        const newOnes = findNewNotifications(notifications, 2);

        // Assert
        expect(newOnes).toEqual([]);
    });
});

describe('advanceOrderRequest', () => {
    it('advanceOrderRequest_startAction_postsToStartEndpoint', async () => {
        // Arrange
        const fetchFn = vi.fn().mockResolvedValue({ ok: true, status: 200 });

        // Act
        await advanceOrderRequest('7', 'start', fetchFn);

        // Assert
        expect(fetchFn).toHaveBeenCalledWith(
            '/api/kitchen/orders/7/start',
            expect.objectContaining({ method: 'POST' })
        );
    });

    it('advanceOrderRequest_serverReturns409_returnsDanishErrorMessage', async () => {
        // Arrange
        const fetchFn = vi.fn().mockResolvedValue({ ok: false, status: 409 });

        // Act
        const result = await advanceOrderRequest('7', 'start', fetchFn);

        // Assert
        expect(result).toEqual({
            ok: false,
            error: 'Bestillingen kan ikke ændres, den er allerede annulleret eller opdateret'
        });
    });

    it('advanceOrderRequest_serverReturns500_returnsGenericErrorMessage', async () => {
        // Arrange
        const fetchFn = vi.fn().mockResolvedValue({ ok: false, status: 500 });

        // Act
        const result = await advanceOrderRequest('7', 'start', fetchFn);

        // Assert
        expect(result).toEqual({
            ok: false,
            error: 'Noget gik galt, prøv igen'
        });
    });
});