const kitchenOrderClasses = {
    green: 'kitchen-order--green',
    yellow: 'kitchen-order--yellow',
    red: 'kitchen-order--red',
};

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
