import { describe, it, expect } from 'vitest';
import { splitMenuByType } from '../../public/js/modules/menuGroups.js';

describe('splitMenuByType', () => {
    it('splitMenuByType_noMenu_returnsTwoEmptyLists', () => {
        // Arrange
        const menu = [];

        // Act
        const result = splitMenuByType(menu);

        // Assert
        expect(result).toEqual({ food: [], drinks: [] });
    });

    it('splitMenuByType_foodAndBeverage_returnsEachInOwnList', () => {
        // Arrange
        const burger = { id: '1', name: 'Burger', beverage: false };
        const coffee = { id: '2', name: 'Kaffe', beverage: true };

        // Act
        const result = splitMenuByType([burger, coffee]);

        // Assert
        expect(result.food).toEqual([burger]);
        expect(result.drinks).toEqual([coffee]);
    });

    it('splitMenuByType_noBeverages_returnsEmptyDrinks', () => {
        // Arrange
        const menu = [{ id: '1', name: 'Burger', beverage: false }];

        // Act
        const result = splitMenuByType(menu);

        // Assert
        expect(result.drinks).toEqual([]);
    });

    it('splitMenuByType_beverageMissing_countsAsFood', () => {
        // Arrange
        const menu = [{ id: '1', name: 'Burger' }];

        // Act
        const result = splitMenuByType(menu);

        // Assert
        expect(result.food).toEqual(menu);
        expect(result.drinks).toEqual([]);
    });

    it('splitMenuByType_anyMenu_keepsOrderWithinEachList', () => {
        // Arrange
        const menu = [
            { id: '1', name: 'Kaffe', beverage: true },
            { id: '2', name: 'Burger', beverage: false },
            { id: '3', name: 'Te', beverage: true },
            { id: '4', name: 'Salat', beverage: false },
        ];

        // Act
        const result = splitMenuByType(menu);

        // Assert
        expect(result.food.map((dish) => dish.id)).toEqual(['2', '4']);
        expect(result.drinks.map((dish) => dish.id)).toEqual(['1', '3']);
    });

    it('splitMenuByType_anyMenu_doesNotChangeInput', () => {
        // Arrange
        const menu = [
            { id: '1', name: 'Kaffe', beverage: true },
            { id: '2', name: 'Burger', beverage: false },
        ];
        const copy = menu.map((dish) => ({ ...dish }));

        // Act
        splitMenuByType(menu);

        // Assert
        expect(menu).toEqual(copy);
    });
});
