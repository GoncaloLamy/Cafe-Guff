import { describe, it, expect } from 'vitest';
import { groupOrderLines, calculateTotal, countItems } from '../../public/js/modules/orderBasket.js';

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
        const lines = [{ dishId: '1', note: '' }];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toEqual([{ dishId: '1', note: '', count: 1, indexes: [0] }]);
    });

    it('groupOrderLines_sameDishTwiceWithoutNote_returnsOneLineWithCountTwo', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '1', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].count).toBe(2);
    });

    it('groupOrderLines_sameDishWithDifferentNotes_returnsTwoLines', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '1', note: 'Gerne mild' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(2);
        expect(result[0].count).toBe(1);
        expect(result[1].count).toBe(1);
    });

    it('groupOrderLines_sameDishAndSameNote_returnsOneLine', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: 'Gerne mild' },
            { dishId: '1', note: 'Gerne mild' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].note).toBe('Gerne mild');
        expect(result[0].count).toBe(2);
    });

    it('groupOrderLines_noteWithOnlySpaces_countsAsNoNote', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '1', note: '   ' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].note).toBe('');
        expect(result[0].count).toBe(2);
    });

    it('groupOrderLines_lineWithoutNote_countsAsNoNote', () => {
        // Arrange
        const lines = [{ dishId: '1' }, { dishId: '1', note: '' }];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].count).toBe(2);
    });

    it('groupOrderLines_differentDishes_returnsOneLineEach', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '2', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(2);
    });

    it('groupOrderLines_mixedOrder_keepsOrderOfFirstAppearance', () => {
        // Arrange
        const lines = [
            { dishId: '2', note: '' },
            { dishId: '1', note: '' },
            { dishId: '2', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result.map((line) => line.dishId)).toEqual(['2', '1']);
        expect(result.map((line) => line.count)).toEqual([2, 1]);
    });

    it('groupOrderLines_sameDish_returnsIndexesOfEachPiece', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: '' },
            { dishId: '2', note: '' },
            { dishId: '1', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result[0].indexes).toEqual([0, 2]);
        expect(result[1].indexes).toEqual([1]);
    });

    it('groupOrderLines_idAsNumberAndAsText_treatsThemAsSameDish', () => {
        // Arrange
        const lines = [
            { dishId: 1, note: '' },
            { dishId: '1', note: '' },
        ];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].count).toBe(2);
    });

    it('groupOrderLines_anyLines_doesNotChangeInput', () => {
        // Arrange
        const lines = [
            { dishId: '1', note: ' mild ' },
            { dishId: '1', note: ' mild ' },
        ];
        const copy = lines.map((line) => ({ ...line }));

        // Act
        groupOrderLines(lines);

        // Assert
        expect(lines).toEqual(copy);
    });

    it('groupOrderLines_noteWithSurroundingSpaces_returnsTrimmedNote', () => {
        // Arrange
        const lines = [{ dishId: '1', note: '  Gerne mild ' }];

        // Act
        const result = groupOrderLines(lines);

        // Assert
        expect(result[0].note).toBe('Gerne mild');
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
