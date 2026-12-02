import { describe, expect, it } from 'vitest';
import { buildOrderView } from '../../public/js/modules/kitchenOrders.js';

describe('buildOrderView', () => {
    it('buildOrderView_orderWithTwoDishes_returnsDishNames', () => {
        // Arrange
        const menu = [
            { id: '1', name: 'Soup of the day', price: 65, allergies: ['milk'] },
            { id: '2', name: 'Grilled sandwich', price: 85, allergies: ['gluten', 'milk'] },
        ];
        const order = { id: 'abc', table: 4, dishIds: ['1', '2'], notes: ['', ''] };

        // Act
        const result = buildOrderView(order, menu);

        // Assert
        expect(result.dishes.map((dish) => dish.name)).toEqual([
            'Soup of the day',
            'Grilled sandwich',
        ]);
    });

    it.todo('buildOrderView_order_returnsTableNumber');
    it.todo('buildOrderView_dishWithNote_returnsNote');
    it.todo('buildOrderView_dishWithEmptyNote_returnsNoNote');
    it.todo('buildOrderView_unknownDishId_returnsFallbackName');
});

describe('sortOrders', () => {
    // Afklar: sorteres der efter createdAt? Svaret fra serveren har ikke sentAt
    it.todo('sortOrders_unsortedOrders_returnsOldestFirst');
    it.todo('sortOrders_originalArray_isNotChanged');
});

describe('findNewOrders', () => {
    it.todo('findNewOrders_sameOrders_returnsEmptyList');
    it.todo('findNewOrders_extraOrder_returnsOnlyTheNewOrder');
    it.todo('findNewOrders_emptyPrevious_returnsAllOrders');
});

// Testes kun manuelt (siden): hent med få sekunders mellemrum, createElement og textContent,
// noter i rød direkte på noten, intet vejr, og en ny ordre dukker op uden genindlæsning.