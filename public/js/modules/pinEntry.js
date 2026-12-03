export function addDigit(pin, digit) {
    if (pin.length >= 4) {
        return pin;
    }

    return pin + digit;
}

export function removeLastDigit(pin) {
    return pin.slice(0, -1);
}

export function isPinComplete(pin) {
    return pin.length === 4;
}
