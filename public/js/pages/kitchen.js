import {
    advanceOrderRequest,
    findNewNotifications,
    groupOrdersByStatus,
} from '../modules/kitchenActions.js';
import {
    appendNotifications,
    createKitchenView,
    renderOrders,
} from './kitchenView.js';
import { formatOrderWaitingTime } from '../modules/waitingTime.js';

const view = createKitchenView();
let menu = [];
let seenCount = null;
let displayedCount = 0;
let latestNotifications = [];

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Request failed');
    }
    return response.json();
}

function showError(message) {
    view.error.textContent = message;
    view.error.hidden = false;
}

function clearError() {
    view.error.textContent = '';
    view.error.hidden = true;
}

function incrementWaitingTimes() {
    const waitingTimes = document.querySelectorAll('[data-waiting-seconds]');
    for (const waitingTime of waitingTimes) {
        const seconds = Number(waitingTime.dataset.waitingSeconds) + 1;
        waitingTime.dataset.waitingSeconds = seconds;
        waitingTime.textContent = formatOrderWaitingTime(seconds);
    }
}

async function loadOrders() {
    const orders = await fetchJson('/api/kitchen/orders');
    renderOrders(view, groupOrdersByStatus(orders), menu, handleAction);
}

function updateNotifications(notifications) {
    latestNotifications = notifications;
    if (seenCount === null) {
        seenCount = notifications.length;
        return;
    }

    const unseen = findNewNotifications(notifications, seenCount);
    appendNotifications(view, unseen.slice(displayedCount), menu);
    displayedCount = unseen.length;
}

async function handleAction(orderId, action) {
    try {
        const result = await advanceOrderRequest(orderId, action, fetch);
        if (!result.ok) {
            showError(result.error);
        } else {
            clearError();
        }
        await loadOrders();
    } catch {
        showError('Noget gik galt, prøv igen');
    }
}

function acknowledgeNotifications() {
    seenCount = latestNotifications.length;
    displayedCount = 0;
    view.notificationList.replaceChildren();
}

function updateClock() {
    view.clock.textContent = new Date().toLocaleTimeString('da-DK', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

async function refreshKitchen() {
    try {
        const [orders, fetchedMenu, notifications] = await Promise.all([
            fetchJson('/api/kitchen/orders'),
            fetchJson('/api/menu'),
            fetchJson('/api/kitchen/notifications'),
        ]);
        menu = fetchedMenu;
        renderOrders(view, groupOrdersByStatus(orders), menu, handleAction);
        updateNotifications(notifications);
        clearError();
    } catch {
        showError('Kunne ikke hente køkkenets ordrer.');
    }
}

async function startKitchen() {
    updateClock();
    window.setInterval(updateClock, 1000);
    view.acknowledgeButton.addEventListener('click', acknowledgeNotifications);
    window.setInterval(incrementWaitingTimes, 1000);
    window.setInterval(refreshKitchen, 3000);
    try {
        const [orders, fetchedMenu, notifications] = await Promise.all([
            fetchJson('/api/kitchen/orders'),
            fetchJson('/api/menu'),
            fetchJson('/api/kitchen/notifications'),
        ]);
        menu = fetchedMenu;
        renderOrders(view, groupOrdersByStatus(orders), menu, handleAction);
        updateNotifications(notifications);
    } catch {
        showError('Kunne ikke hente køkkenets ordrer.');
    }
}

startKitchen();
