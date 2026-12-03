import { canRemoveDish, formatOrderTime } from '../modules/orderList.js';
import { summarizeOrder } from '../modules/orderSummary.js';

export function renderOrders(activeOrders, completedOrders, onClose, onRemoveDish) {
    document.getElementById('active-orders').replaceChildren(
        ...activeOrders.map(order => buildOrder(order, true, onClose, onRemoveDish)),
    );
    document.getElementById('completed-orders').replaceChildren(
        ...completedOrders.map(order => buildOrder(order, false, onClose, onRemoveDish)),
    );
}

function buildOrder(order, isActive, onClose, onRemoveDish) {
    const orderItem = document.createElement('li');
    const heading = document.createElement('h3');
    const dishes = document.createElement('ul');
    const actions = { isActive, onRemoveDish };
    orderItem.className = 'my-order';
    heading.className = 'my-order__title';
    dishes.className = 'my-order__lines';
    heading.textContent = `Bord ${order.table}`;

    const orderTime = formatOrderTime(order.createdAt);
    if (orderTime) {
        const time = document.createElement('p');
        time.className = 'my-order__time';
        time.textContent = `Bestilt kl. ${orderTime}`;
        orderItem.append(heading, time);
    } else {
        orderItem.append(heading);
    }

    summarizeOrder(order).forEach(line => dishes.append(buildDishLine(order, line, actions)));

    const total = document.createElement('p');
    total.className = 'my-order__total';
    total.textContent = `Samlet pris: ${order.total} kr`;
    orderItem.append(dishes, total);
    orderItem.append(isActive ? buildCloseButton(order, onClose) : buildPaidLabel());
    return orderItem;
}

function buildDishLine(order, line, actions) {
    const dish = document.createElement('li');
    const info = document.createElement('div');
    const description = document.createElement('p');
    dish.className = 'my-order__line';
    info.className = 'my-order__info';
    description.className = 'my-order__description';
    description.textContent = `${line.count} × ${line.name}, ${line.price} kr`;
    info.append(description);
    if (line.note) {
        const note = document.createElement('p');
        note.className = 'my-order__note';
        note.textContent = `Note: ${line.note}`;
        info.append(note);
    }
    dish.append(info);
    if (actions.isActive && canRemoveDish(order)) {
        appendRemoveButton(dish, order, line, actions);
    }
    return dish;
}

function appendRemoveButton(dish, order, line, actions) {
    const index = findLineIndex(order, line);
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'my-order__remove';
    removeButton.setAttribute('aria-label', `Fjern 1 ${line.name}`);
    removeButton.textContent = 'Fjern 1';
    removeButton.addEventListener('click', () => actions.onRemoveDish(order, index));
    dish.append(removeButton);
}

function findLineIndex(order, line) {
    for (let index = order.items.length - 1; index >= 0; index -= 1) {
        if (matchesDishAndNote(order, line, order.items[index], index)) return index;
    }
    return -1;
}

function matchesDishAndNote(order, line, item, index) {
    const note = (order.notes?.[index] ?? '').trim();
    return item.name === line.name && item.price === line.price / line.count
        && note === line.note;
}

function buildCloseButton(order, onClose) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'primary-button my-order__close';
    button.textContent = 'Afslut regning';
    button.addEventListener('click', () => onClose(order));
    return button;
}

function buildPaidLabel() {
    const label = document.createElement('p');
    label.className = 'my-order__paid';
    label.textContent = 'Betalt';
    return label;
}
