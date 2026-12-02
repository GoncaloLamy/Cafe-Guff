export function buildOrderPayload(table, lines) {
    return {
        dishIds: lines.map((line) => line.dishId),
        notes: lines.map((line) => line.note ?? ''),
    };
}
