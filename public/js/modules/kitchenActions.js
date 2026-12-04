export function getKitchenAction(order) {
    if (order.status === 'new') {
        return { label: 'Sæt i gang', action: 'start' };
    }

    if (order.status === 'in_progress') {
        return { label: 'Klar', action: 'ready' };
    }

    if (order.status === 'ready') {
        return { label: 'Hentet', action: 'pickup' };
    }

    return null;
}

export function groupOrdersByStatus(orders) {
    return {
        newOrders: orders.filter((order) => order.status === 'new'),
        inProgressOrders: orders.filter((order) => order.status === 'in_progress'),
        readyOrders: orders.filter((order) => order.status === 'ready')
    };
}

export function buildNotificationMessage(notification, menu) {
    if (notification.type === 'ORDER_CANCELLED') {
        return `Bord ${notification.table}: Bestillingen er annulleret`;
    }

    const dish = menu.find((item) => item.id === notification.dishId);
    const dishName = dish ? dish.name : 'Ukendt ret';
    return `Bord ${notification.table}: ${dishName} er fjernet fra bestillingen`;
}

export function findNewNotifications(notifications, seenCount) {
    return notifications.slice(seenCount);
}

export async function advanceOrderRequest(orderId, action, fetchFn) {
    const response = await fetchFn(`/api/kitchen/orders/${orderId}/${action}`, { method: 'POST' });
    if (response.status === 409) {
        return {
            ok: false,
            error: 'Bestillingen kan ikke ændres, den er allerede annulleret eller opdateret'
        };
    }

    if (!response.ok) {
        return { ok: false, error: 'Noget gik galt, prøv igen' };
    }

    return { ok: true };
}
