import { getKitchenAction } from '../modules/kitchenActions.js';
import { buildOrderView, getKitchenOrderClass, groupDishes } from '../modules/kitchenOrders.js';
import { formatOrderWaitingTime } from '../modules/waitingTime.js';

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

function createOrderHeader(order, tableNumber, orderedAt) {
    const header = document.createElement('header');
    const tableDetails = document.createElement('div');
    const label = document.createElement('p');
    const tableHeading = document.createElement('h3');
    header.classList.add('kitchen-order__header');
    label.classList.add('kitchen-order__label'); tableHeading.classList.add('kitchen-order__table');
    label.textContent = 'Bord';
    tableHeading.textContent = String(tableNumber);
    tableDetails.append(label, tableHeading);
    if (orderedAt !== null) {
        const orderedAtLabel = document.createElement('p');
        orderedAtLabel.classList.add('kitchen-order__ordered-at');
        orderedAtLabel.textContent = `Bestilt ${orderedAt}`;
        tableDetails.append(orderedAtLabel);
    }
    header.append(tableDetails);

    header.append(createWaitingTime(order.waitingSeconds));
    return header;
}

function createDishItem(dish) {
    const dishItem = document.createElement('li'); const name = document.createElement('p');
    dishItem.classList.add('kitchen-order__dish'); name.classList.add('kitchen-order__dish-name');
    name.textContent = `${dish.count} × ${dish.name}`;
    dishItem.append(name);
    if (dish.note !== null) {
        const note = document.createElement('p');
        note.classList.add('kitchen-order__note');
        note.textContent = dish.note;
        dishItem.append(note);
    }
    return dishItem;
}

export function createOrderItem(order, menu, onAction) {
    const orderView = buildOrderView(order, menu);
    const item = document.createElement('li'); const dishes = document.createElement('ul');
    item.classList.add('kitchen-order');
    const indicatorClass = getKitchenOrderClass(order.indicator);
    if (indicatorClass !== '') {
        item.classList.add(indicatorClass);
    }
    dishes.classList.add('kitchen-order__dishes');
    dishes.append(...groupDishes(orderView.dishes).map(createDishItem));
    item.append(createOrderHeader(order, orderView.table, orderView.time), dishes);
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
