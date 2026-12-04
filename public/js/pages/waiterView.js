import { shouldShowCancelButton } from '../modules/cancelButton.js';

const ORDER_STATUS_LABELS = {
    initial: 'Ny',
    new: 'Sendt til køkken',
    in_progress: 'I gang',
    ready: 'Klar',
    picked_up: 'Hentet',
    cancelled: 'Annulleret',
    paid: 'Betalt',
    unknown: 'Ukendt',
};

export function renderMenu(menuItems, onDishClick) {
    const list = document.getElementById('menu-list');
    const content = document.createDocumentFragment();

    for (const dish of menuItems) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${dish.name}, ${dish.price} kr`;
        button.addEventListener('click', () => onDishClick(dish));
        item.append(button);
        if (dish.allergies?.length) {
            const allergies = document.createElement('span');
            allergies.textContent = ` Allergener: ${dish.allergies.join(', ')}`;
            item.append(allergies);
        }
        content.append(item);
    }
    list.replaceChildren(content);
}

export function renderOrderLines(orderLines, menuItems, onNoteChange) {
    const list = document.getElementById('order-lines');
    const content = document.createDocumentFragment();

    orderLines.forEach((line, index) => {
        const item = document.createElement('li');
        const name = document.createElement('span');
        const note = document.createElement('input');
        name.textContent = findDishName(line.dishId, menuItems);
        note.type = 'text';
        note.setAttribute('aria-label', `Note til ${name.textContent}`);
        note.value = line.note;
        note.addEventListener('input', () => onNoteChange(index, note.value));
        item.append(name, note);
        content.append(item);
    });
    list.replaceChildren(content);
}

export function renderConfirmation(order) {
    const confirmation = document.getElementById('order-confirmation');
    const heading = document.createElement('h2');
    const dishes = document.createElement('ul');

    heading.textContent = `Bord ${order.table}`;
    for (const item of order.items) {
        const dish = document.createElement('li');
        dish.textContent = item.name;
        dishes.append(dish);
    }
    const total = document.createElement('p');
    total.textContent = `Samlet pris: ${order.total} kr`;
    confirmation.replaceChildren(heading, dishes, total);
    confirmation.hidden = false;
}

export function getWaiterOrderStatus(order) {
    if (order.paid) return ORDER_STATUS_LABELS.paid;
    if (order.status === undefined || order.status === null) return ORDER_STATUS_LABELS.initial;
    return ORDER_STATUS_LABELS[order.status] ?? ORDER_STATUS_LABELS.unknown;
}

export function renderOwnOrders(orders, onCancel) {
    const list = document.getElementById('waiter-orders');
    const content = document.createDocumentFragment();

    for (const order of orders) {
        const item = document.createElement('li');
        const heading = document.createElement('h3');
        const status = document.createElement('p');
        heading.textContent = `Bord ${order.table}`;
        status.textContent = getWaiterOrderStatus(order);
        item.append(heading, status);
        if (shouldShowCancelButton(order)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = 'Annuller';
            button.addEventListener('click', () => onCancel(order));
            item.append(button);
        }
        content.append(item);
    }
    list.replaceChildren(content);
}

function findDishName(dishId, menuItems) {
    return menuItems.find((dish) => String(dish.id) === String(dishId))?.name ?? 'Ret';
}
