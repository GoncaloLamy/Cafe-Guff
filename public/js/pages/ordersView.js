import { summarizeOrder } from '../modules/orderSummary.js';

export function renderConfirmation(order, sentToKitchen) {
    const confirmation = document.getElementById('order-confirmation');
    const heading = document.createElement('h2');
    const dishes = document.createElement('ul');
    heading.className = 'order-confirmation__title';
    heading.textContent = `Bord ${order.table}`;
    for (const line of summarizeOrder(order)) {
        const dish = document.createElement('li');
        dish.className = 'order-confirmation__line';
        dish.textContent = `${line.count} × ${line.name}`;
        if (line.note) {
            const note = document.createElement('span');
            note.className = 'order-confirmation__note';
            note.textContent = `Note: ${line.note}`;
            dish.append(note);
        }
        dishes.append(dish);
    }
    const total = document.createElement('p');
    total.className = 'order-confirmation__total';
    total.textContent = `Samlet pris: ${order.total} kr`;
    const content = [heading, dishes, total];
    if (!sentToKitchen) {
        const notice = document.createElement('p');
        notice.className = 'order-confirmation__notice';
        notice.textContent = 'Bestillingen er ikke sendt til køkkenet.';
        content.push(notice);
    }
    confirmation.replaceChildren(...content);
    confirmation.hidden = false;
}

export function hideOrderConfirmation() {
    document.getElementById('order-confirmation').hidden = true;
}
