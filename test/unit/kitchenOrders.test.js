import { describe, expect, it } from 'vitest';
import { buildOrderView } from '../../public/js/modules/kitchenOrders.js';

describe('buildOrderView', () => {
    const menu = [
        {id: '1', name: 'Soup of the day', price: 65, allergies: ['milk']},
        {id: '2', name: 'Grilled sandwich', price: 85, allergies: ['gluten', 'milk']},
    ];

    it('buildOrderView_orderWithTwoDishes_returnsDishNames', () => {
        // Arrange
        const order = {id: 'abc', table: 4, dishIds: ['1', '2'], notes: ['', '']};

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes.map((dish) => dish.name)).toEqual([
            'Soup of the day',
            'Grilled sandwich',
        ]);
    });

    it('buildOrderView_order_returnsTableNumber', () => {
        // Arrange
        const order = {id: 'abc', table: 4, dishIds: ['1'], notes: ['']};

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.table).toBe(4);
    });

    it('buildOrderView_dishWithNote_returnsNote', () => {
        // Arrange
        const order = {id: 'abc', table: 4, dishIds: ['1'], notes: ['Extra Cheese']};

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes[0].note).toBe('Extra Cheese');

    });

    it('buildOrderView_dishWithEmptyNote_returnsNoNote', () => {
        // Arrange
        const order = {id: 'abc', table: 4, dishIds: ['1'], notes: ['']};

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes[0].note).toBe('');
    });

    it('buildOrderView_dishWithEmptyNote_returnsNullNote', () => {
        // Arrange
        const order = {id: 'abc', table: 4, dishIds: ['1'], notes: ['']};

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes[0].note).toBeNull();
    });

    it('buildOrderView_unknownDishId_returnsFallbackName', () => {
        // Arrange
        const order = {id: 'abc', table: 4, dishIds: ['9999'], notes: ['']};

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes[0].name).toBe('Ukendt ret');
    });

    describe('findNewOrders', () => {
        it.todo('findNewOrders_sameOrders_returnsEmptyList', () => {


        // Arrange
            const previousOrders = [
            { id: 'abc', table: 4, dishIds: ['1'], notes: [''] },
            { id: 'def', table: 2, dishIds: ['2'], notes: [''] },
            ];
            const currentOrders = [
            { id: 'abc', table: 4, dishIds: ['1'], notes: [''] },
            { id: 'def', table: 2, dishIds: ['2'], notes: [''] },
            ];

            // Act
            const result = findNewOrders(previousOrders, currentOrders);

            // Assert
            expect(result).toEqual([]);});

        it.todo('findNewOrders_extraOrder_returnsOnlyTheNewOrder', () => {


        });
        it.todo('findNewOrders_emptyPrevious_returnsAllOrders', () => {

        });
    });
});

// Testes kun manuelt (siden): hent med få sekunders mellemrum, createElement og textContent,
// noter i rød direkte på noten, intet vejr, og en ny ordre dukker op uden genindlæsning.
// Testene for denne fil kan køres med: npx vitest run test/unit/kitchenOrders.test.js