import { buildOrderPayload, hasFood } from './orderDraft.js';

export default function createWaiterOrderSender(fetchJson) {
    let pendingOrder = null;

    return {
        async send(table, orderLines, menuItems) {
            if (!pendingOrder) {
                const payload = buildOrderPayload(table, orderLines);
                const created = await fetchJson('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                if (!hasFood(orderLines, menuItems)) return created;
                pendingOrder = created;
            }

            const sent = await fetchJson(`/api/orders/${pendingOrder.id}/send`, { method: 'POST' });
            pendingOrder = null;
            return sent;
        },
        hasPendingOrder() {
            return pendingOrder !== null;
        },
    };
}
