export function renderConfirmation(order) {
    const confirmation = document.getElementById('order-confirmation');
    const heading = document.createElement('h2');
    const dishes = document.createElement('ul');
    heading.className = 'order-confirmation__title';
    heading.textContent = `Bord ${order.table}`;
    for (const item of order.items) {
        const dish = document.createElement('li');
        dish.textContent = item.name;
        dishes.append(dish);
    }
    const total = document.createElement('p');
    total.className = 'order-confirmation__total';
    total.textContent = `Samlet pris: ${order.total} kr`;
    confirmation.replaceChildren(heading, dishes, total);
    confirmation.hidden = false;
}
