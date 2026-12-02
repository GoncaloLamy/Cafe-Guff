import { createOrderItems, findActiveOrder } from './orderRules.js';

function findRemovedDishes(previousDishIds, nextDishIds) {
    const remainingDishIds = [...previousDishIds];
    for (const dishId of nextDishIds) {
        const index = remainingDishIds.findIndex(
            (remainingDishId) => String(remainingDishId) === String(dishId),
        );
        if (index !== -1) {
            remainingDishIds.splice(index, 1);
        }
    }
    return remainingDishIds;
}

async function getValidDishIds(menuRepository, dishIds, currentDishIds) {
    if (dishIds === undefined) {
        return currentDishIds;
    }
    const validDishIds = await menuRepository.filterValidIds(dishIds);
    return validDishIds.length === dishIds.length ? validDishIds : null;
}

function getUpdatedNotes(notes, dishIds, order) {
    if (notes !== undefined) {
        return notes;
    }
    if (dishIds !== undefined) {
        return dishIds.map(() => '');
    }
    return order.notes ?? order.dishIds.map(() => '');
}

function hasValidNotes(notes, dishIds) {
    return notes === undefined || notes.length === dishIds.length;
}

async function getUpdatedItemsAndTotal(currentOrder, dishIds, validDishIds, menuRepository) {
    if (dishIds === undefined) {
        return { items: currentOrder.items, total: currentOrder.total };
    }

    const items = await createOrderItems(validDishIds, menuRepository);
    return { items, total: items.reduce((sum, item) => sum + item.price, 0) };
}

async function notifyRemovedDishes(orderRepository, order, removedDishIds) {
    for (const dishId of removedDishIds) {
        await orderRepository.addKitchenNotification({
            type: 'DISH_REMOVED',
            orderId: order.id,
            table: order.tableNumber,
            dishId,
        });
    }
}

async function updateOrder(orderRepository, menuRepository, orderInput) {
    const { id, dishIds, notes } = orderInput;
    const result = await findActiveOrder(orderRepository, id);
    if (result.error) {
        return result;
    }

    const currentOrder = result.order;
    const validDishIds = await getValidDishIds(menuRepository, dishIds, currentOrder.dishIds);
    if (validDishIds === null) {
        return { error: 'dish-not-found' };
    }
    if (!hasValidNotes(notes, validDishIds)) {
        return { error: 'invalid-order' };
    }

    const { items, total } = await getUpdatedItemsAndTotal(
        currentOrder,
        dishIds,
        validDishIds,
        menuRepository,
    );
    const removedDishIds = dishIds === undefined
        ? []
        : findRemovedDishes(currentOrder.dishIds, validDishIds);
    const order = await orderRepository.update(id, {
        dishIds: validDishIds,
        items,
        notes: getUpdatedNotes(notes, dishIds, currentOrder),
        total,
    });
    await notifyRemovedDishes(orderRepository, currentOrder, removedDishIds);
    return { order };
}

export default function createOrderUpdateService(orderRepository, menuRepository) {
    return (id, dishIds, notes) =>
        updateOrder(orderRepository, menuRepository, { id, dishIds, notes });
}
