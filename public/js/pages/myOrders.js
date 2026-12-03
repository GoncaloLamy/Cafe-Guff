import { buildRemoveDishPayload, sortNewestFirst, splitOrders } from '../modules/orderList.js';
import { renderOrders } from './myOrdersView.js';

// Temporary endpoint; the correct address will be provided in issue #88.
const OWN_ORDERS_URL = '/api/orders/mine';

async function request(url, method, payload) {
    const options = { method };
    if (payload) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(payload);
    }

    const response = await fetch(url, options);
    if (!response.ok) throw new Error('Request failed');
}

function showError(message) {
    const error = document.getElementById('orders-error');
    error.textContent = message;
    error.hidden = false;
}

function clearError() {
    const error = document.getElementById('orders-error');
    error.textContent = '';
    error.hidden = true;
}

async function loadOrders() {
    try {
        const response = await fetch(OWN_ORDERS_URL);
        if (!response.ok) throw new Error('Request failed');
        const orders = await response.json();
        const { active, completed } = splitOrders(sortNewestFirst(orders));
        renderOrders(active, completed, closeOrder, removeDish);
        clearError();
    } catch {
        showError('Bestillingerne kunne ikke hentes.');
    }
}

async function closeOrder(order) {
    try {
        await request(`/api/orders/${order.id}/close`, 'POST');
        await loadOrders();
    } catch {
        showError('Regningen kunne ikke afsluttes.');
    }
}

async function removeDish(order, index) {
    try {
        const payload = buildRemoveDishPayload(order, index);
        await request(`/api/orders/${order.id}`, 'PATCH', payload);
        await loadOrders();
    } catch {
        showError('Retten kunne ikke fjernes.');
    }
}

loadOrders();
