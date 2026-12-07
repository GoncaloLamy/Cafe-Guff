import { describe, it, expect } from 'vitest';
import { groupOrderLines, calculateTotal, countItems, clearBasket } from '../../public/js/modules/orderBasket.js';

describe('groupOrderLines', () => {
    it('groupOrderLines_noLines_returnsEmptyList', () => {
        // Arrange
        const lines = [];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toEqual([]);
    });

    it('groupOrderLines_oneDish_returnsOneLineWithCountOne', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '' }];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toEqual([{ lineId: 'a', dishId: '1', note: '', count: 1, indexes: [0] }]);
    });

    it('groupOrderLines_sameLineIdTwice_returnsOneLineWithCountTwo', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'a', dishId: '1', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].count).toBe(2);
    });

    it('groupOrderLines_sameDishWithDifferentLineId_returnsTwoLines', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '1', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(2);
    });

    it('groupOrderLines_sameDishAndNoteWithDifferentLineId_returnsTwoLines', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: 'uden løg' },
            { lineId: 'b', dishId: '1', note: 'uden løg' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(2);
    });

    it('groupOrderLines_noteWithOnlySpaces_countsAsNoNote', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '   ' }];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result[0].note).toBe('');
    });

    it('groupOrderLines_noteWithSurroundingSpaces_returnsTrimmedNote', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '  uden løg  ' }];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result[0].note).toBe('uden løg');
    });

    it('groupOrderLines_lineWithoutNote_countsAsNoNote', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1' }];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result[0].note).toBe('');
    });

    it('groupOrderLines_differentDishes_returnsOneLineEach', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '2', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result.map((group) => group.dishId)).toEqual(['1', '2']);
    });

    it('groupOrderLines_mixedOrder_keepsOrderOfFirstAppearance', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '2', note: '' },
            { lineId: 'a', dishId: '1', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result.map((group) => group.lineId)).toEqual(['a', 'b']);
        expect(result.map((group) => group.count)).toEqual([2, 1]);
    });

    it('groupOrderLines_sameLineId_returnsIndexesOfEachPiece', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '2', note: '' },
            { lineId: 'a', dishId: '1', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result[0].indexes).toEqual([0, 2]);
    });

    it('groupOrderLines_anyLines_doesNotChangeInput', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: ' x ' },
            { lineId: 'a', dishId: '1', note: ' x ' },
        ];
        const copy = lines.map((line) => ({ ...line }));

        // Act
        groupOrderLines(lines);

        // Assert
        expect(lines).toEqual(copy);
    });
});

describe('calculateTotal', () => {
    const menu = [
        { id: '1', price: 35 },
        { id: '2', price: 125 },
    ];

    it('calculateTotal_noLines_returnsZero', () => {
        // Arrange
        const lines = [];

        // Act
        const result = calculateTotal(lines, menu);

        // Assert
        expect(result).toBe(0);
    });

    it('calculateTotal_twoDishes_returnsSumOfPrices', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '2', note: '' },
        ];

        // Act
        const result = calculateTotal(lines, menu);

        // Assert
        expect(result).toBe(160);
    });

    it('calculateTotal_sameDishThreeTimes_returnsPriceTimesThree', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '1', note: '' },
            { dishId: '1', note: 'mild' },
        ];

        // Act
        const result = calculateTotal(lines, menu);

        // Assert
        expect(result).toBe(105);
    });

    it('calculateTotal_idAsNumberInMenu_stillFindsPrice', () => {
        // Arrange
        const lines = [{ dishId: '1', note: '' }];
        const numericMenu = [{ id: 1, price: 35 }];

        // Act
        const result = calculateTotal(lines, numericMenu);

        // Assert
        expect(result).toBe(35);
    });

    it('calculateTotal_dishNotInMenu_ignoresIt', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '9', note: '' },
        ];

        // Act
        const result = calculateTotal(lines, menu);

        // Assert
        expect(result).toBe(35);
    });
});

describe('countItems', () => {
    it('countItems_noLines_returnsZero', () => {
        // Arrange
        const lines = [];

        // Act
        const result = countItems(lines);

        // Assert
        expect(result).toBe(0);
    });

    it('countItems_threeLines_returnsThree', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '2', note: '' },
            { dishId: '3', note: '' },
        ];

        // Act
        const result = countItems(lines);

        // Assert
        expect(result).toBe(3);
    });

    it('countItems_sameDishTwice_returnsTwo', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '1', note: '' },
        ];

        // Act
        const result = countItems(lines);

        // Assert
        expect(result).toBe(2);
    });
});

describe('clearBasket', () => {
    it('clearBasket_confirmed_returnsEmptyList', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '2', note: 'uden løg' },
        ];

        // Act
        const result = clearBasket(lines, true);

        // Assert
        expect(result).toEqual([]);
    });

    it('clearBasket_notConfirmed_keepsAllLines', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '2', note: 'uden løg' },
        ];

        // Act
        const result = clearBasket(lines, false);

        // Assert
        expect(result).toEqual(lines);
    });

    it('clearBasket_notConfirmed_returnsNewArray', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '2', note: 'uden løg' },
        ];

        // Act
        const result = clearBasket(lines, false);

        // Assert
        expect(result).not.toBe(lines);
    });
});
