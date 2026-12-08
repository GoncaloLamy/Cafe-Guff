import { describe, expect, it } from 'vitest';
import { buildOrderView, findNewOrders, groupDishes } from '../../public/js/modules/kitchenOrders.js';

describe('buildOrderView', () => {
    const menu = [
        { id: '1', name: 'Burger', price: 145, allergies: ['gluten', 'æg', 'sennep'] },
        { id: '2', name: 'Caesarsalat', price: 125, allergies: ['gluten', 'æg', 'fisk', 'mælk'] },
    ];

    it('buildOrderView_orderWithTwoDishes_returnsDishNames', () => {
        // Arrange
        const order = { id: 'abc', table: 4, dishIds: ['1', '2'], notes: ['', ''] };

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes.map((dish) => dish.name)).toEqual([
            'Burger',
            'Caesarsalat',
        ]);
    });

    it('buildOrderView_order_returnsTableNumber', () => {
        // Arrange
        const order = { id: 'abc', table: 4, dishIds: ['1'], notes: [''] };

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.table).toBe(4);
    });

    it('buildOrderView_dishWithNote_returnsNote', () => {
        // Arrange
        const order = { id: 'abc', table: 4, dishIds: ['1'], notes: ['Extra Cheese'] };

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes[0].note).toBe('Extra Cheese');
    });

    it('buildOrderView_dishWithEmptyNote_returnsNullNote', () => {
        // Arrange
        const order = { id: 'abc', table: 4, dishIds: ['1'], notes: [''] };

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes[0].note).toBeNull();
    });

    it('buildOrderView_unknownDishId_returnsFallbackName', () => {
        // Arrange
        const order = { id: 'abc', table: 4, dishIds: ['9999'], notes: [''] };

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes[0].name).toBe('Ukendt ret');
    });

    it('buildOrderView_orderWithCreatedAt_returnsTimeOfDay', () => {
        // Arrange
        const createdAt = new Date(2026, 11, 7, 14, 5).toISOString();
        const order = { id: 'abc', table: 4, dishIds: ['1'], notes: [''], createdAt };

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.time).toBe('14:05');
    });
});

describe('groupDishes', () => {
    it('groupDishes_sameDishAndNote_returnsOneLineWithCount', () => {
        // Arrange
        const dishes = [
            { id: 1, name: 'Burger', note: null },
            { id: 1, name: 'Burger', note: null },
        ];

        // Act
        const result = groupDishes(dishes);

        // Assert
        expect(result).toEqual([{ name: 'Burger', note: null, count: 2 }]);
    });

    it('groupDishes_sameDishDifferentNotes_returnsSeparateLines', () => {
        // Arrange
        const dishes = [
            { id: 2, name: 'Kaffe', note: null },
            { id: 2, name: 'Kaffe', note: 'Gerne mild' },
            { id: 2, name: 'Kaffe', note: null },
        ];

        // Act
        const result = groupDishes(dishes);

        // Assert
        expect(result).toEqual([
            { name: 'Kaffe', note: null, count: 2 },
            { name: 'Kaffe', note: 'Gerne mild', count: 1 },
        ]);
    });

    it('groupDishes_differentDishes_keepsOrderOfFirstAppearance', () => {
        // Arrange
        const dishes = [
            { id: 2, name: 'Kaffe', note: null },
            { id: 1, name: 'Burger', note: null },
            { id: 2, name: 'Kaffe', note: null },
        ];

        // Act
        const result = groupDishes(dishes);

        // Assert
        expect(result.map((line) => line.name)).toEqual(['Kaffe', 'Burger']);
    });

    it('groupDishes_noteWithExtraSpaces_groupsWithTrimmedNote', () => {
        // Arrange
        const dishes = [
            { id: 1, name: 'Burger', note: ' uden ost ' },
            { id: 1, name: 'Burger', note: 'uden ost' },
        ];

        // Act
        const result = groupDishes(dishes);

        // Assert
        expect(result).toEqual([{ name: 'Burger', note: 'uden ost', count: 2 }]);
    });

    it('groupDishes_emptyList_returnsEmptyList', () => {
        // Arrange
        const dishes = [];

        // Act
        const result = groupDishes(dishes);

        // Assert
        expect(result).toEqual([]);
    });
});

describe('findNewOrders', () => {
    it('findNewOrders_sameOrders_returnsEmptyList', () => {
        // Arrange
        const previousOrders = [{ id: 'abc' }, { id: 'def' }];
        const currentOrders = [{ id: 'abc' }, { id: 'def' }];

        // Act
        const result = findNewOrders(previousOrders, currentOrders);

        // Assert
        expect(result).toEqual([]);
    });

    it('findNewOrders_extraOrder_returnsOnlyTheNewOrder', () => {
        // Arrange
        const previousOrders = [{ id: 'abc' }];
        const currentOrders = [{ id: 'abc' }, { id: 'def' }];

        // Act
        const result = findNewOrders(previousOrders, currentOrders);

        // Assert
        expect(result).toEqual([{ id: 'def' }]);
    });

    it('findNewOrders_emptyPrevious_returnsAllOrders', () => {
        // Arrange
        const previousOrders = [];
        const currentOrders = [{ id: 'abc' }, { id: 'def' }];

        // Act
        const result = findNewOrders(previousOrders, currentOrders);

        // Assert
        expect(result).toEqual([{ id: 'abc' }, { id: 'def' }]);
    });
});

// Testes kun manuelt (siden): hent med få sekunders mellemrum, createElement og textContent,
// noter i rød direkte på noten, intet vejr, og en ny ordre dukker op uden genindlæsning.
// npx vitest run test/unit/kitchenOrders.test.js