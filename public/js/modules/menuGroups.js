export function splitMenuByType(menu) {
    return menu.reduce((groups, dish) => {
        const group = dish.beverage ? groups.drinks : groups.food;
        group.push(dish);
        return groups;
    }, { food: [], drinks: [] });
}
