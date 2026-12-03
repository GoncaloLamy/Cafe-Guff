export function groupOrderLines(lines) {
    const groups = new Map();

    lines.forEach((line, index) => {
        const note = (line.note ?? '').trim();
        const key = JSON.stringify([String(line.dishId), note]);
        const group = groups.get(key);

        if (group) {
            group.count += 1;
            group.indexes.push(index);
        } else {
            groups.set(key, {
                dishId: line.dishId,
                note,
                count: 1,
                indexes: [index],
            });
        }
    });

    return [...groups.values()];
}

export function calculateTotal(lines, menu) {
    return lines.reduce((total, line) => {
        const dish = menu.find((item) => String(item.id) === String(line.dishId));
        return total + (dish?.price ?? 0);
    }, 0);
}

export function countItems(lines) {
    return lines.length;
}
