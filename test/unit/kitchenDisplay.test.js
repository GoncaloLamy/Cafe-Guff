import { describe, expect, it } from 'vitest';
import {
    formatWaitingTime,
    getKitchenOrderClass,
} from '../../public/js/modules/kitchenOrders.js';

describe('formatWaitingTime', () => {
    it('formatWaitingTime_90Seconds_returnsMinutesAndSeconds', () => {
        expect(formatWaitingTime(90)).toBe('1 Min, 30 Sek');
    });

    it('formatWaitingTime_3661Seconds_returnsHoursMinutesAndSeconds', () => {
        expect(formatWaitingTime(3661)).toBe('1 Time, 1 Min, 1 Sek');
    });

    it('formatWaitingTime_zeroSeconds_returnsZeroSeconds', () => {
        expect(formatWaitingTime(0)).toBe('0 Sek');
    });
});

describe('getKitchenOrderClass', () => {
    it('getKitchenOrderClass_validIndicator_returnsMatchingClass', () => {
        expect(getKitchenOrderClass('green')).toBe('kitchen-order--green');
        expect(getKitchenOrderClass('yellow')).toBe('kitchen-order--yellow');
        expect(getKitchenOrderClass('red')).toBe('kitchen-order--red');
    });

    it('getKitchenOrderClass_noIndicator_returnsNoClass', () => {
        expect(getKitchenOrderClass(null)).toBe('');
    });
});
