import { canRemoveDish } from '../modules/orderList.js';

export function renderOrders(activeOrders, completedOrders, onClose, onRemoveDish) {
    document.getElementById('active-orders').replaceChildren(
        ...activeOrders.map(order => buildOrder(order, true, onClose, onRemoveDish)),
    );
    document.getElementById('completed-orders').replaceChildren(
        ...completedOrders.map(order => buildOrder(order, false, onClose, onRemoveDish)),
    );
}

function buildOrder(order, isActive, onClose, onRemoveDish) {
    const orderItem = document.createElement('li');
    const heading = document.createElement('h3');
    const dishes = document.createElement('ul');
    heading.textContent = `Bord ${order.table}`;

    order.items.forEach((item, index) => {
        const dish = document.createElement('li');
        const description = document.createElement('p');
        description.textContent = `${item.name}, ${item.price} kr`;
        dish.append(description);
        if (order.notes[index]) {
            const note = document.createElement('p');
            note.textContent = `Note: ${order.notes[index]}`;
            dish.append(note);
        }
        if (isActive && canRemoveDish(order)) {
            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.textContent = 'Fjern';
            removeButton.addEventListener('click', () => onRemoveDish(order, index));
            dish.append(removeButton);
        }
        dishes.append(dish);
    });

    const total = document.createElement('p');
    total.textContent = `Samlet pris: ${order.total} kr`;
    orderItem.append(heading, dishes, total);
    orderItem.append(isActive ? buildCloseButton(order, onClose) : buildPaidLabel());
    return orderItem;
}

function buildCloseButton(order, onClose) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Afslut regning';
    button.addEventListener('click', () => onClose(order));
    return button;
}

function buildPaidLabel() {
    const label = document.createElement('p');
    label.textContent = 'Betalt';
    return label;
}
