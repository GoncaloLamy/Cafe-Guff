export function renderMenu(menuItems, onDishClick) {
    const list = document.getElementById('menu-list');
    const content = document.createDocumentFragment();

    for (const dish of menuItems) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${dish.name}, ${dish.price} kr`;
        button.addEventListener('click', () => onDishClick(dish));
        item.append(button);
        if (dish.allergies?.length) {
            const allergies = document.createElement('span');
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
        name.textContent = findDishName(line.dishId, menuItems);
        note.type = 'text';
        note.setAttribute('aria-label', `Note til ${name.textContent}`);
        note.value = line.note;
        note.addEventListener('input', () => onNoteChange(index, note.value));
        item.append(name, note);
        content.append(item);
    });
    list.replaceChildren(content);
}

export function renderConfirmation(order) {
    const confirmation = document.getElementById('order-confirmation');
    const heading = document.createElement('h2');
    const dishes = document.createElement('ul');

    heading.textContent = `Bord ${order.table}`;
    for (const item of order.items) {
        const dish = document.createElement('li');
        dish.textContent = item.name;
        dishes.append(dish);
    }
    const total = document.createElement('p');
    total.textContent = `Samlet pris: ${order.total} kr`;
    confirmation.replaceChildren(heading, dishes, total);
    confirmation.hidden = false;
}

function findDishName(dishId, menuItems) {
    return menuItems.find((dish) => String(dish.id) === String(dishId))?.name ?? 'Ret';
}
