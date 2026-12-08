import createLogoutButtonHandler from '../modules/logoutButton.js';

const logoutButton = document.getElementById('logout-button');
const logoutError = document.getElementById('logout-error');

if (logoutButton && logoutError) {
    const handleLogout = createLogoutButtonHandler(
        (url, options) => fetch(url, options),
        (url) => window.location.assign(url),
        (message) => {
            logoutError.textContent = message;
            logoutError.hidden = false;
        },
    );
    logoutButton.addEventListener('click', handleLogout);
}
