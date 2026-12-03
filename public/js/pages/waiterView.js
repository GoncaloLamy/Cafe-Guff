export function renderMenu(menuItems, onDishClick) {
    const list = document.getElementById('menu-list');
    const content = document.createDocumentFragment();

    for (const dish of menuItems) {
        const item = document.createElement('li');
        const name = document.createElement('span');
        const price = document.createElement('span');
        const button = document.createElement('button');
        item.className = 'menu__row';
        name.className = 'item-name';
        name.textContent = dish.name;
        price.className = 'item-price';
        price.textContent = `${dish.price} kr`;
        button.type = 'button';
        button.className = 'item-button';
        button.textContent = '+';
        button.setAttribute('aria-label', `Tilføj ${dish.name}`);
        button.addEventListener('click', () => onDishClick(dish));
        item.append(name, price, button);
        if (dish.allergies?.length) {
            const allergies = document.createElement('span');
            allergies.className = 'menu__allergies';
            allergies.textContent = ` Allergener: ${dish.allergies.join(', ')}`;
            item.append(allergies);
        }
        content.append(item);
    }
    list.replaceChildren(content);
}

export function renderOrderLines(orderLines, menuItems, onNoteChange) {
    const list = document.getElementById('order-lines');
    const content = document.createDocumentFragment();

    orderLines.forEach((line, index) => {
        const item = document.createElement('li');
        const name = document.createElement('span');
        const note = document.createElement('input');
        item.className = 'basket__row';
        name.className = 'item-name';
        name.textContent = findDishName(line.dishId, menuItems);
        note.className = 'basket__note';
        note.type = 'text';
        note.setAttribute('aria-label', `Note til ${name.textContent}`);
        note.value = line.note;
        note.addEventListener('input', () => onNoteChange(index, note.value));
        item.append(name, note);
        content.append(item);
    });
    list.replaceChildren(content);
}

export function getWaiterOrderStatus(order) {
    if (order.paid) return 'Betalt';
    return order.status === 'cancelled' ? 'Annulleret' : order.status ?? 'Ny';
}

function findDishName(dishId, menuItems) {
    return menuItems.find((dish) => String(dish.id) === String(dishId))?.name ?? 'Ret';
}
