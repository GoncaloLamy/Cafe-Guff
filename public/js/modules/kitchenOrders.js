export function buildOrderView(order, menu) {
    return {
        table: order.table,
        dishes: order.dishIds.map((dishId) => menu.find((dish) => dish.id === dishId)),
    };
}
