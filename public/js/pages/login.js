import { addDigit, removeLastDigit, isPinComplete } from '../modules/pinEntry.js';
import { getLandingPage, redirectLoggedInUser } from '../modules/landingPage.js';
import { getLoginErrorMessage } from '../modules/loginMessages.js';

const loginForm = document.getElementById('login-form');
const pinDots = document.getElementById('pin-dots');
const dots = pinDots.querySelectorAll('.login__pin-dot');
const submitButton = document.getElementById('login-submit');
const loginError = document.getElementById('login-error');
let pin = '';

const updatePinDisplay = () => {
    dots.forEach((dot, index) => {
        dot.classList.toggle('login__pin-dot--filled', index < pin.length);
    });
    pinDots.setAttribute('aria-label', `${pin.length} af 4 cifre indtastet`);
    submitButton.disabled = !isPinComplete(pin);
};

document.querySelectorAll('[data-digit]').forEach((button) => {
    button.addEventListener('click', () => {
        pin = addDigit(pin, button.dataset.digit);
        updatePinDisplay();
    });
});

document.querySelector('[data-action="delete"]').addEventListener('click', () => {
    pin = removeLastDigit(pin);
    updatePinDisplay();
});

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginError.textContent = '';

    try {
        if (!isPinComplete(pin)) {
            return;
        }

        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessCode: pin }),
        });
        if (!response.ok) {
            loginError.textContent = getLoginErrorMessage(response.status);
            pin = '';
            updatePinDisplay();
            return;
        }

        const { role } = await response.json();
        window.location.assign(getLandingPage(role));
    } catch {
        loginError.textContent = 'Login kunne ikke gennemføres lige nu.';
    }
});

redirectLoggedInUser(
    () => fetch('/api/session'),
    (url) => window.location.assign(url),
    (message) => {
        loginError.textContent = message;
    },
);
