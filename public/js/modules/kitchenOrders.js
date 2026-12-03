const kitchenOrderClasses = {
    green: 'kitchen-order--green',
    yellow: 'kitchen-order--yellow',
    red: 'kitchen-order--red',
};

export function formatWaitingTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    const parts = [];

    if (hours > 0) {
        parts.push(`${hours} ${hours === 1 ? 'Time' : 'Timer'}`);
    }
    if (minutes > 0) {
        parts.push(`${minutes} Min`);
    }
    if (remainingSeconds > 0 || parts.length === 0) {
        parts.push(`${remainingSeconds} Sek`);
    }
    return parts.join(', ');
}

export function getKitchenOrderClass(indicator) {
    return kitchenOrderClasses[indicator] ?? '';
}

export function buildOrderView(order, menu) {
    return {
        table: order.table,
        dishes: order.dishIds.map((dishId, index) => ({
            ...(menu.find((dish) => dish.id === dishId) ?? { name: 'Ukendt ret' }),
            note: order.notes[index] || null,
        })),
    };
}

export function findNewOrders(previousOrders, currentOrders) {
    return currentOrders.filter(
        (order) => !previousOrders.some((previousOrder) => previousOrder.id === order.id),
    );
}
