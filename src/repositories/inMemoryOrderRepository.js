import createInMemoryBillRepository from './inMemoryBillRepository.js';
import createInMemoryKitchenNotificationRepository from './inMemoryKitchenNotificationRepository.js';

function createOrder(id, { tableNumber, dishIds, items = [], notes, total, waiterId, createdAt }) {
    return {
        id: String(id),
        tableNumber,
        dishIds: [...dishIds],
        items: [...items],
        notes: [...notes],
        total,
        waiterId,
        createdAt,
        paid: false,
        sentAt: null,
    };
}

function sendOrder(orders, sentOrderIds, id) {
    const order = orders.find((item) => item.id === String(id));
    if (!order) {
        return null;
    }

    if (sentOrderIds.includes(order.id)) {
        return { error: 'order-already-sent' };
    }

    sentOrderIds.push(order.id);
    order.status = 'new';
    order.sentAt = new Date().toISOString();
    return order;
}

function findSent(orders, sentOrderIds) {
    return sentOrderIds
        .map((id) => orders.find((order) => order.id === id))
        .filter((order) => order !== undefined && order.status !== 'picked_up');
}

function updateOrderStatus(orders, id, status) {
    const order = orders.find((item) => item.id === String(id));
    if (!order) return null;
    order.status = status;
    return order;
}

function matchesOrderDate(order, date) {
    return !date || order.createdAt?.slice(0, 10) === date;
}

function matchesOrderWaiter(order, waiter) {
    return !waiter || String(order.waiterId ?? order.waiter ?? '') === waiter;
}

function matchesOrderFilters(order, date, waiter) {
    return matchesOrderDate(order, date) && matchesOrderWaiter(order, waiter);
}

function findOrders(orders, { date, waiter } = {}) {
    return orders.filter((order) => matchesOrderFilters(order, date, waiter));
}

function createKitchenOrderMethods(orders) {
    const sentOrderIds = [];
    return {
        send: async (id) => sendOrder(orders, sentOrderIds, id),
        findSent: async () => findSent(orders, sentOrderIds),
        updateStatus: async (id, status) => updateOrderStatus(orders, id, status),
    };
}

export default function createInMemoryOrderRepository() {
    const orders = [];
    const notifications = [];
    let nextId = 1;

    return {
        create: async (data) => {
            const order = createOrder(nextId, data);
            nextId += 1;
            orders.push(order);
            return order;
        },
        findAll: async (filters) => findOrders(orders, filters),
        findById: async (id) => orders.find((order) => order.id === String(id)) ?? null,
        ...createInMemoryKitchenNotificationRepository(notifications),
        ...createKitchenOrderMethods(orders),
        ...createInMemoryBillRepository(orders),
        update: async (id, { dishIds, items, notes, total }) => {
            const order = orders.find((item) => item.id === String(id));
            if (!order) {
                return null;
            }

            order.dishIds = [...dishIds];
            if (items) {
                order.items = [...items];
            }
            order.notes = [...notes];
            order.total = total;
            return order;
        },
        close: async (id) => {
            const order = orders.find((item) => item.id === String(id));
            if (!order) {
                return null;
            }

            order.paid = true;
            return order;
        },
    };
}