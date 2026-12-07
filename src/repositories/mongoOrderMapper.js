export function toBill(bill) {
    return {
        id: String(bill._id),
        tableNumber: bill.tableNumber,
        dishIds: bill.dishIds,
        items: bill.items?.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
        })) ?? [],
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
        items: doc.items?.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category ?? (item.beverage ? 'Beverage' : 'Food'),
        })) ?? [],
        notes: doc.notes,
        total: doc.total,
        waiterId: doc.waiterId,
        createdAt: doc.createdAt.toISOString(),
        paid: doc.paid,
        status: doc.status,
        sentAt: doc.sentAt?.toISOString() ?? null,
        bills: doc.bills.map(toBill),
    };
}
