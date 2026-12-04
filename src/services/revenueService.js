function getDanishParts(date) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Copenhagen',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(date);
    return Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
}

function getDanishMidnight(date, dayOffset) {
    const parts = getDanishParts(date);
    const localTime = Date.UTC(parts.year, parts.month - 1, parts.day + dayOffset);
    const localAsUtc = Date.UTC(
        parts.year,
        parts.month - 1,
        parts.day,
        parts.hour,
        parts.minute,
        parts.second,
    );
    const offset = localAsUtc - date.getTime();
    return new Date(localTime - offset);
}

export async function calculateTodaysRevenue(orderRepository, now = new Date()) {
    const from = getDanishMidnight(now, 0);
    const to = getDanishMidnight(now, 1);
    const orders = await orderRepository.findPaidAndClosedBetween(from, to);
    return orders
        .filter((order) => order.status !== 'cancelled')
        .reduce((total, order) => total + Number(order.price ?? order.total), 0);
}
