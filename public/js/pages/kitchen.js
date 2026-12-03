import {
    buildOrderView,
    getKitchenOrderClass,
} from '../modules/kitchenOrders.js';
import { formatWaitingTime } from '../modules/waitingTime.js';

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Request failed');
    }
    return response.json();
}

function renderOrders(orders, menu) {
    const orderList = document.getElementById('kitchen-orders');
    const content = document.createDocumentFragment();

    for (const order of orders) {
        const orderView = buildOrderView(order, menu);
        const orderItem = document.createElement('li');
        const table = document.createElement('h2');
        const waitingTime = document.createElement('p');
        const dishes = document.createElement('ul');
        table.textContent = `Bord ${orderView.table}`;
        const orderClass = getKitchenOrderClass(order.indicator);
        if (orderClass) {
            orderItem.classList.add(orderClass);
        }
        waitingTime.textContent = formatOrderWaitingTime(order.waitingSeconds);
        if (order.waitingSeconds !== null) {
            waitingTime.dataset.waitingSeconds = String(order.waitingSeconds);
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

        orderItem.append(table, waitingTime, dishes);
        content.append(orderItem);
    }

    orderList.replaceChildren(content);
}

function formatOrderWaitingTime(seconds) {
    return seconds === null
        ? 'Ventetid ikke tilgængelig'
        : `Ventetid: ${formatWaitingTime(seconds)}`;
}

function updateWaitingTimes() {
    const waitingTimes = document.querySelectorAll('[data-waiting-seconds]');
    for (const waitingTime of waitingTimes) {
        const seconds = Number(waitingTime.dataset.waitingSeconds) + 1;
        waitingTime.dataset.waitingSeconds = String(seconds);
        waitingTime.textContent = formatOrderWaitingTime(seconds);
    }
}

async function loadKitchen() {
    const error = document.getElementById('kitchen-error');
    try {
        const [orders, menu] = await Promise.all([
            fetchJson('/api/kitchen/orders'),
            fetchJson('/api/menu'),
        ]);
        renderOrders(orders, menu);
        error.textContent = '';
        error.hidden = true;
    } catch {
        error.textContent = 'Kunne ikke hente køkkenets ordrer.';
        error.hidden = false;
    }
}

loadKitchen();
window.setInterval(updateWaitingTimes, 1000);
window.setInterval(loadKitchen, 3000);
