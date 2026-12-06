import { buildNotificationMessage } from '../modules/kitchenActions.js';
import { createOrderItem } from './kitchenOrderItem.js';

function createColumn(title, key) {
    const section = document.createElement('section');
    const heading = document.createElement('header');
    const titleElement = document.createElement('h2');
    const count = document.createElement('span');
    const orders = document.createElement('ul');
    section.classList.add('kitchen-column');
    if (key === 'readyOrders') {
        section.classList.add('kitchen-column--ready');
    }
    heading.classList.add('kitchen-column__heading');
    titleElement.classList.add('kitchen-column__title');
    count.classList.add('kitchen-column__count');
    orders.classList.add('kitchen-column__orders');
    titleElement.textContent = title;
    heading.append(titleElement, count);
    section.append(heading, orders);
    return { section, orders, count };
}

export function createKitchenView() {
    const main = document.querySelector('main');
    const orderList = document.getElementById('kitchen-orders');
    const columns = {
        newOrders: createColumn('Ny', 'newOrders'), inProgressOrders: createColumn('I gang', 'inProgressOrders'),
        readyOrders: createColumn('Klar', 'readyOrders'),
    };
    const orderColumns = document.createElement('div'); const notificationSection = document.createElement('section');
    const notificationHeading = document.createElement('h2'); const notificationList = document.createElement('ul');
    const acknowledgeButton = document.createElement('button');

    orderColumns.classList.add('kitchen-columns');
    notificationSection.classList.add('kitchen-notifications');
    notificationHeading.classList.add('kitchen-notifications__title');
    notificationList.classList.add('kitchen-notifications__list');
    acknowledgeButton.classList.add('kitchen-notifications__acknowledge');
    orderColumns.append(...Object.values(columns).map((column) => column.section));
    orderList.replaceWith(orderColumns);
    notificationHeading.textContent = 'Notifikationer';
    acknowledgeButton.type = 'button';
    acknowledgeButton.textContent = 'Kvitter for notifikationer';
    notificationSection.append(notificationHeading, notificationList, acknowledgeButton);
    main.append(notificationSection);

    return {
        error: document.getElementById('kitchen-error'),
        columns: Object.fromEntries(Object.entries(columns).map(([key, column]) => [key, column.orders])),
        counts: Object.fromEntries(Object.entries(columns).map(([key, column]) => [key, column.count])),
        clock: document.getElementById('kitchen-clock'), notificationList, acknowledgeButton,
    };
}

export function renderOrders(view, groups, menu, onAction) {
    for (const [key, orders] of Object.entries(groups)) {
        const items = orders.map((order) => createOrderItem(order, menu, onAction));
        view.columns[key].replaceChildren(...items);
        view.counts[key].textContent = String(orders.length);
    }
}

export function appendNotifications(view, notifications, menu) {
    for (const notification of notifications) {
        const line = document.createElement('li');
        line.textContent = buildNotificationMessage(notification, menu);
        view.notificationList.append(line);
    }
}
