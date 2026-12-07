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

export function groupDishes(dishes) {
    const groups = [];
    const groupsById = new Map();
    for (const dish of dishes) {
        const note = dish.note?.trim() || null;
        let notes = groupsById.get(dish.id);
        if (!notes) {
            notes = new Map();
            groupsById.set(dish.id, notes);
        }
        const group = notes.get(note);
        if (group) {
            group.count += 1;
            continue;
        }
        const newGroup = { name: dish.name, note, count: 1 };
        notes.set(note, newGroup);
        groups.push(newGroup);
    }
    return groups;
}

export function findNewOrders(previousOrders, currentOrders) {
    return currentOrders.filter(
        (order) => !previousOrders.some((previousOrder) => previousOrder.id === order.id),
    );
}
