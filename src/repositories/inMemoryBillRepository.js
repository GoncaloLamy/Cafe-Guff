function splitOrder(orders, id, bills, firstBillId) {
    const order = orders.find((item) => item.id === String(id));
    if (!order) {
        return { bills: null, nextBillId: firstBillId };
    }

    order.bills = bills.map((bill, index) => ({
        id: String(firstBillId + index),
        tableNumber: order.tableNumber,
        dishIds: [...bill.dishIds],
        items: bill.items ?? [],
        price: bill.price,
        paid: false,
    }));
    return { bills: order.bills, nextBillId: firstBillId + bills.length };
}

function findBill(orders, id) {
    return orders.flatMap((order) => order.bills ?? [])
        .find((bill) => bill.id === String(id)) ?? null;
}

function markBillPaid(orders, id) {
    const bill = findBill(orders, id);
    if (!bill) {
        return null;
    }
    bill.paid = true;
    bill.closedAt = new Date();
    return bill;
}

export default function createInMemoryBillRepository(orders) {
    let nextBillId = 1;
    return {
        findBillById: async (id) => findBill(orders, id),
        closeBill: async (id) => markBillPaid(orders, id),
        split: async (id, bills) => {
            const result = splitOrder(orders, id, bills, nextBillId);
            nextBillId = result.nextBillId;
            return result.bills;
        },
    };
}
