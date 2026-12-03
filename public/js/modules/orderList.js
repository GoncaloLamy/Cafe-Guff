export function splitOrders(orders) {
    return {
        active: orders.filter(order => !order.paid && order.status !== 'cancelled'),
        completed: orders.filter(order => order.paid && order.status !== 'cancelled'),
    };
}

export function sortNewestFirst(orders) {
    return [...orders].sort((first, second) => (
        new Date(second.createdAt) - new Date(first.createdAt)
    ));
}

export function formatOrderTime(createdAt) {
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Copenhagen',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(date);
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
