import { describe, it, expect } from 'vitest';
import { getKitchenAction, groupOrdersByStatus, buildNotificationMessage } from '../../public/js/modules/kitchenActions.js';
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
    it.todo('findNewNotifications_threeSeenFiveTotal_returnsLastTwo');
    it.todo('findNewNotifications_noNewOnes_returnsEmptyList');
});

describe('advanceOrderRequest', () => {
    it.todo('advanceOrderRequest_startAction_postsToStartEndpoint');
    it.todo('advanceOrderRequest_serverReturns409_returnsDanishErrorMessage');
});