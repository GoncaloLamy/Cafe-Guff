import { shouldShowCancelButton } from '../modules/cancelButton.js';
import { getWaiterOrderStatus } from './waiterView.js';

export function renderConfirmation(order) {
    const confirmation = document.getElementById('order-confirmation');
    const heading = document.createElement('h2');
    const dishes = document.createElement('ul');
    heading.className = 'order-confirmation__title';
    heading.textContent = `Bord ${order.table}`;
    for (const item of order.items) {
        const dish = document.createElement('li');
        dish.textContent = item.name;
        dishes.append(dish);
    }
    const total = document.createElement('p');
    total.className = 'order-confirmation__total';
    total.textContent = `Samlet pris: ${order.total} kr`;
    confirmation.replaceChildren(heading, dishes, total);
    confirmation.hidden = false;
}

export function renderOwnOrders(orders, onCancel) {
    const list = document.getElementById('waiter-orders');
    const content = document.createDocumentFragment();
    for (const order of orders) {
        const item = document.createElement('li');
        const heading = document.createElement('h3');
        const status = document.createElement('p');
        item.className = 'own-orders__item card';
        heading.className = 'own-orders__table';
        heading.textContent = `Bord ${order.table}`;
        status.className = 'own-orders__status';
        status.textContent = getWaiterOrderStatus(order);
        item.append(heading, status);
        if (shouldShowCancelButton(order)) appendCancelButton(item, order, onCancel);
        content.append(item);
    }
    list.replaceChildren(content);
}

function appendCancelButton(item, order, onCancel) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary-button own-orders__cancel';
    button.textContent = 'Annuller';
    button.addEventListener('click', () => onCancel(order));
    item.append(button);
}
