export function buildOrderView(order, menu) {
    return {
        table: order.table,
        dishes: order.dishIds.map((dishId, index) => ({
            ...menu.find((dish) => dish.id === dishId),
            note: order.notes[index] || null,
        })),
    };
}
