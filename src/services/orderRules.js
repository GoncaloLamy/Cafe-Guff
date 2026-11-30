export async function calculateTotal(dishIds, menuRepository) {
    const menuItems = await menuRepository.findAll();
    return dishIds.reduce((sum, dishId) => {
        const menuItem = menuItems.find((item) => String(item.id) === dishId);
        return sum + menuItem.price;
    }, 0);
}

export async function findActiveOrder(orderRepository, id) {
    const order = await orderRepository.findById(id);
    if (!order) {
        return { error: 'order-not-found' };
    }
    if (order.paid) {
        return { error: 'order-paid' };
    }
    if (order.status === 'cancelled') {
        return { error: 'order-cancelled' };
    }
    return { order };
}
