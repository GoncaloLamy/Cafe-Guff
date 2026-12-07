export function addNewLine(lines, dishId, lineId) {
    const updatedLines = lines.map((line) => ({ ...line }));
    updatedLines.push({ lineId, dishId: String(dishId), note: '' });
    return updatedLines;
}

export function addPieceToLine(lines, lineId) {
    const source = lines.find((line) => line.lineId === lineId);
    const updatedLines = lines.map((line) => ({ ...line }));
    if (source) {
        updatedLines.push({ ...source });
    }
    return updatedLines;
}

export function removePieceFromLine(lines, lineId) {
    let removeIndex = -1;
    lines.forEach((line, index) => {
        if (line.lineId === lineId) removeIndex = index;
    });
    return lines
        .filter((line, index) => index !== removeIndex)
        .map((line) => ({ ...line }));
}

export function setLineNote(lines, lineId, note) {
    return lines.map((line) => ({
        ...line,
        note: line.lineId === lineId ? note : line.note,
    }));
}
