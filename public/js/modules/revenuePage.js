export function formatRevenueWithVat(total) {
    const amount = new Intl.NumberFormat('da-DK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(total));
    return `${amount} kr inkl. moms`;
}

export async function fetchTodaysRevenue(request) {
    const response = await request('/api/revenue/today');
    if (!response.ok) {
        throw new Error('Revenue request failed');
    }
    const revenue = await response.json();
    return formatRevenueWithVat(revenue.total);
}
