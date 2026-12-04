import { describe, it, expect } from 'vitest';
import { buildOrderPayload, canSend, hasFood } from '../../public/js/modules/orderDraft.js';

describe('buildOrderPayload', () => {
    it('buildOrderPayload_twoDishes_returnsDishIdsInOrder', () => {
        // Arrange
        const lines = [
            {dishId: 2, note: ''},
            {dishId: 1, note: ''},
        ];
        // Act
        const payload = buildOrderPayload('4', lines);
        // Assert
        expect(payload.dishIds).toEqual([2, 1]);
    });

    it('buildOrderPayload_dishWithNote_returnsNoteAtSamePosition', () => {
        // Arrange
        const items = [
            { dishId: '1', note: '' },
            { dishId: '2', note: 'Uden ost' },
            { dishId: '3', note: '' },
        ];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.dishIds[1]).toBe('2');
        expect(result.notes[1]).toBe('Uden ost');

    });

    it('buildOrderPayload_dishWithoutNote_returnsEmptyString', () => {
        // Arrange
        const items = [{ dishId: '1' }];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.notes).toEqual(['']);
    });

    it('buildOrderPayload_sameDishTwice_returnsBothEntries', () => {
       // Arrange
        const items = [
            { dishId: '1', note: 'Uden ost' },
            { dishId: '1', note: '' },
        ];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.dishIds).toEqual(['1', '1']);
        expect(result.notes).toEqual(['Uden ost', '']);
    });

    it('buildOrderPayload_tableAsText_returnsTableAsNumber', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = buildOrderPayload('4', items);

        // Assert
        expect(result.table).toBe(4);
    });

    it('buildOrderPayload_noteWithOnlySpaces_returnsEmptyString', () => {
        // Arrange
        const items = [{ dishId: '1', note: '   ' }];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.notes).toEqual(['']);
    });

});

describe('canSend', () => {
    it('canSend_tableAndOneDish_returnsTrue', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = canSend(4, items);

        // Assert
        expect(result).toBe(true);
    });

    it('canSend_noDishes_returnsFalse', () => {
        // Arrange
        const items = [];

        // Act
        const result = canSend(4, items);

        // Assert
        expect(result).toBe(false);
    });

    it('canSend_emptyTable_returnsFalse', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = canSend(null, items);

        // Assert
        expect(result).toBe(false);
    });

    it('canSend_tableZero_returnsFalse', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = canSend(0, items);

        // Assert
        expect(result).toBe(false);
    });

    it('canSend_tableNegative_returnsFalse', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = canSend(-5, items);

        // Assert
        expect(result).toBe(false);
    });

    it('canSend_tableDecimal_returnsFalse', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = canSend(1.5, items);

        // Assert
        expect(result).toBe(false);
    });

    it('canSend_tableNotANumber_returnsFalse', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = canSend('table 1', items);

        // Assert
        expect(result).toBe(false);
    });
    it('canSend_tableWithSpaces_returnsTrue', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = canSend(' 4 ', items);

        // Assert
        expect(result).toBe(true);
    });
});

describe('hasFood', () => {
    it('hasFood_orderContainsOnlyBeverageAndDessert_returnsFalse', () => {
        // Arrange
        const lines = [{ dishId: '3' }, { dishId: '5' }];
        const menuItems = [
            { id: '3', category: 'Beverage' },
            { id: '5', category: 'Dessert' },
        ];

        // Act
        const result = hasFood(lines, menuItems);

        // Assert
        expect(result).toBe(false);
    });

    it('hasFood_orderContainsFoodAndDessert_returnsTrue', () => {
        // Arrange
        const lines = [{ dishId: '1' }, { dishId: '5' }];
        const menuItems = [
            { id: '1', category: 'Food' },
            { id: '5', category: 'Dessert' },
        ];

        // Act
        const result = hasFood(lines, menuItems);

        // Assert
        expect(result).toBe(true);
    });
});