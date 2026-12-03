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
