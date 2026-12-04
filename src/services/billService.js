import { calculateTotal, findActiveOrder } from './orderService.js';
import { createReceipt } from './receiptService.js';

async function closeBill(orderRepository, receiptRepository, id) {
    const bill = await orderRepository.findBillById(id);
    if (!bill) {
        return { error: 'bill-not-found' };
    }
    if (bill.paid) {
        return { error: 'bill-paid' };
    }

    const closedBill = await orderRepository.closeBill(id);
    const orders = await orderRepository.findAll();
    const order = orders.find((item) => item.bills?.some((value) => value.id === id));
    await createReceipt({
        id: order?.id ?? bill.id,
        date: new Date().toISOString(),
        dishIds: closedBill.dishIds,
        price: closedBill.price,
        table: closedBill.tableNumber,
        waiter: order?.waiterId,
    }, receiptRepository);
    return { bill: closedBill };
}

function isCompleteSplit(orderDishIds, bills) {
    const remainingDishes = orderDishIds.map(String);
    for (const dishId of bills.flat().map(String)) {
        const index = remainingDishes.indexOf(dishId);
        if (index === -1) {
            return false;
        }
        remainingDishes.splice(index, 1);
    }
    return remainingDishes.length === 0;
}

function getBillItems(orderItems, dishIds) {
    return dishIds.map((dishId) =>
        orderItems.find((item) => item.id === String(dishId)),
    ).filter(Boolean);
}

async function splitOrder(orderRepository, menuRepository, id, bills) {
    const result = await findActiveOrder(orderRepository, id);
    if (result.error) {
        return result;
    }
    if (result.order.bills?.length > 0) {
        return { error: 'order-already-split' };
    }

    if (!isCompleteSplit(result.order.dishIds, bills)) {
        return { error: 'invalid-split' };
    }

    const pricedBills = await Promise.all(bills.map(async (bill) => ({
        dishIds: bill.map(String),
        items: getBillItems(result.order.items ?? [], bill),
        price: await getBillPrice(menuRepository, bill, result.order.items ?? []),
    })));
    return { bills: await orderRepository.split(id, pricedBills) };
}

async function getBillPrice(menuRepository, dishIds, orderItems) {
    const items = getBillItems(orderItems, dishIds);
    if (items.length === dishIds.length) {
        return items.reduce((total, item) => total + item.price, 0);
    }
    return calculateTotal(dishIds.map(String), menuRepository);
}

export default function createBillService(orderRepository, menuRepository, receiptRepository) {
    return {
        closeBill: (id) => closeBill(orderRepository, receiptRepository, id),
        splitOrder: (id, bills) =>
            splitOrder(orderRepository, menuRepository, id, bills),
    };
}