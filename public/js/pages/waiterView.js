import { calculateTotal, countItems, groupOrderLines } from '../modules/orderBasket.js';
import { splitMenuByType } from '../modules/menuGroups.js';

const ORDER_STATUS_LABELS = {
    initial: 'Ny',
    new: 'Sendt til køkken',
    in_progress: 'I gang',
    ready: 'Klar',
    picked_up: 'Hentet',
    cancelled: 'Annulleret',
    paid: 'Betalt',
    unknown: 'Ukendt',
};

export function renderMenu(menuItems, onDishClick) {
    const list = document.getElementById('menu-list');
    const content = document.createDocumentFragment();
    const groups = splitMenuByType(menuItems);
    content.append(
        renderMenuGroup('Mad', groups.food, onDishClick),
        renderMenuGroup('Drikke', groups.drinks, onDishClick),
    );
    list.replaceChildren(content);
}

function renderMenuGroup(title, dishes, onDishClick) {
    const group = document.createDocumentFragment();
    if (dishes.length === 0) return group;

    const heading = document.createElement('li');
    heading.className = 'menu__group-title';
    heading.textContent = title;
    group.append(heading);
    for (const dish of dishes) group.append(createMenuRow(dish, onDishClick));
    return group;
}

function createMenuRow(dish, onDishClick) {
    const item = document.createElement('li');
    const info = document.createElement('div');
    const name = document.createElement('span');
    const price = document.createElement('span');
    const button = document.createElement('button');
    item.className = 'menu__row';
    info.className = 'menu__info';
    name.className = 'item-name';
    name.textContent = dish.name;
    info.append(name);
    if (dish.allergies?.length) {
        const allergies = document.createElement('span');
        allergies.className = 'menu__allergies';
        allergies.textContent = ` Allergener: ${dish.allergies.join(', ')}`;
        info.append(allergies);
    }
    price.className = 'item-price';
    price.textContent = `${dish.price} kr`;
    button.type = 'button';
    button.className = 'item-button';
    button.textContent = '+';
    button.setAttribute('aria-label', `Tilføj ${dish.name}`);
    button.addEventListener('click', () => onDishClick(dish));
    item.append(info, price, button);
    return item;
}

export function renderBasket(orderLines, menuItems, handlers) {
    const list = document.getElementById('order-lines');
    const content = document.createDocumentFragment();

    groupOrderLines(orderLines).forEach((group) => {
        content.append(createBasketLine(group, menuItems, handlers));
    });
    list.replaceChildren(content);
    document.getElementById('basket-count').textContent = `${countItems(orderLines)} varer`;
    const table = document.getElementById('table-input').value;
    document.getElementById('basket-table').textContent = table ? `Bord ${table}` : 'Bord';
    document.getElementById('basket-total').textContent =
        `${calculateTotal(orderLines, menuItems)} kr`;
}

function createBasketLine(group, menuItems, handlers) {
    const item = document.createElement('li');
    const name = document.createElement('span');
    const price = document.createElement('span');
    const controls = document.createElement('div');
    const note = document.createElement('input');
    const dishName = findDishName(group.dishId, menuItems);
    item.className = 'basket__row';
    name.className = 'item-name';
    name.textContent = `${group.count} × ${dishName}`;
    price.className = 'item-price';
    price.textContent = `${findDishPrice(group.dishId, menuItems) * group.count} kr`;
    controls.className = 'basket__controls';
    controls.append(
        createQuantityButton('+', `Tilføj en ${dishName}`, () => handlers.onAdd(group)),
        createQuantityButton('-', `Fjern en ${dishName}`, () => handlers.onRemove(group)),
    );
    note.className = 'basket__note';
    note.type = 'text';
    note.placeholder = 'Tilføj note';
    note.setAttribute('aria-label', `Note til ${dishName}`);
    note.value = group.note;
    note.addEventListener('input', () => handlers.onNoteChange(group.lineId, note.value));
    item.append(name, price, controls, note);
    return item;
}

function createQuantityButton(text, label, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'item-button';
    button.textContent = text;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', onClick);
    return button;
}

export function getWaiterOrderStatus(order) {
    if (order.paid) return ORDER_STATUS_LABELS.paid;
    if (order.status === undefined || order.status === null) return ORDER_STATUS_LABELS.initial;
    return ORDER_STATUS_LABELS[order.status] ?? ORDER_STATUS_LABELS.unknown;
}

function findDishName(dishId, menuItems) {
    return menuItems.find((dish) => String(dish.id) === String(dishId))?.name ?? 'Ret';
}

function findDishPrice(dishId, menuItems) {
    return menuItems.find((dish) => String(dish.id) === String(dishId))?.price ?? 0;
}
