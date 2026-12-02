export function buildOrderPayload(table, lines) {
    return {
        table: Number(table),
        dishIds: lines.map((line) => line.dishId),
        notes: lines.map((line) => (line.note ?? '').trim()),
    };
}

export function canSend(table, lines) {
    return Number.isInteger(table) && table > 0 && lines.length > 0;
}
