import { buildOrderPayload, canSend, hasFood } from '../modules/orderDraft.js';
import { cancelOrderRequest } from '../modules/cancelButton.js';
import { renderConfirmation, renderOwnOrders } from './ordersView.js';
import { renderMenu, renderOrderLines } from './waiterView.js';

const menuItems = [];
const orderLines = [];
let ownOrders = [];
let isSending = false;

async function fetchJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error('Request failed');
    return response.json();
}

function showError(message) {
    const error = document.getElementById('waiter-error');
    error.textContent = message;
    error.hidden = false;
}

function clearError() {
    const error = document.getElementById('waiter-error');
    error.textContent = '';
    error.hidden = true;
}

function updateSendButton() {
    const table = document.getElementById('table-input').value;
    document.getElementById('send-order-button').disabled =
        isSending || !canSend(table, orderLines);
}

function addDish(dish) {
    orderLines.push({ dishId: String(dish.id), note: '' });
    renderOrderLines(orderLines, menuItems, updateNote);
    updateSendButton();
}

function updateNote(index, note) {
    orderLines[index].note = note;
}

async function loadOwnOrders() {
    try {
        ownOrders = await fetchJson('/api/orders/mine');
        renderOwnOrders(ownOrders, cancelOrder);
        clearError();
    } catch {
        showError('Bestillingerne kunne ikke hentes.');
    }
}

async function cancelOrder(order) {
    if (!window.confirm('Er du sikker på, at du vil annullere bestillingen?')) return;
    clearError();
    const error = await cancelOrderRequest(order.id, fetch);
    if (error) {
        showError(error);
        return;
    }
    order.status = 'cancelled';
    renderOwnOrders(ownOrders, cancelOrder);
}

async function sendOrder() {
    const table = document.getElementById('table-input').value;
    if (isSending || !canSend(table, orderLines)) return;
    isSending = true;
    updateSendButton();

    try {
        clearError();
        const payload = buildOrderPayload(table, orderLines);
        const created = await fetchJson('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const confirmed = hasFood(orderLines, menuItems)
            ? await fetchJson(`/api/orders/${created.id}/send`, { method: 'POST' })
            : created;
        renderConfirmation(confirmed);
        document.getElementById('table-input').value = '';
        orderLines.length = 0;
        renderOrderLines(orderLines, menuItems, updateNote);
        await loadOwnOrders();
    } catch {
        showError('Bestillingen kunne ikke oprettes eller sendes.');
    } finally {
        isSending = false;
        updateSendButton();
    }
}

async function loadWaiter() {
    try {
        const menu = await fetchJson('/api/menu');
        menuItems.push(...menu);
        renderMenu(menuItems, addDish);
        clearError();
        await loadOwnOrders();
    } catch {
        showError('Menuen kunne ikke hentes.');
    }
}

document.getElementById('table-input').addEventListener('input', updateSendButton);
document.getElementById('send-order-button').addEventListener('click', sendOrder);
loadWaiter();
