import { canSend, hasFood } from '../modules/orderDraft.js';
import { clearBasket } from '../modules/orderBasket.js';
import { addNewLine, addPieceToLine, removePieceFromLine, setLineNote } from '../modules/orderLines.js';
import createWaiterOrderSender from '../modules/waiterOrderSender.js';
import waiterRequest from '../modules/waiterRequest.js';
import { renderBasket, renderMenu } from './waiterView.js';
import { clearWaiterError, setOrderEditingEnabled, showWaiterError } from './waiterUi.js';
import { hideOrderConfirmation, renderConfirmation } from './ordersView.js';

const menuItems = [];
let orderLines = [];
let nextLineId = 1;
let isSending = false;

const orderSender = createWaiterOrderSender(waiterRequest);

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

async function cancelOrder() {
    if (isSending || !window.confirm('Vil du annullere ordren?')) return;
    if (!orderSender.hasPendingOrder()) {
        orderLines = clearBasket(orderLines, true);
        drawBasket();
        return;
    }

    isSending = true;
    document.getElementById('cancel-order-button').disabled = true;
    try {
        clearWaiterError();
        await orderSender.cancel();
        orderLines = clearBasket(orderLines, true);
        drawBasket();
        setOrderEditingEnabled(true);
    } catch {
        showWaiterError('Bestillingen kunne ikke annulleres. Prøv igen.');
    } finally {
        isSending = false;
        document.getElementById('cancel-order-button').disabled = false;
        updateSendButton();
    }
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
    document.getElementById('cancel-order-button').disabled = true;
    setOrderEditingEnabled(false);
    updateSendButton();

    try {
        clearWaiterError();
        const sentToKitchen = hasFood(orderLines, menuItems);
        const confirmed = await orderSender.send(table, orderLines, menuItems);
        renderConfirmation(confirmed, sentToKitchen);
        document.getElementById('table-input').value = '';
        orderLines = [];
        drawBasket();
        setOrderEditingEnabled(true);
    } catch {
        if (orderSender.hasPendingOrder()) {
            showWaiterError('Bestillingen er oprettet, men kunne ikke sendes til køkkenet. Tryk på Send til køkken igen.');
        } else {
            showWaiterError('Bestillingen kunne ikke oprettes. Prøv igen.');
            setOrderEditingEnabled(true);
        }
    } finally {
        isSending = false;
        document.getElementById('cancel-order-button').disabled = false;
        updateSendButton();
    }
}

async function loadWaiter() {
    try {
        const menu = await waiterRequest('/api/menu');
        menuItems.push(...menu);
        renderMenu(menuItems, addDish);
        clearWaiterError();
    } catch {
        showWaiterError('Menuen kunne ikke hentes.');
    }
}

document.getElementById('table-input').addEventListener('input', updateTableDisplay);
document.getElementById('send-order-button').addEventListener('click', sendOrder);
document.getElementById('cancel-order-button').addEventListener('click', cancelOrder);
drawBasket();
loadWaiter();
