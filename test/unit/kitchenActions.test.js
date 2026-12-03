import { describe, it, expect } from 'vitest';
import { getKitchenAction } from '../../public/js/modules/kitchenActions.js';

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
});

describe('groupOrdersByStatus', () => {
    it.todo('groupOrdersByStatus_mixedOrders_splitsIntoNewInProgressReady', () => {

    });
    it.todo('groupOrdersByStatus_pickedUpAndCancelled_areLeftOut', () => {

    });
});

describe('buildNotificationMessage', () => {
    it.todo('buildNotificationMessage_dishRemoved_returnsTableAndDishName', () => {

    });
    it.todo('buildNotificationMessage_orderCancelled_returnsTableAndCancelledText', () => {

    });
    it.todo('buildNotificationMessage_unknownDish_returnsFallbackName', () => {

    });
});

describe('findNewNotifications', () => {
    it.todo('findNewNotifications_threeSeenFiveTotal_returnsLastTwo', () => {

    });
    it.todo('findNewNotifications_noNewOnes_returnsEmptyList', () => {

    });
});

describe('advanceOrderRequest', () => {
    it.todo('advanceOrderRequest_startAction_postsToStartEndpoint', () => {

    });
    it.todo('advanceOrderRequest_serverReturns409_returnsDanishErrorMessage', () => {

    });
});

// npx vitest run test/unit/kitchenActions.test.js