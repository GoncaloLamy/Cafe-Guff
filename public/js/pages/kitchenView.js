import { buildNotificationMessage, getKitchenAction } from '../modules/kitchenActions.js';
import { buildOrderView, getKitchenOrderClass } from '../modules/kitchenOrders.js';
import { formatOrderWaitingTime } from '../modules/waitingTime.js';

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

function createWaitingTime(waitingSeconds) {
    const time = document.createElement('p');
    const statusDot = document.createElement('span');
    const text = document.createElement('span');
    time.classList.add('kitchen-order__time');
    statusDot.classList.add('status-dot');
    text.textContent = formatOrderWaitingTime(waitingSeconds);
    time.append(statusDot, text);
    if (waitingSeconds === null) {
        return time;
    }
    text.dataset.waitingSeconds = waitingSeconds;
    return time;
}

function createOrderHeader(order, tableNumber) {
    const header = document.createElement('header');
    const tableDetails = document.createElement('div');
    const label = document.createElement('p');
    const tableHeading = document.createElement('h3');
    header.classList.add('kitchen-order__header');
    label.classList.add('kitchen-order__label'); tableHeading.classList.add('kitchen-order__table');
    label.textContent = 'Bord';
    tableHeading.textContent = String(tableNumber);
    tableDetails.append(label, tableHeading); header.append(tableDetails);

    header.append(createWaitingTime(order.waitingSeconds));
    return header;
}

function createDishItem(dish) {
    const dishItem = document.createElement('li'); const name = document.createElement('p');
    dishItem.classList.add('kitchen-order__dish'); name.classList.add('kitchen-order__dish-name');
    name.textContent = dish.name;
    dishItem.append(name);
    if (dish.note !== null) {
        const note = document.createElement('p');
        note.classList.add('kitchen-order__note');
        note.textContent = dish.note;
        dishItem.append(note);
    }
    return dishItem;
}

function createOrderItem(order, menu, onAction) {
    const orderView = buildOrderView(order, menu);
    const item = document.createElement('li'); const dishes = document.createElement('ul');
    item.classList.add('kitchen-order');
    const indicatorClass = getKitchenOrderClass(order.indicator);
    if (indicatorClass !== '') {
        item.classList.add(indicatorClass);
    }
    dishes.classList.add('kitchen-order__dishes');
    dishes.append(...orderView.dishes.map(createDishItem));
    item.append(createOrderHeader(order, orderView.table), dishes);
    const nextAction = getKitchenAction(order);
    if (nextAction !== null) {
        const button = document.createElement('button');
        button.type = 'button';
        button.classList.add('kitchen-order__action');
        button.textContent = nextAction.label;
        button.addEventListener('click', () => onAction(order.id, nextAction.action));
        item.append(button);
    }
    return item;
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
