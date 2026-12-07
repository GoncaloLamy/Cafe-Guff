export function buildOrderPayload(table, lines) {
    return {
        table: Number(table),
        dishIds: lines.map((line) => line.dishId),
        notes: lines.map((line) => (line.note ?? '').trim()),
    };
}

export function canSend(table, lines) {
    const normalizedTable = typeof table === 'string' ? Number(table.trim()) : table;
    return Number.isInteger(normalizedTable) && normalizedTable > 0 && lines.length > 0;
}

export function hasFood(lines, menuItems) {
    return lines.some((line) => menuItems.some((item) =>
        String(item.id) === String(line.dishId) && item.category === 'Food',
    ));
}
