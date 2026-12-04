import { describe, expect, it } from 'vitest';
import {
    fetchTodaysRevenue,
    formatRevenueWithVat,
} from '../../public/js/modules/revenuePage.js';

describe('Owner revenue page', () => {
    it('formatRevenueWithVat_totalReturnsDanishAmount', () => {
        expect(formatRevenueWithVat(225)).toBe('225,00 kr inkl. moms');
    });

    it('fetchTodaysRevenue_requestReturnsLatestTotal_fetchesRevenue', async () => {
        let requestedUrl = null;
        const request = async (url) => {
            requestedUrl = url;
            return {
                ok: true,
                json: async () => ({ total: 225 }),
            };
        };

        const result = await fetchTodaysRevenue(request);

        expect(requestedUrl).toBe('/api/revenue/today');
        expect(result).toBe('225,00 kr inkl. moms');
    });
});
