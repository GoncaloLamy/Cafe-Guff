// test/unit/revenueService.test.js
import { describe, it, expect } from 'vitest';
import { calculateTodaysRevenue } from '../../src/services/revenueService.js'; // assumption: adjust path and name

// Fake repository: returns the orders it was given and remembers the time range it was asked for
const createFakeOrderRepository = (orders = []) => {
    const fake = {
        calls: [],
        findPaidAndClosedBetween: async (from, to) => {
            fake.calls.push({ from, to });
            return orders;
        }
    };
    return fake;
};

describe('Story 15, revenueService', () => {
    it('calculateTodaysRevenue_paidAndClosedToday_sumsOrderPrices', async () => {
        // Arrange
        const repository = createFakeOrderRepository([
            { id: 'a', table: 3, price: 150 },
            { id: 'b', table: 4, price: 75 }
        ]);
        const now = new Date('2026-12-03T12:00:00Z');

        // Act
        const result = await calculateTodaysRevenue(repository, now);

        // Assert
        expect(result).toBe(225);
    });

    // Decision: "today" is Danish time
    it('calculateTodaysRevenue_closedTodayInDanishTime_isCounted', async () => {
        // Arrange
        const repository = createFakeOrderRepository([]);
        // 23:30 UTC on 3 December is 00:30 on 4 December in Denmark (UTC+1 in winter)
        const now = new Date('2026-12-03T23:30:00Z');

        // Act
        await calculateTodaysRevenue(repository, now);

        // Assert
        expect(repository.calls).toHaveLength(1);
        expect(repository.calls[0].from.toISOString()).toBe('2026-12-03T23:00:00.000Z');
        expect(repository.calls[0].to.toISOString()).toBe('2026-12-04T23:00:00.000Z');
    });

    // Decision: cancelled orders do not count
    it('calculateTodaysRevenue_cancelledOrder_isNotCounted', async () => {
        // Arrange
        const repository = createFakeOrderRepository([
            { id: 'a', table: 3, price: 150, status: 'new' },
            { id: 'b', table: 4, price: 75, status: 'cancelled' }
        ]);
        const now = new Date('2026-12-03T12:00:00Z');

        // Act
        const result = await calculateTodaysRevenue(repository, now);

        // Assert
        expect(result).toBe(150);
    });
});