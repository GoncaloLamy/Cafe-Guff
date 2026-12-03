export function summarizeOrder(order) {
    const groups = new Map();
    const notes = order.notes ?? [];

    order.items.forEach((item, index) => {
        const note = (notes[index] ?? '').trim();
        const key = JSON.stringify([item.id, note]);
        const group = groups.get(key);

        if (group) {
            group.count += 1;
            group.price += item.price;
        } else {
            groups.set(key, {
                name: item.name,
                note,
                count: 1,
                price: item.price,
            });
        }
    });

    return [...groups.values()];
}
