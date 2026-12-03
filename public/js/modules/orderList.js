export function splitOrders(orders) {
    return {
        active: orders.filter(order => !order.paid && order.status !== 'cancelled'),
        completed: orders.filter(order => order.paid && order.status !== 'cancelled'),
    };
}

export function buildRemoveDishPayload(order, index) {
    if (!Number.isInteger(index) || index < 0 || index >= order.dishIds.length) {
        throw new RangeError();
    }

    return {
        dishIds: order.dishIds.filter((dishId, dishIndex) => dishIndex !== index),
        notes: order.notes.filter((note, noteIndex) => noteIndex !== index),
    };
}

export function canRemoveDish(order) {
    return order.dishIds.length > 1;
}
