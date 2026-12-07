import { describe, it, expect } from 'vitest';
import { getWaiterOrderStatus } from '../../public/js/pages/waiterView.js';

describe('getWaiterOrderStatus', () => {
    it.each([
        [undefined, 'Ny'],
        ['new', 'Sendt til køkken'],
        ['in_progress', 'I gang'],
        ['ready', 'Klar'],
        ['picked_up', 'Hentet'],
        ['cancelled', 'Annulleret'],
        ['noget_ukendt', 'Ukendt'],
    ])('status %s vises som %s', (status, expected) => {
        // Arrange
        const order = { status };

        // Act
        const result = getWaiterOrderStatus(order);

        // Assert
        expect(result).toBe(expected);
    });

    it('betalt ordre vises som Betalt uanset status', () => {
        // Arrange
        const order = { status: 'ready', paid: true };

        // Act
        const result = getWaiterOrderStatus(order);

        // Assert
        expect(result).toBe('Betalt');
    });
});