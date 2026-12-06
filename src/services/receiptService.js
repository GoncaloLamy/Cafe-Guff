import { calculateTodaysRevenue } from './revenueService.js';

export async function createReceipt(order, receiptRepository) {
    return receiptRepository.save({
        orderId: order.id ?? order.orderId,
        date: order.date ?? new Date().toISOString(),
        dishIds: [...order.dishIds],
        price: order.price,
        table: order.table,
        waiter: order.waiter,
    });
}

export async function findReceipts(date, table, receiptRepository) {
    return receiptRepository.findByDateAndTable(date, table);
}

export default function createReceiptService(receiptRepository, orderRepository) {
    return {
        getReceipts: ({ date, table } = {}) =>
            date || table
                ? receiptRepository.findByDateAndTable(date, table)
                : receiptRepository.findAll(),
        getTodayRevenue: async () =>
            ({ total: await calculateTodaysRevenue(orderRepository) }),
    };
}
