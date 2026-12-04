import { describe, expect, it } from 'vitest';
import { buildOrderView, findNewOrders } from '../../public/js/modules/kitchenOrders.js';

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