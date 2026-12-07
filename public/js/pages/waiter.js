import { canSend } from '../modules/orderDraft.js';
import { clearBasket } from '../modules/orderBasket.js';
import { addNewLine, addPieceToLine, removePieceFromLine, setLineNote } from '../modules/orderLines.js';
import createWaiterOrderSender from '../modules/waiterOrderSender.js';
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

const orderSender = createWaiterOrderSender(fetchJson);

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

function setOrderEditingEnabled(enabled) {
    document.getElementById('table-input').disabled = !enabled;
    document.getElementById('cancel-order-button').disabled = !enabled;
    document.querySelectorAll('#menu-list button, #order-lines button, #order-lines input')
        .forEach((control) => { control.disabled = !enabled; });
}

function drawBasket() {
    renderBasket(orderLines, menuItems, {
        onAdd: addGroupItem, onRemove: removeGroupItem, onNoteChange: updateNote,
    });
    updateSendButton();
}

function addDish(dish) {
    hideOrderConfirmation();
    orderLines = addNewLine(orderLines, dish.id, nextLineId++);
    drawBasket();
}

function addGroupItem(group) { orderLines = addPieceToLine(orderLines, group.lineId); drawBasket(); }

function removeGroupItem(group) { orderLines = removePieceFromLine(orderLines, group.lineId); drawBasket(); }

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
    setOrderEditingEnabled(false);
    updateSendButton();

    try {
        clearError();
        const confirmed = await orderSender.send(table, orderLines, menuItems);
        renderConfirmation(confirmed);
        document.getElementById('table-input').value = '';
        orderLines = [];
        drawBasket();
        setOrderEditingEnabled(true);
    } catch {
        if (orderSender.hasPendingOrder()) {
            showError('Bestillingen er oprettet, men kunne ikke sendes til køkkenet. Tryk på Send til køkken igen.');
        } else {
            showError('Bestillingen kunne ikke oprettes. Prøv igen.');
            setOrderEditingEnabled(true);
        }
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
