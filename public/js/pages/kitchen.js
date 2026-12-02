import { buildOrderView } from '../modules/kitchenOrders.js';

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
        const dishes = document.createElement('ul');
        table.textContent = `Bord ${orderView.table}`;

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

        orderItem.append(table, dishes);
        content.append(orderItem);
    }

    orderList.replaceChildren(content);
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
window.setInterval(loadKitchen, 3000);
