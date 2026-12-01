export function toBill(bill) {
    return {
        id: String(bill._id),
        tableNumber: bill.tableNumber,
        dishIds: bill.dishIds,
        price: bill.price,
        paid: bill.paid,
    };
}

export function toOrder(doc) {
    if (!doc) {
        return null;
    }
    return {
        id: String(doc._id),
        tableNumber: doc.tableNumber,
        dishIds: doc.dishIds,
        notes: doc.notes,
        total: doc.total,
        createdAt: doc.createdAt.toISOString(),
        paid: doc.paid,
        status: doc.status,
        sentAt: doc.sentAt?.toISOString() ?? null,
        bills: doc.bills.map(toBill),
    };
}
