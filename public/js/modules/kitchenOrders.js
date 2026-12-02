export function buildOrderView(order, menu) {
    return {
        dishes: order.dishIds.map((dishId) => menu.find((dish) => dish.id === dishId)),
    };
}
