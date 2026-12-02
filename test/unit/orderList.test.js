import { describe, it, expect } from 'vitest';
import { splitOrders, buildRemoveDishPayload, canRemoveDish } from '../../public/js/modules/orderList.js';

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

    it('splitOrders_pickedUpButUnpaidOrder_returnsItInActive', () => {
        // Arrange
        const orders = [{ id: '1', paid: false, status: 'picked_up' }];

        // Act
        const result = splitOrders(orders);

        // Assert
        expect(result.active).toEqual(orders);
        expect(result.completed).toEqual([]);
    });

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
    it('splitOrders_mixedOrders_keepsOriginalOrder', () => {
        // Arrange
        const orders = [
            { id: '1', paid: false, status: 'new' },
            { id: '2', paid: true, status: 'picked_up' },
            { id: '3', paid: false, status: 'ready' },
            { id: '4', paid: true, status: 'picked_up' },
        ];

        // Act
        const result = splitOrders(orders);

        // Assert
        expect(result.active.map((order) => order.id)).toEqual(['1', '3']);
        expect(result.completed.map((order) => order.id)).toEqual(['2', '4']);
    });

    it('splitOrders_noOrders_returnsEmptyLists', () => {
        // Arrange
        const orders = [];

        // Act
        const result = splitOrders(orders);

        // Assert
        expect(result).toEqual({ active: [], completed: [] });
    });

    it('splitOrders_anyOrders_doesNotChangeInput', () => {
        // Arrange
        const orders = [
            { id: '1', paid: false, status: 'new' },
            { id: '2', paid: true, status: 'picked_up' },
        ];
        const copy = JSON.parse(JSON.stringify(orders));

        // Act
        splitOrders(orders);

        // Assert
        expect(orders).toEqual(copy);
    });
});

describe('buildRemoveDishPayload', () => {
    it('buildRemoveDishPayload_middleDish_returnsDishIdsWithoutIt', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1', '2', '3'], notes: ['', '', ''] };

        // Act
        const payload = buildRemoveDishPayload(order, 1);

        // Assert
        expect(payload.dishIds).toEqual(['1', '3']);
    });

    it('buildRemoveDishPayload_middleDish_removesNoteAtSamePosition', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1', '2', '3'], notes: ['A', 'B', 'C'] };

        // Act
        const payload = buildRemoveDishPayload(order, 1);

        // Assert
        expect(payload.notes).toEqual(['A', 'C']);
    });

    it('buildRemoveDishPayload_sameDishTwice_removesOnlyChosenPosition', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1', '1', '2'], notes: ['Uden ost', '', ''] };

        // Act
        const payload = buildRemoveDishPayload(order, 0);

        // Assert
        expect(payload.dishIds).toEqual(['1', '2']);
        expect(payload.notes).toEqual(['', '']);
    });

    it('buildRemoveDishPayload_onlyDish_returnsEmptyLists', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1'], notes: [''] };

        // Act
        const payload = buildRemoveDishPayload(order, 0);

        // Assert
        expect(payload).toEqual({ dishIds: [], notes: [] });
    });

    it('buildRemoveDishPayload_anyOrder_doesNotChangeInput', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1', '2'], notes: ['A', 'B'] };
        const copy = JSON.parse(JSON.stringify(order));

        // Act
        buildRemoveDishPayload(order, 0);

        // Assert
        expect(order).toEqual(copy);
    });

    it('buildRemoveDishPayload_negativeIndex_throwsRangeError', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1', '2'], notes: ['A', 'B'] };

        // Act
        const act = () => buildRemoveDishPayload(order, -1);

        // Assert
        expect(act).toThrow(RangeError);
    });

    it('buildRemoveDishPayload_nonIntegerIndex_throwsRangeError', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1', '2'], notes: ['A', 'B'] };

        // Act
        const act = () => buildRemoveDishPayload(order, 1.5);

        // Assert
        expect(act).toThrow(RangeError);
    });

    it('buildRemoveDishPayload_indexTooLarge_throwsRangeError', () => {
        // Arrange
        const order = { id: '1', dishIds: ['1', '2'], notes: ['A', 'B'] };

        // Act
        const act = () => buildRemoveDishPayload(order, 2);

        // Assert
        expect(act).toThrow(RangeError);
    });
});

describe('canRemoveDish', () => {
    it('canRemoveDish_orderWithTwoDishes_returnsTrue', () => {
        // Arrange
        const order = { dishIds: ['1', '2'] };

        // Act
        const result = canRemoveDish(order);

        // Assert
        expect(result).toBe(true);
    });

    it('canRemoveDish_orderWithOneDish_returnsFalse', () => {
        // Arrange
        const order = { dishIds: ['1'] };

        // Act
        const result = canRemoveDish(order);

        // Assert
        expect(result).toBe(false);
    });
});