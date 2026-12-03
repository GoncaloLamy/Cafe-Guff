import { describe, expect, it } from 'vitest';
import {
    buildMenuItemPayload,
    deleteMenuItem,
    getMenuItemTypeLabel,
} from '../../public/js/modules/menuAdmin.js';

describe('owner menu administration', () => {
    it('getMenuItemTypeLabel_foodAndBeverage_returnsDanishLabels', () => {
        expect(getMenuItemTypeLabel({ beverage: false })).toBe('Mad');
        expect(getMenuItemTypeLabel({ beverage: true })).toBe('Drikke');
    });

    it('buildMenuItemPayload_beverageSelected_returnsBooleanType', () => {
        const payload = buildMenuItemPayload({
            name: 'Coffee',
            price: '45',
            allergies: 'milk, caffeine',
            beverage: 'true',
        });

        expect(payload).toEqual({
            name: 'Coffee',
            price: 45,
            allergies: ['milk', 'caffeine'],
            beverage: true,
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
