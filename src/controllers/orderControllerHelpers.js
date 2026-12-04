export function formatOrder(order) {
    return {
        id: order.id,
        table: order.tableNumber,
        dishIds: order.dishIds,
        items: (order.items ?? []).map(({ id, name, price, category }) => ({
            id,
            name,
            price,
            category,
        })),
        notes: order.notes,
        total: order.total,
        price: order.total,
        waiterId: order.waiterId,
        date: order.createdAt,
        createdAt: order.createdAt, paid: order.paid, status: order.status,
    };
}

const orderErrors = {
    'order-not-found': { status: 404, message: 'Order not found' },
    'dish-not-found': { status: 404, message: 'Menu item not found' },
    'non-food-only-order': { status: 400, message: 'Order confirmed not sent to kitchen' },
    'order-paid': { status: 409, message: 'Order already paid' },
    'order-already-sent': { status: 409, message: 'Order already sent' },
    'order-cancelled': { status: 409, message: 'Order already cancelled' },
    'order-picked-up': { status: 409, message: 'Order already picked up' },
    'invalid-order': { status: 400, message: 'Invalid order' },
};

export function sendOrderError(res, result) {
    const error = orderErrors[result.error];
    return error ? res.status(error.status).json({ error: error.message }) : null;
}
