import { buildOrderPayload, canSend, hasFood } from '../modules/orderDraft.js';
import { clearBasket } from '../modules/orderBasket.js';
import { addNewLine, addPieceToLine, removePieceFromLine, setLineNote } from '../modules/orderLines.js';
import { renderBasket, renderMenu } from './waiterView.js';
import { hideOrderConfirmation, renderConfirmation } from './ordersView.js';

const menuItems = [];
let orderLines = [];
let nextLineId = 1;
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

function drawBasket() {
    renderBasket(orderLines, menuItems, {
        onAdd: addGroupItem,
        onRemove: removeGroupItem,
        onNoteChange: updateNote,
    });
    updateSendButton();
}

function addDish(dish) {
    hideOrderConfirmation();
    orderLines = addNewLine(orderLines, dish.id, nextLineId++);
    drawBasket();
}

function addGroupItem(group) {
    orderLines = addPieceToLine(orderLines, group.lineId);
    drawBasket();
}

function removeGroupItem(group) {
    orderLines = removePieceFromLine(orderLines, group.lineId);
    drawBasket();
}

function updateNote(lineId, note) {
    orderLines = setLineNote(orderLines, lineId, note);
}

function cancelOrder() {
    const confirmed = window.confirm('Vil du annullere ordren?');
    orderLines = clearBasket(orderLines, confirmed);
    drawBasket();
}

function updateTableDisplay() {
    const table = document.getElementById('table-input').value;
    document.getElementById('basket-table').textContent = table ? `Bord ${table}` : 'Bord';
    updateSendButton();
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
        const sentToKitchen = hasFood(orderLines, menuItems);
        const confirmed = sentToKitchen
            ? await fetchJson(`/api/orders/${created.id}/send`, { method: 'POST' })
            : created;
        renderConfirmation(confirmed, sentToKitchen);
        document.getElementById('table-input').value = '';
        orderLines = [];
        drawBasket();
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
    } catch {
        showError('Menuen kunne ikke hentes.');
    }
}

document.getElementById('table-input').addEventListener('input', updateTableDisplay);
document.getElementById('send-order-button').addEventListener('click', sendOrder);
document.getElementById('cancel-order-button').addEventListener('click', cancelOrder);
drawBasket();
loadWaiter();
