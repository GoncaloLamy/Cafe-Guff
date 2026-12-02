export function splitOrders(orders) {
    return {
        active: orders.filter(order => !order.paid && order.status !== 'cancelled'),
        completed: orders.filter(order => order.paid && order.status !== 'cancelled'),
    };
}
