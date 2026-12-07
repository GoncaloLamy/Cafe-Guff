import { buildOrderPayload, hasFood } from './orderDraft.js';

async function sendPendingOrder(fetchJson, state) {
    try {
        return await fetchJson(`/api/orders/${state.pendingOrder.id}/send`, { method: 'POST' });
    } catch (error) {
        if (error.status !== 409 || error.message !== 'Order already sent') throw error;
        const sentOrder = state.pendingOrder;
        state.pendingOrder = null;
        return sentOrder;
    }
}

async function sendOrder(fetchJson, state, order) {
    if (!state.pendingOrder) {
        const payload = buildOrderPayload(order.table, order.lines);
        const created = await fetchJson('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!hasFood(order.lines, order.menu)) return created;
        state.pendingOrder = created;
    }

    const sent = await sendPendingOrder(fetchJson, state);
    state.pendingOrder = null;
    return sent;
}

async function cancelPendingOrder(fetchJson, state) {
    if (!state.pendingOrder) return;
    try {
        await fetchJson(`/api/orders/${state.pendingOrder.id}/cancel`, { method: 'POST' });
    } catch (error) {
        if (error.status !== 409 || error.message !== 'Order already cancelled') throw error;
    }
    state.pendingOrder = null;
}

export default function createWaiterOrderSender(fetchJson) {
    const state = { pendingOrder: null };
    return {
        send: (table, lines, menu) => sendOrder(fetchJson, state, { table, lines, menu }),
        cancel: () => cancelPendingOrder(fetchJson, state),
        hasPendingOrder: () => state.pendingOrder !== null,
    };
}
