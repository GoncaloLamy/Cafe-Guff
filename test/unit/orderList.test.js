import { describe, it, expect } from 'vitest';
import { splitOrders } from '../../public/js/modules/orderList.js';

describe('splitOrders', () => {
    it('splitOrders_unpaidOrder_returnsItInActive', () => {
        // Arrange
        const orders = [{ id: '1', paid: false, status: 'new' }];

        // Act
        const result = splitOrders(orders);

        // Assert
        expect(result.active).toEqual(orders);
    });

    it('splitOrders_paidOrder_returnsItInCompleted', () => {
        // Arrange
        const orders = [{ id: '1', paid: true, status: 'picked_up' }];

        // Act
        const result = splitOrders(orders);

        // Assert
        expect(result.completed).toEqual(orders);
    });

    it.todo('splitOrders_pickedUpButUnpaidOrder_returnsItInActive');
    it('splitOrders_cancelledOrder_returnsItInNeitherList', () => {
        // Arrange
        const orders = [
            { id: '1', paid: false, status: 'cancelled' },
            { id: '2', paid: true, status: 'cancelled' },
        ];

        // Act
        const result = splitOrders(orders);

        // Assert
        expect(result.active).toEqual([]);
        expect(result.completed).toEqual([]);
    });
    it.todo('splitOrders_mixedOrders_keepsOriginalOrder');
    it.todo('splitOrders_noOrders_returnsEmptyLists');
    it.todo('splitOrders_anyOrders_doesNotChangeInput');
});

describe('buildRemoveDishPayload', () => {
    it.todo('buildRemoveDishPayload_middleDish_returnsDishIdsWithoutIt');
    it.todo('buildRemoveDishPayload_middleDish_removesNoteAtSamePosition');
    it.todo('buildRemoveDishPayload_sameDishTwice_removesOnlyChosenPosition');
    it.todo('buildRemoveDishPayload_onlyDish_returnsEmptyLists');
    it.todo('buildRemoveDishPayload_anyOrder_doesNotChangeInput');
    it.todo('buildRemoveDishPayload_negativeIndex_throwsRangeError');
    it.todo('buildRemoveDishPayload_nonIntegerIndex_throwsRangeError');
    it.todo('buildRemoveDishPayload_indexTooLarge_throwsRangeError');
});