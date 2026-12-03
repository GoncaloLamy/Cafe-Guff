import { buildNotificationMessage, getKitchenAction } from '../modules/kitchenActions.js';
import { buildOrderView, getKitchenOrderClass } from '../modules/kitchenOrders.js';
import { formatWaitingTime } from '../modules/waitingTime.js';

function createColumn(title) {
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    const orders = document.createElement('ul');
    heading.textContent = title;
    section.append(heading, orders);
    return { section, orders };
}

export function createKitchenView() {
    const main = document.querySelector('main');
    const orderList = document.getElementById('kitchen-orders');
    const columns = {
        newOrders: createColumn('Ny'),
        inProgressOrders: createColumn('I gang'),
        readyOrders: createColumn('Klar'),
    };
    const orderColumns = document.createElement('div');
    const notificationSection = document.createElement('section');
    const notificationHeading = document.createElement('h2');
    const notificationList = document.createElement('ul');
    const acknowledgeButton = document.createElement('button');

    orderColumns.append(...Object.values(columns).map((column) => column.section));
    orderList.replaceWith(orderColumns);
    notificationHeading.textContent = 'Notifikationer';
    acknowledgeButton.type = 'button';
    acknowledgeButton.textContent = 'Kvitter for notifikationer';
    notificationSection.append(notificationHeading, notificationList, acknowledgeButton);
    main.append(notificationSection);

    return {
        error: document.getElementById('kitchen-error'),
        columns: Object.fromEntries(
            Object.entries(columns).map(([key, column]) => [key, column.orders]),
        ),
        notificationList,
        acknowledgeButton,
    };
}

function createOrderItem(order, menu, onAction) {
    const orderView = buildOrderView(order, menu);
    const item = document.createElement('li');
    const table = document.createElement('h3');
    const dishes = document.createElement('ul');
    table.textContent = `Bord ${orderView.table}`;
    const orderClass = getKitchenOrderClass(order.indicator);
    if (orderClass !== '') {
        item.classList.add(orderClass);
    }

    const waitingTime = document.createElement('p');
    if (order.waitingSeconds === null) {
        waitingTime.textContent = 'Ventetid ikke tilgængelig';
    } else {
        waitingTime.dataset.waitingSeconds = order.waitingSeconds;
        waitingTime.textContent = `Ventetid: ${formatWaitingTime(order.waitingSeconds)}`;
    }

    for (const dish of orderView.dishes) {
        const dishItem = document.createElement('li');
        dishItem.textContent = dish.name;
        if (dish.note !== null) {
            const note = document.createElement('p');
            note.textContent = dish.note;
            note.style.color = 'red';
            dishItem.append(note);
        }
        dishes.append(dishItem);
    }

    item.append(table, waitingTime, dishes);
    const nextAction = getKitchenAction(order);
    if (nextAction !== null) {
        const button = document.createElement('button');
        button.type = 'button';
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
    }
}

export function appendNotifications(view, notifications, menu) {
    for (const notification of notifications) {
        const line = document.createElement('li');
        line.textContent = buildNotificationMessage(notification, menu);
        view.notificationList.append(line);
    }
}
