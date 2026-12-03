export function shouldShowCancelButton(order) {
    return !order.paid &&
        (!order.status || ['new', 'in progress', 'in_progress', 'ready'].includes(order.status));
}

export async function cancelOrderRequest(orderId, fetchFunction) {
    const errorMessage = 'Ordren kunne ikke annulleres. Prøv igen.';
    try {
        const response = await fetchFunction(`/api/orders/${orderId}/cancel`, { method: 'POST' });
        return response.ok ? null : errorMessage;
    } catch {
        return errorMessage;
    }
}
