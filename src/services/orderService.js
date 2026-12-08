import createOrderUpdateService from './orderUpdateService.js';
import { calculateTotal, createOrderItems, findActiveOrder } from './orderRules.js';
import { createReceipt } from './receiptService.js';
export { calculateTotal, findActiveOrder };

async function createOrder(orderRepository, menuRepository, orderInput) {
    const { tableNumber, dishIds, notes, waiterId } = orderInput;
    const validDishIds = await menuRepository.filterValidIds(dishIds);
    if (validDishIds.length !== dishIds.length) {
        return null;
    }

    const items = await createOrderItems(validDishIds, menuRepository);
    const total = items.reduce((sum, item) => sum + item.price, 0);
    return orderRepository.create({
        tableNumber,
        dishIds: validDishIds,
        items,
        notes: notes ?? validDishIds.map(() => ''),
        total,
        waiterId,
        createdAt: new Date().toISOString(),
    });
}

async function sendOrder(orderRepository, id) {
    const active = await findActiveOrder(orderRepository, id);
    if (active.error) {
        return active;
    }
    if (active.order.items.every((item) => item.category !== 'Food')) {
        return { error: 'non-food-only-order' };
    }

    const order = await orderRepository.send(id);
    if (!order) {
        return { error: 'order-not-found' };
    }
    if (order.error) {
        return order;
    }
    return { order };
}

async function getKitchenOrders(orderRepository) {
    return orderRepository.findSent();
}

async function getOrderHistory(orderRepository, filters) {
    return orderRepository.findAll(filters);
}

async function getOrderById(orderRepository, id) {
    const order = await orderRepository.findById(id);
    return order ? { order } : { error: 'order-not-found' };
}

async function closeOrder(orderRepository, receiptRepository, id) {
    const result = await findActiveOrder(orderRepository, id);
    if (result.error) {
        return result;
    }

    await createReceipt({
        id: result.order.id,
        date: new Date().toISOString(),
        dishIds: result.order.dishIds,
        price: result.order.total,
        table: result.order.tableNumber,
        waiter: result.order.waiterId,
    }, receiptRepository);
    const closedOrder = await orderRepository.close(id);
    return { order: closedOrder };
}

async function cancelOrder(orderRepository, id) {
    const result = await findActiveOrder(orderRepository, id);
    if (result.error) {
        return result;
    }
    if (result.order.status === 'picked_up') {
        return { error: 'order-picked-up' };
    }

    const order = await orderRepository.updateStatus(id, 'cancelled');
    await orderRepository.addKitchenNotification({
        type: 'ORDER_CANCELLED',
        orderId: order.id,
        table: order.tableNumber,
        dishIds: order.dishIds,
    });
    return { order };
}

export default function createOrderService(orderRepository, menuRepository, receiptRepository) {
    const updateOrder = createOrderUpdateService(orderRepository, menuRepository);
    return {
        createOrder: (tableNumber, dishIds, notes, waiterId) =>
            createOrder(orderRepository, menuRepository, {
                tableNumber,
                dishIds,
                notes,
                waiterId,
            }),
        sendOrder: (id) => sendOrder(orderRepository, id),
        getKitchenOrders: () => getKitchenOrders(orderRepository),
        getOrderHistory: (filters) => getOrderHistory(orderRepository, filters),
        getOrderById: (id) => getOrderById(orderRepository, id),
        updateOrder: (id, dishIds, notes) => updateOrder(id, dishIds, notes),
        closeOrder: (id) => closeOrder(orderRepository, receiptRepository, id),
        cancelOrder: (id) => cancelOrder(orderRepository, id),
    };
}