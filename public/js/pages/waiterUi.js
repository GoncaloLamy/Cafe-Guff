export function showWaiterError(message) {
    const error = document.getElementById('waiter-error');
    error.textContent = message;
    error.hidden = false;
}

export function clearWaiterError() {
    const error = document.getElementById('waiter-error');
    error.textContent = '';
    error.hidden = true;
}

export function setOrderEditingEnabled(enabled) {
    document.getElementById('table-input').disabled = !enabled;
    document.querySelectorAll('#menu-list button, #order-lines button, #order-lines input')
        .forEach((control) => { control.disabled = !enabled; });
}
