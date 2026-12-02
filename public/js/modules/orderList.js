export function splitOrders(orders) {
    return {
        active: orders.filter(order => !order.paid),
        completed: orders.filter(order => order.paid),
    };
}
