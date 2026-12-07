const YELLOW_AFTER_MINUTES = 15;
const RED_AFTER_MINUTES = 30;

export async function calculateTotal(dishIds, menuRepository) {
    const menuItems = await menuRepository.findAll();
    return dishIds.reduce((sum, dishId) => {
        const menuItem = menuItems.find((item) => String(item.id) === dishId);
        return sum + menuItem.price;
    }, 0);
}

export async function createOrderItems(dishIds, menuRepository) {
    const menuItems = await menuRepository.findAll();
    return dishIds.map((dishId) => {
        const menuItem = menuItems.find((item) => String(item.id) === String(dishId));
        return {
            id: String(menuItem.id),
            name: menuItem.name,
            price: menuItem.price,
            category: menuItem.category ?? (menuItem.beverage ? 'Beverage' : 'Food'),
        };
    });
}

export function getKitchenIndicator(order, now = Date.now()) {
    if (order.status === 'cancelled') return null;
    const waitingMinutes = (now - new Date(order.sentAt).getTime()) / 60000;
    if (waitingMinutes >= RED_AFTER_MINUTES) return 'red';
    if (waitingMinutes >= YELLOW_AFTER_MINUTES) return 'yellow';
    return 'green';
}

export function getWaitingSeconds(order, now = Date.now()) {
    if (order.status === 'cancelled') return null;
    return Math.floor((now - new Date(order.sentAt).getTime()) / 1000);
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
