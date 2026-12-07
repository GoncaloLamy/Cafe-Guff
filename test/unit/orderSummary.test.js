import { describe, it, expect } from 'vitest';
import { summarizeOrder } from '../../public/js/modules/orderSummary.js';

const burger = { id: '1', name: 'Burger', price: 120 };
const salad = { id: '2', name: 'Salat', price: 70 };

describe('summarizeOrder', () => {
    it('summarizeOrder_noItems_returnsEmptyList', () => {
        // Arrange
        const order = { items: [], notes: [] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result).toEqual([]);
    });

    it('summarizeOrder_oneItem_returnsOneLineWithCountOne', () => {
        // Arrange
        const order = { items: [burger], notes: [''] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result).toEqual([{ name: 'Burger', note: '', count: 1, price: 120 }]);
    });

    it('summarizeOrder_sameDishTwiceWithoutNote_returnsOneLineWithCountTwo', () => {
        // Arrange
        const order = { items: [burger, burger], notes: ['', ''] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].count).toBe(2);
    });

    it('summarizeOrder_sameDishAndSameNote_returnsOneLine', () => {
        // Arrange
        const order = { items: [burger, burger], notes: ['uden løg', 'uden løg'] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result).toEqual([{ name: 'Burger', note: 'uden løg', count: 2, price: 240 }]);
    });

    it('summarizeOrder_sameDishWithDifferentNotes_returnsTwoLines', () => {
        // Arrange
        const order = { items: [burger, burger], notes: ['uden løg', ''] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result).toHaveLength(2);
    });

    it('summarizeOrder_noteWithSurroundingSpaces_returnsTrimmedNote', () => {
        // Arrange
        const order = { items: [burger], notes: ['  uden løg  '] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result[0].note).toBe('uden løg');
    });

    it('summarizeOrder_fewerNotesThanItems_missingNoteBecomesEmpty', () => {
        // Arrange
        const order = { items: [burger, salad], notes: ['uden løg'] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result.map((line) => line.note)).toEqual(['uden løg', '']);
    });

    it('summarizeOrder_notesIsMissing_returnsLinesWithEmptyNote', () => {
        // Arrange
        const order = { items: [burger] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result[0].note).toBe('');
    });

    it('summarizeOrder_mixedOrder_keepsOrderOfFirstAppearance', () => {
        // Arrange
        const order = { items: [burger, salad, burger], notes: ['', '', ''] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result.map((line) => line.name)).toEqual(['Burger', 'Salat']);
        expect(result.map((line) => line.count)).toEqual([2, 1]);
    });

    it('summarizeOrder_sameDishThreeTimes_returnsPriceTimesCount', () => {
        // Arrange
        const order = { items: [salad, salad, salad], notes: ['', '', ''] };

        // Act
        const result = summarizeOrder(order);

        // Assert
        expect(result[0].price).toBe(210);
    });

    it('summarizeOrder_anyOrder_doesNotChangeInput', () => {
        // Arrange
        const order = { items: [burger, burger], notes: [' x ', ' x '] };
        const copy = { items: order.items.map((item) => ({ ...item })), notes: [...order.notes] };

        // Act
        summarizeOrder(order);

        // Assert
        expect(order).toEqual(copy);
    });
});