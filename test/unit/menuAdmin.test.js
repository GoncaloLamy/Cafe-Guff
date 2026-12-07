import { describe, expect, it } from 'vitest';
import {
    buildMenuItemPayload,
    deleteMenuItem,
    getMenuItemTypeLabel,
} from '../../public/js/modules/menuAdmin.js';

describe('owner menu administration', () => {
    it('getMenuItemTypeLabel_foodAndBeverage_returnsDanishLabels', () => {
        expect(getMenuItemTypeLabel({ category: 'Food' })).toBe('Mad');
        expect(getMenuItemTypeLabel({ category: 'Beverage' })).toBe('Drikke');
        expect(getMenuItemTypeLabel({ category: 'Dessert' })).toBe('Dessert');
    });

    it('buildMenuItemPayload_dessertSelected_returnsCategory', () => {
        const payload = buildMenuItemPayload({
            name: 'Brownie',
            price: '55',
            allergies: 'gluten,æg,mælk,nødder',
            category: 'Dessert',
        });

        expect(payload).toEqual({
            name: 'Brownie',
            price: 55,
            allergies: ['gluten', 'æg', 'mælk', 'nødder'],
            category: 'Dessert',
        });
    });

    it('deleteMenuItem_existingMenuItem_sendsDeleteRequest', async () => {
        const requests = [];
        const request = async (url, options) => {
            requests.push({ url, options });
            return { ok: true, status: 204 };
        };

        await deleteMenuItem('menu-1', request);

        expect(requests).toEqual([{
            url: '/api/menu/menu-1',
            options: { method: 'DELETE' },
        }]);
    });

    it('deleteMenuItem_unknownMenuItem_throwsOnFailedResponse', async () => {
        const request = async () => ({ ok: false, status: 404 });

        await expect(deleteMenuItem('missing', request)).rejects.toThrow(
            'Menu item delete failed',
        );
    });
});
